#!/usr/bin/env python3
"""tools/train_lora.py: train Meridian's LoRA adapters on a GPU machine (Colab, Kaggle, RunPod, any CUDA box) and turn
them into GGUF files llama-server loads next to the base model.

  pip install -U "transformers>=5.2" peft trl datasets accelerate gguf sentencepiece
  pip install -U "flash-linear-attention>=0.4.2" causal-conv1d --no-build-isolation   (Qwen3.5's linear-attention layers)
  pip install flash-attn --no-build-isolation   (optional: --attn flash_attention_2; it takes a prebuilt wheel when one
                                                 matches this torch, else it compiles for a long time: then use sdpa)
  git clone --depth 1 https://github.com/ggml-org/llama.cpp
  python3 tools/train_lora.py --base <HF repo or local folder of the base model> --name Qwen3.5-2B \
      --data knowledge/qa/train --slots all --llama ./llama.cpp --out ./adapters

  --base   the SAME model the phone runs, in Hugging Face format (the GGUF on the phone must be made from it)
  --name   the start of the base GGUF's file name without the quant: Qwen3.5-2B-Q4_K_M.gguf -> Qwen3.5-2B
           (Chat ties <name>.<slot>.lora.gguf to that base)
  --data   a folder with <slot>_vN.jsonl files (tools/qa_to_train.py, Chat's Export training data); the newest vN is used
  --slots  all, or a list: code-py,net,judge ...
  Settings per slot (3.0.00): rank 16, alpha = rank, dropout 0.05, attention + MLP projections only, lr 1e-4, 1 epoch
  (2 under 800 rows); each row rendered with Qwen3.5's chat template exactly as the phone sends it (system text, thinking
  off); a quality gate (held-out loss down 3%+, other subjects up at most 5%) decides whether the adapter is exported;
  q8_0 GGUF. --rank --epochs --lr --outtype --gate-gain --gate-harm --no-gate override. bf16 where the GPU has it; the base is loaded once, 2048 tokens, loss on the answer only (prompt/completion format). Slots with fewer than 50 rows are skipped (say so).
  Re-running is safe: slots whose .lora.gguf is already in --out are skipped (--force trains them again).
  Result: ./adapters/<name>.<slot>.lora.gguf (f16) for each slot, plus the PEFT folder. Copy the .gguf files into the
  phone's models folder (~/models), open Chat > Local models and scan: the Adapters page shows them.
"""
import argparse, glob, json, os, re, subprocess, sys

def newest(data, slot):
    fs = glob.glob(os.path.join(data, "%s_v*.jsonl" % slot))
    fs.sort(key=lambda f: int(re.search(r"_v(\d+)\.jsonl$", f).group(1)))
    return fs[-1] if fs else None

def system_prompt(slot):
    """3.0.00: the phone's own system text (FAMILY_PREFIX [FULL] for a 4B in Chat, plus Chat's tools line), so the adapter
    learns in the same setting it answers in. Training without it taught the adapters a different conversation."""
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "knowledge", "pack", "FAMILY_PREFIX.txt")
    try: t = open(p, encoding="utf-8").read()
    except OSError: return ""
    sec = dict(re.findall(r"^\[([^\]]+)\]\n(.*?)(?=^\[|\Z)", t, re.M | re.S))
    return (sec.get("FULL", "") + "\n" + sec.get("TOOLS chat", "")).replace("{APP}", "Chat").replace("{TOOLS}", "").strip()

def rows(path):
    out = []
    for line in open(path, encoding="utf-8"):
        try: r = json.loads(line)
        except ValueError: continue
        m = r.get("messages")
        if isinstance(m, list) and len(m) >= 2 and m[-1].get("role") == "assistant" and str(m[-1].get("content", "")).strip():
            out.append(m)
    return out

def render(tok, msgs, sysp):
    """3.0.00: the exact text llama-server builds on the phone: Qwen3.5's own chat template, thinking off (the empty
    <think></think> block Chat's requests get), the system text first. TRL used to apply the template its own way, with no
    system text and no thinking switch, so the adapters learned a prompt the phone never sends."""
    m = [x for x in msgs[:-1] if x.get("role") != "system"]
    if sysp: m = [{"role": "system", "content": sysp}] + m
    try: prompt = tok.apply_chat_template(m, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    except TypeError: prompt = tok.apply_chat_template(m, tokenize=False, add_generation_prompt=True)
    return {"prompt": prompt, "completion": str(msgs[-1]["content"]).strip() + (tok.eos_token or "<|im_end|>") + "\n"}

def answer_loss(model, tok, items, maxlen=2048):
    """mean loss on the answer tokens only (the quality gate's measure)"""
    import torch
    tot, n = 0.0, 0
    model.eval()
    with torch.no_grad():
        for it in items:
            p = tok(it["prompt"], add_special_tokens=False)["input_ids"]; c = tok(it["completion"], add_special_tokens=False)["input_ids"]
            ids = (p + c)[-maxlen:]; lab = ([-100] * len(p) + c)[-maxlen:]
            if all(x == -100 for x in lab): continue
            x = torch.tensor([ids], device=model.device); y = torch.tensor([lab], device=model.device)
            tot += float(model(input_ids=x, labels=y).loss); n += 1
    model.train()
    return tot / max(n, 1)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True); ap.add_argument("--name", required=True)
    ap.add_argument("--data", default="knowledge/qa/train"); ap.add_argument("--slots", default="all")
    ap.add_argument("--llama", default="./llama.cpp"); ap.add_argument("--out", default="./adapters")
    ap.add_argument("--min-rows", type=int, default=50)
    ap.add_argument("--epochs", type=float, default=0, help="0 = 2 (1 over 4000 rows)")
    ap.add_argument("--rank", type=int, default=0, help="0 = 16 (32 over 3000 rows)")
    ap.add_argument("--force", action="store_true", help="train slots again even when their .lora.gguf is already in --out")
    ap.add_argument("--attn", default="auto", choices=["auto", "flash_attention_2", "sdpa"],
                    help="attention kernels for Qwen3.5's full-attention layers: flash_attention_2 (pip install flash-attn), sdpa "
                         "(PyTorch's own, which also runs flash kernels), auto = flash_attention_2 when flash-attn imports, else sdpa")
    ap.add_argument("--batch", type=int, default=0, help="0 = 4 on a GPU with 40 GB or more, else 2 with gradient checkpointing (L4, T4, A10)")
    ap.add_argument("--lr", type=float, default=1e-4)
    ap.add_argument("--outtype", default="q8_0", choices=["q8_0", "f16", "bf16", "f32"])
    ap.add_argument("--gate-gain", type=float, default=0.03, help="the adapter must lower its held-out answer loss by this share (3%%)")
    ap.add_argument("--gate-harm", type=float, default=0.05, help="and may raise the loss on other subjects by at most this share (5%%)")
    ap.add_argument("--no-gate", action="store_true", help="export even an adapter that fails the gate")
    ap.add_argument("--max-rows", type=int, default=3000, help="train on at most this many rows (a fixed random sample): ~6000 chat rows took a Colab session's whole time")
    ap.add_argument("--drive", default="", help="copy every exported adapter and its gate report here at once (e.g. /content/drive/MyDrive/meridian-adapters), so a disconnect loses nothing")
    ap.add_argument("--retries", type=int, default=1, help="when the gate rejects an adapter: train it again this many times with settings aimed at the failure")
    a = ap.parse_args()
    if not os.path.isfile(os.path.join(a.llama, "convert_lora_to_gguf.py")):   # Colab: llama.cpp is cloned next to the repo
        for c in ("/content/llama.cpp", os.path.join(os.path.dirname(os.getcwd()), "llama.cpp")):
            if os.path.isfile(os.path.join(c, "convert_lora_to_gguf.py")): a.llama = c; break
    a.llama = os.path.abspath(a.llama)
    import torch
    from datasets import Dataset
    from peft import LoraConfig
    import transformers
    from transformers import AutoTokenizer
    from trl import SFTConfig, SFTTrainer
    slots = sorted({re.sub(r"_v\d+\.jsonl$", "", os.path.basename(f)) for f in glob.glob(os.path.join(a.data, "*_v*.jsonl"))} - {"holdout"}) if a.slots == "all" else a.slots.split(",")
    os.makedirs(a.out, exist_ok=True)
    # a slot whose adapter is already in --out is done: re-running after a disconnect trains only what is missing
    done = [sl for sl in slots if os.path.isfile(os.path.join(a.out, "%s.%s.lora.gguf" % (a.name, sl)))]
    if done and not a.force:
        print("already trained (kept; --force trains them again):", ", ".join(done))
        slots = [sl for sl in slots if sl not in done]
    if not slots: print("nothing to train"); return
    print("to train:", ", ".join(slots))
    if not os.path.isdir(a.base):   # convert_lora_to_gguf.py needs the base as a local folder
        from huggingface_hub import snapshot_download
        a.base = snapshot_download(a.base)
    tok = AutoTokenizer.from_pretrained(a.base)
    dt = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
    print("precision:", "bf16" if dt == torch.bfloat16 else "fp16")
    try:
        import fla  # noqa: F401  flash-linear-attention: fast kernels for Qwen3.5's linear-attention (GatedDeltaNet) layers
        print("flash-linear-attention: yes")
    except Exception:
        print("flash-linear-attention: NO (pip install flash-linear-attention causal-conv1d: the linear-attention layers run much slower without it)")
    attn = a.attn
    if attn == "auto":
        try:
            import flash_attn  # noqa: F401
            attn = "flash_attention_2"
        except Exception:
            attn = "sdpa"
    if attn == "flash_attention_2":
        import flash_attn  # noqa: F401  asked for by name: fail here, not after the download
    vram = torch.cuda.get_device_properties(0).total_memory / 2**30 if torch.cuda.is_available() else 0
    bs = a.batch or (4 if vram >= 40 else 2)
    gc = vram < 40
    print("GPU: %s, %.0f GB · attention: %s · batch %d x accumulation %d%s" % (torch.cuda.get_device_name(0) if vram else "none", vram, attn, bs, 16 // bs,
                                                                         " · gradient checkpointing" if gc else ""))
    model = None
    summary = []
    if a.drive: os.makedirs(a.drive, exist_ok=True)
    for slot in slots:
        try:
            model, res = train_slot(a, slot, tok, model, dt, attn, bs, gc, torch, Dataset, LoraConfig, transformers, SFTConfig, SFTTrainer)
        except Exception as e:   # one slot's crash never ends the run: the report says what broke, the next slot trains
            import traceback; traceback.print_exc()
            res = {"slot": slot, "result": "ERROR: " + str(e).split("\n")[0][:200]}
            json.dump(res, open(os.path.join(a.out, "%s.%s.gate.json" % (a.name, slot)), "w"), indent=1)
            try: torch.cuda.empty_cache()
            except Exception: pass
        summary.append(res)
    # 3.0.00 the run ends with one table: every slot, PASSED (exported) / REJECTED with its numbers / SKIPPED / ERROR
    print("\n================ SUMMARY ================")
    for r in summary:
        nums = (" own answers %+.1f%%, other subjects %+.1f%%" % (-100 * r["gain"], 100 * r["harm"])) if "gain" in r else ""
        print("%-14s %s%s" % (r["slot"], r["result"], nums))
    json.dump(summary, open(os.path.join(a.out, "%s.summary.json" % a.name), "w"), indent=1)
    if a.drive:
        import shutil; shutil.copy(os.path.join(a.out, "%s.summary.json" % a.name), a.drive)
        print("copied to", a.drive)


def train_slot(a, slot, tok, model, dt, attn, bs, gc, torch, Dataset, LoraConfig, transformers, SFTConfig, SFTTrainer):
        f = newest(a.data, slot)
        raw = rows(f) if f else []
        if len(raw) < a.min_rows:
            print("skip %s: %d rows (needs %d)" % (slot, len(raw), a.min_rows)); return model, {"slot": slot, "result": "SKIPPED: %d rows (needs %d)" % (len(raw), a.min_rows)}
        sysp = system_prompt(slot)
        import random
        rnd = random.Random(7); rnd.shuffle(raw)
        allr = [render(tok, m, sysp) for m in raw]
        nh = max(20, min(75, len(allr) // 20))   # 5% held out (20-75) for the quality gate
        held, data = allr[:nh], allr[nh:]
        if len(data) > a.max_rows: print("   %d rows: a fixed sample of %d is trained (--max-rows)" % (len(data), a.max_rows)); data = data[:a.max_rows]
        # a general check set: other slots' rows, so an adapter that makes the model worse at everything else is caught
        gen = []
        for of in sorted(glob.glob(os.path.join(a.data, "*_v*.jsonl"))):
            osl = re.sub(r"_v\d+\.jsonl$", "", os.path.basename(of))
            if osl in (slot, "holdout") or of != newest(a.data, osl): continue
            orow = rows(of); rnd.shuffle(orow); gen += [render(tok, m, sysp) for m in orow[:6]]
        gen = gen[:60]
        print("== %s: %d rows from %s (%d held out, %d general check rows)" % (slot, len(data), f, len(held), len(gen)))
        if model is None:   # Qwen3.5 is image-text-to-text: a text-only causal LM class first, then the multimodal one (never vision)
            for cls in ("AutoModelForCausalLM", "AutoModelForImageTextToText", "AutoModelForMultimodalLM"):
                if not hasattr(transformers, cls): continue
                try:
                    model = getattr(transformers, cls).from_pretrained(a.base, dtype=dt, device_map="auto", attn_implementation=attn); print("   loaded with", cls, "(once, reused for every slot)"); break
                except Exception as e: print("   %s: %s" % (cls, str(e).split("\n")[0][:160]))
            if model is None: sys.exit("could not load the base model")
        # every linear layer of the language model (full attention, the linear-attention projections, the MLP), none in vision
        names = sorted({n.split(".")[-1] for n, m in model.named_modules() if isinstance(m, torch.nn.Linear) and "visual" not in n and "vision" not in n and "lm_head" not in n})
        # 3.0.00: only the standard attention and MLP projections. LoRA on Qwen3.5's linear-attention (GatedDeltaNet)
        # projections depends on llama.cpp applying them right on hybrid models (fixed upstream only in Nov 2026), and a
        # wrong apply on 24 of 32 layers is what makes a model answer badly; attention + MLP carry the knowledge
        std = [x for x in ("q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj") if x in names]
        if len(std) >= 4: names = std
        print("   LoRA on:", ", ".join(names))
        # 3.0.00: gentler than before (rank 16/32, alpha 2x, lr 2e-4, 2 epochs over-wrote the base's general skill):
        # rank 16, alpha = rank, lr 1e-4, one epoch (two under 800 rows). A rejected try is trained again with settings aimed
        # at what failed: harm on other subjects -> half the learning rate; too little gain -> one more epoch.
        lr, epochs = a.lr, a.epochs or (2 if len(data) < 800 else 1)
        rep = None
        for attempt in range(1 + max(0, a.retries)):
            model, rep, pdir = fit_once(a, slot, tok, model, data, held, gen, lr, epochs, names, bs, gc, torch, Dataset, LoraConfig, SFTConfig, SFTTrainer)
            rep["try"] = attempt + 1; rep["lr"] = lr; rep["epochs"] = epochs
            if rep["passed"] or a.no_gate: break
            if attempt < a.retries:
                if rep["harm"] > a.gate_harm: lr = lr / 2; why = "other subjects got worse: half the learning rate"
                else: epochs = epochs + 1; why = "too little gain: one more epoch"
                print("   gate rejected try %d (%s); training again" % (attempt + 1, why))
        gguf = os.path.join(a.out, "%s.%s.lora.gguf" % (a.name, slot))
        if rep["passed"] or a.no_gate:
            # q8_0: half the size and RAM of f16 with no measurable loss for a LoRA (13 adapters ~0.45 GB instead of ~1 GB)
            subprocess.run([sys.executable, os.path.join(a.llama, "convert_lora_to_gguf.py"), "--base", a.base, "--outtype", a.outtype, "--outfile", gguf, pdir], check=True)
            print("   -> %s (%.1f MB)" % (gguf, os.path.getsize(gguf) / 1e6))
            rep["result"] = "PASSED, exported (%.0f MB, try %d)" % (os.path.getsize(gguf) / 1e6, rep["try"])
        else:
            rep["result"] = "REJECTED after %d tries, not exported" % rep["try"]
        gj = os.path.join(a.out, "%s.%s.gate.json" % (a.name, slot))
        json.dump(rep, open(gj, "w"), indent=1)
        if a.drive:
            import shutil
            for x in (gguf, gj):
                if os.path.isfile(x): shutil.copy(x, a.drive)
        return model, rep


def fit_once(a, slot, tok, model, data, held, gen, lr, epochs, names, bs, gc, torch, Dataset, LoraConfig, SFTConfig, SFTTrainer):
        rank = a.rank or 16
        peft = LoraConfig(r=rank, lora_alpha=rank, lora_dropout=0.05, bias="none", task_type="CAUSAL_LM",
                          target_modules=r"^(?!.*(visual|vision)).*\.(" + "|".join(names) + r")$")
        pdir = os.path.join(a.out, "peft-" + slot)
        import inspect
        kw = dict(output_dir=pdir, num_train_epochs=epochs, per_device_train_batch_size=bs, gradient_accumulation_steps=16 // bs,
                  gradient_checkpointing=gc, gradient_checkpointing_kwargs={"use_reentrant": False} if gc else None,
                  learning_rate=lr, lr_scheduler_type="cosine", warmup_ratio=0.03, logging_steps=10, save_strategy="no",
                  max_length=2048, completion_only_loss=True, bf16=torch.cuda.is_bf16_supported(), fp16=not torch.cuda.is_bf16_supported(), report_to=[])
        cp = inspect.signature(SFTConfig.__init__).parameters   # trl renamed things between versions: use what this one has
        if "max_length" not in cp and "max_seq_length" in cp: kw["max_seq_length"] = kw.pop("max_length")
        dropped = [k for k in kw if k not in cp]
        if dropped: print("   (this trl has no", ", ".join(dropped), "- left out)")
        cfg = SFTConfig(**{k: v for k, v in kw.items() if k in cp})
        tp = inspect.signature(SFTTrainer.__init__).parameters
        tk = {"processing_class": tok} if "processing_class" in tp else {"tokenizer": tok}
        tr = SFTTrainer(model=model, args=cfg, train_dataset=Dataset.from_list(data), peft_config=peft, **tk)
        tr.train(); tr.model.save_pretrained(pdir); tok.save_pretrained(pdir)
        # 3.0.00 quality gate: the adapter must lower the loss on its own held-out answers and must not raise the loss on
        # other subjects; a worse adapter is not exported (an adapter that made the model "dumb" never reaches the phone)
        with tr.model.disable_adapter():
            b_held, b_gen = answer_loss(tr.model, tok, held), answer_loss(tr.model, tok, gen)
        a_held, a_gen = answer_loss(tr.model, tok, held), answer_loss(tr.model, tok, gen)
        better = (b_held - a_held) / max(b_held, 1e-6); worse = (a_gen - b_gen) / max(b_gen, 1e-6)
        ok = better >= a.gate_gain and worse <= a.gate_harm
        rep = {"slot": slot, "rows": len(data), "held": len(held), "general": len(gen), "loss_held_base": round(b_held, 4), "loss_held_adapter": round(a_held, 4),
               "loss_general_base": round(b_gen, 4), "loss_general_adapter": round(a_gen, 4), "gain": round(better, 4), "harm": round(worse, 4), "passed": ok}
        print("   gate: own answers %.3f -> %.3f (%+.1f%%), other subjects %.3f -> %.3f (%+.1f%%): %s" % (
            b_held, a_held, -100 * better, b_gen, a_gen, 100 * worse, "PASSED" if ok else "REJECTED"))
        model = tr.model.unload()   # the LoRA layers out, the same base in memory for the next try or slot
        del tr; torch.cuda.empty_cache()
        return model, rep, pdir


if __name__ == "__main__":
    main()

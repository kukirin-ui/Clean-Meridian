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
  Settings per slot: rank 16 (32 over 3000 rows), alpha 2x rank, dropout 0.05, every language-model linear layer, lr 2e-4,
  2 epochs (1 over 4000 rows); --rank and --epochs override. bf16 where the GPU has it; the base is loaded once, 2048 tokens, loss on the answer only (prompt/completion format). Slots with fewer than 50 rows are skipped (say so).
  Re-running is safe: slots whose .lora.gguf is already in --out are skipped (--force trains them again).
  Result: ./adapters/<name>.<slot>.lora.gguf (f16) for each slot, plus the PEFT folder. Copy the .gguf files into the
  phone's models folder (~/models), open Chat > Local models and scan: the Adapters page shows them.
"""
import argparse, glob, json, os, re, subprocess, sys

def newest(data, slot):
    fs = glob.glob(os.path.join(data, "%s_v*.jsonl" % slot))
    fs.sort(key=lambda f: int(re.search(r"_v(\d+)\.jsonl$", f).group(1)))
    return fs[-1] if fs else None

def rows(path):
    out = []
    for line in open(path, encoding="utf-8"):
        try: r = json.loads(line)
        except ValueError: continue
        m = r.get("messages")
        if isinstance(m, list) and len(m) >= 2 and m[-1].get("role") == "assistant" and str(m[-1].get("content", "")).strip():
            out.append({"prompt": m[:-1], "completion": [m[-1]]})   # TRL trains on the completion only
    return out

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
    for slot in slots:
        f = newest(a.data, slot)
        data = rows(f) if f else []
        if len(data) < a.min_rows: print("skip %s: %d rows (needs %d)" % (slot, len(data), a.min_rows)); continue
        print("== %s: %d rows from %s" % (slot, len(data), f))
        load_base = model is None
        while load_base:   # Qwen3.5 is image-text-to-text: a text-only causal LM class first, then the multimodal one (never vision)
            for cls in ("AutoModelForCausalLM", "AutoModelForImageTextToText", "AutoModelForMultimodalLM"):
                if not hasattr(transformers, cls): continue
                try:
                    model = getattr(transformers, cls).from_pretrained(a.base, dtype=dt, device_map="auto", attn_implementation=attn); print("   loaded with", cls, "(once, reused for every slot)"); break
                except Exception as e: print("   %s: %s" % (cls, str(e).split("\n")[0][:160]))
            if model is None: sys.exit("could not load the base model")
            # every linear layer of the language model (full attention, the linear-attention projections, the MLP), none in vision
            names = sorted({n.split(".")[-1] for n, m in model.named_modules() if isinstance(m, torch.nn.Linear) and "visual" not in n and "vision" not in n and "lm_head" not in n})
            print("   LoRA on:", ", ".join(names))
            load_base = False
        rank = a.rank or (32 if len(data) > 3000 else 16)
        peft = LoraConfig(r=rank, lora_alpha=2 * rank, lora_dropout=0.05, bias="none", task_type="CAUSAL_LM",
                          target_modules=r"^(?!.*(visual|vision)).*\.(" + "|".join(names) + r")$")
        pdir = os.path.join(a.out, "peft-" + slot)
        import inspect
        kw = dict(output_dir=pdir, num_train_epochs=a.epochs or (1 if len(data) > 4000 else 2), per_device_train_batch_size=bs, gradient_accumulation_steps=16 // bs,
                  gradient_checkpointing=gc, gradient_checkpointing_kwargs={"use_reentrant": False} if gc else None,
                  learning_rate=2e-4, lr_scheduler_type="cosine", warmup_ratio=0.03, logging_steps=10, save_strategy="no",
                  max_length=2048, bf16=torch.cuda.is_bf16_supported(), fp16=not torch.cuda.is_bf16_supported(), report_to=[])
        cp = inspect.signature(SFTConfig.__init__).parameters   # trl renamed things between versions: use what this one has
        if "max_length" not in cp and "max_seq_length" in cp: kw["max_seq_length"] = kw.pop("max_length")
        dropped = [k for k in kw if k not in cp]
        if dropped: print("   (this trl has no", ", ".join(dropped), "- left out)")
        cfg = SFTConfig(**{k: v for k, v in kw.items() if k in cp})
        tp = inspect.signature(SFTTrainer.__init__).parameters
        tk = {"processing_class": tok} if "processing_class" in tp else {"tokenizer": tok}
        tr = SFTTrainer(model=model, args=cfg, train_dataset=Dataset.from_list(data), peft_config=peft, **tk)
        tr.train(); tr.model.save_pretrained(pdir); tok.save_pretrained(pdir)
        gguf = os.path.join(a.out, "%s.%s.lora.gguf" % (a.name, slot))
        subprocess.run([sys.executable, os.path.join(a.llama, "convert_lora_to_gguf.py"), "--base", a.base, "--outtype", "f16", "--outfile", gguf, pdir], check=True)
        print("   -> %s (%.1f MB)" % (gguf, os.path.getsize(gguf) / 1e6))
        model = tr.model.unload()   # the LoRA layers out, the same base in memory for the next slot
        del tr; torch.cuda.empty_cache()

if __name__ == "__main__":
    main()

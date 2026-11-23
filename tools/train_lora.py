#!/usr/bin/env python3
"""tools/train_lora.py: train Meridian's LoRA adapters on a GPU machine (Colab, Kaggle, RunPod, any CUDA box) and turn
them into GGUF files llama-server loads next to the base model.

  pip install -U "transformers>=4.46" "peft>=0.13" "trl>=0.12" datasets accelerate gguf sentencepiece
  git clone --depth 1 https://github.com/ggml-org/llama.cpp
  python3 tools/train_lora.py --base <HF repo or local folder of the base model> --name Qwen3.5-2B \
      --data knowledge/qa/train --slots all --llama ./llama.cpp --out ./adapters

  --base   the SAME model the phone runs, in Hugging Face format (the GGUF on the phone must be made from it)
  --name   the start of the base GGUF's file name without the quant: Qwen3.5-2B-Q4_K_M.gguf -> Qwen3.5-2B
           (Chat ties <name>.<slot>.lora.gguf to that base)
  --data   a folder with <slot>_vN.jsonl files (tools/qa_to_train.py, Chat's Export training data); the newest vN is used
  --slots  all, or a list: code-py,net,judge ...
  Settings per slot: rank 16, alpha 32, dropout 0.05, all attention and MLP projections, lr 2e-4, 3 epochs (2 when a slot
  has over 3000 rows), 2048 tokens, loss on the answer only (prompt/completion format). Slots with fewer than 50 rows are skipped (say so).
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
    if not os.path.isdir(a.base):   # convert_lora_to_gguf.py needs the base as a local folder
        from huggingface_hub import snapshot_download
        a.base = snapshot_download(a.base)
    tok = AutoTokenizer.from_pretrained(a.base)
    for slot in slots:
        f = newest(a.data, slot)
        data = rows(f) if f else []
        if len(data) < a.min_rows: print("skip %s: %d rows (needs %d)" % (slot, len(data), a.min_rows)); continue
        print("== %s: %d rows from %s" % (slot, len(data), f))
        dt = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16
        model = None
        # Qwen3.5 is image-text-to-text: a text-only causal LM class first, then the multimodal one (vision is never trained)
        for cls in ("AutoModelForCausalLM", "AutoModelForImageTextToText", "AutoModelForMultimodalLM"):
            if not hasattr(transformers, cls): continue
            try: model = getattr(transformers, cls).from_pretrained(a.base, dtype=dt, device_map="auto"); print("   loaded with", cls); break
            except Exception as e: print("   %s: %s" % (cls, str(e).split("\n")[0][:160]))
        if model is None: sys.exit("could not load the base model")
        # every linear layer of the language model (full attention, the linear-attention projections, the MLP), none in vision
        names = sorted({n.split(".")[-1] for n, m in model.named_modules() if isinstance(m, torch.nn.Linear) and "visual" not in n and "vision" not in n and "lm_head" not in n})
        print("   LoRA on:", ", ".join(names))
        peft = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05, bias="none", task_type="CAUSAL_LM",
                          target_modules=r"^(?!.*(visual|vision)).*\.(" + "|".join(names) + r")$")
        pdir = os.path.join(a.out, "peft-" + slot)
        import inspect
        kw = dict(output_dir=pdir, num_train_epochs=2 if len(data) > 3000 else 3, per_device_train_batch_size=4, gradient_accumulation_steps=4,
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
        del tr, model; torch.cuda.empty_cache()

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""3.0.00: train_lora renders each row like the phone (system text, thinking off) and trains on the answer only."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import train_lora as t
fails = 0
def ok(c, m):
    global fails
    print(("ok   " if c else "FAIL ") + m); fails += 0 if c else 1
class Tok:
    eos_token = "<|im_end|>"
    def apply_chat_template(self, m, tokenize=False, add_generation_prompt=False, enable_thinking=True):
        s = "".join("<|im_start|>%s\n%s<|im_end|>\n" % (x["role"], x["content"]) for x in m)
        return s + ("<|im_start|>assistant\n" + ("" if enable_thinking else "<think>\n\n</think>\n\n") if add_generation_prompt else "")
sp = t.system_prompt("llm")
ok("Meridian agent in Chat" in sp and "{APP}" not in sp, "the phone's system text (FAMILY_PREFIX [FULL] + Chat tools)")
r = t.render(Tok(), [{"role": "system", "content": "old"}, {"role": "user", "content": "q?"}, {"role": "assistant", "content": " a "}], sp)
ok(r["prompt"].startswith("<|im_start|>system\nYou are the Meridian agent") and "old" not in r["prompt"], "the row's own system message is replaced by the phone's")
ok(r["prompt"].endswith("<think>\n\n</think>\n\n"), "thinking off, as Chat's requests")
ok(r["completion"] == "a<|im_end|>\n", "the answer ends with the end-of-turn token")
# 3.0.00 the run without a GPU: train_slot with fit_once stubbed. A rejected try is trained again with settings aimed at the
# failure (harm -> half the learning rate, little gain -> one more epoch); only a pass is exported and copied to --drive;
# a big slot is trained on a fixed sample (--max-rows)
import tempfile, types, json as _j
out, drv = tempfile.mkdtemp(), tempfile.mkdtemp()
A = types.SimpleNamespace(data="knowledge/qa/train", min_rows=50, max_rows=3000, lr=1e-4, epochs=0, retries=1, rank=0, gate_gain=0.03, gate_harm=0.05, no_gate=False,
                          out=out, name="Qwen3.5-4B", drive=drv, llama="/x", base="/b", outtype="q8_0")
calls = []
def fake_fit(results):
    it = iter(results)
    def f(a, slot, tok, model, data, held, gen, lr, epochs, *rest):
        g, h = next(it); calls.append((slot, len(data), lr, epochs))
        return model, {"slot": slot, "gain": g, "harm": h, "passed": g >= a.gate_gain and h <= a.gate_harm}, out
    return f
t.subprocess = types.SimpleNamespace(run=lambda cmd, check: open(cmd[cmd.index("--outfile") + 1], "wb").write(b"GGUF" + b"0" * 2000000))
t.render = lambda tok, m, sp: {"prompt": "p", "completion": "c"}
FT = types.SimpleNamespace(nn=types.SimpleNamespace(Linear=type("Linear", (), {})))
class FM:
    def named_modules(self): return [("model.layers.0.self_attn.q_proj", FT.nn.Linear())]
t.fit_once = fake_fit([(0.01, 0.20), (0.08, 0.01)])        # try 1: harm -> lr halved; try 2 passes
m, r1 = t.train_slot(A, "chat", Tok(), FM(), None, "sdpa", 2, True, FT, None, None, None, None, None)
ok(calls[0][1] == 3000 and calls[1][2] == 5e-5 and r1["try"] == 2 and r1["result"].startswith("PASSED") and os.path.isfile(os.path.join(drv, "Qwen3.5-4B.chat.lora.gguf")) and os.path.isfile(os.path.join(drv, "Qwen3.5-4B.chat.gate.json")),
   "chat (5946 rows): a 3000-row sample; harm on try 1 -> half the learning rate; the pass is exported and copied to Drive at once")
calls.clear(); t.fit_once = fake_fit([(0.01, 0.0), (0.02, 0.0)])   # too little gain twice
m, r2 = t.train_slot(A, "code-c", Tok(), FM(), None, "sdpa", 2, True, FT, None, None, None, None, None)
ok(calls[1][3] == calls[0][3] + 1 and r2["result"].startswith("REJECTED after 2 tries") and not os.path.isfile(os.path.join(out, "Qwen3.5-4B.code-c.lora.gguf")) and _j.load(open(os.path.join(out, "Qwen3.5-4B.code-c.gate.json")))["gain"] == 0.02,
   "too little gain: one more epoch; rejected twice -> no adapter, but a gate report with the numbers")
print("%d failed" % fails if fails else "all passed")
sys.exit(1 if fails else 0)

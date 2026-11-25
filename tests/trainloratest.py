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
print("%d failed" % fails if fails else "all passed")
sys.exit(1 if fails else 0)

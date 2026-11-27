/* 3.0.00: what a small model gets for real questions (the owner's own kind), through MeridianKnowledge.forModel the way Chat
   asks for a 0.8B (one card, 1800 characters). Right card, or NO CARD where a card would only mislead. Also: "Wi-Fi" = "wifi",
   Croatian endings, the rarest words must be in the card, a card for a small model is never cut mid-line, and NO CARD lets
   the model answer code, maths and explanations itself.
   node tests/cardreplaytest.js */
global.window = global; global.localStorage = { getItem: () => null, setItem: () => {} };
/* 3.0.00: the pack is in Core only (knowledge-pack.json, the mirror's "pack" section); a test gives it to the engine as Core would */
global.MERIDIAN_KNOWLEDGE_DATA = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../shared/web/knowledge-pack.json"), "utf8"));
require("../shared/web/meridian-knowledge.js");
const K = global.MeridianKnowledge; let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const want = [
  ["How do I fix adb: more than one device/emulator?", "t20-adb-more-than-one-device"],
  ["my 35B MoE model runs out of memory in llama.cpp", "r1-big-moe-model-on-a-small-gpu-llama-cpp"],
  ["how do I read a resistor colour code", "n42-what-a-resistor-does-and-how-to-read-its-colour-code"],
  ["what is port forwarding", "n57-what-port-forwarding-is-and-when-to-use-it"],
  ["magisk bootloop after flashing patched boot", "d04-magisk-patch-exact-matching-boot-init-boot"],
  ["zašto mi se mobitel grije", "r9-phone-overheating-finding-the-real-cause"],
  ["how to change power plan windows 11", "n55-how-to-change-power-plan"],
  ["what is externalism in epistemology", "g1-2-externalism-in-epistemology"],
  ["tailscale ssh drops when switching wifi", "r34-mosh-tmux-over-tailscale"],
  ["Core says helper is not running", "m01-core-helper-not-running"],
  ["how do I test an API with curl and json", "n511-how-to-test-http-apis-with-curl"],
  ["what can termux do with wifi", "n56-what-can-termux-do-with-wifi-on-android"],
  ["write a python function that reverses a string", ""],
  ["what is the capital of France", ""]
];
const got = want.map(([q, id]) => { const f = K.forModel(q, 0.8, { k: 1, methods: false, brief: false, chars: 1800 }); return { q, id, g: f.used[0] || "", f }; });
got.forEach((r) => ok(r.g === r.id, (r.id ? "right card: " : "no card (one would mislead): ") + r.q, r.g || "NO CARD"));
ok(got.every((r) => r.f.text.length <= 1800 + 1300 && !/\(card cut here/.test(r.f.text) || /\n\(card cut here: ask for the rest\)/.test(r.f.text)), "a card for a small model is its short form or cut at a line end, never mid-line");
const none = got.find((r) => !r.id).f.text;
ok(/Answer from your own knowledge/.test(none) && !/discovery only/.test(none), "NO CARD lets the model answer code, maths and explanations itself", none.slice(0, 120));
/* query decomposition: a question in parts gets a card per part, in a small model's same room; one question stays one */
const dq = (q) => K.forModel(q, 0.8, { k: 1, methods: false, brief: false, chars: 1800 });
const d1 = dq("How do I fix adb: more than one device/emulator? Also how do I read a resistor colour code");
ok(d1.used.join(",") === "t20-adb-more-than-one-device,n42-what-a-resistor-does-and-how-to-read-its-colour-code", "two questions in one message: a card for each", d1.used.join(","));
const d2 = dq("1. what is port forwarding\n2. tailscale ssh drops when switching wifi");
ok(d2.used.length === 2 && d2.used[1] === "r34-mosh-tmux-over-tailscale", "numbered questions: a card for each", d2.used.join(","));
ok(dq("adb and fastboot are not detecting my phone").used.length <= 1 && dq("How do I fix adb: more than one device/emulator?").used.length === 1, "a plain 'and' and a single question are not split");
const A = MERIDIAN_KNOWLEDGE_DATA.agent;
ok(["full", "small", "mini"].every((k) => !/no card means NO CARD/.test(A[k]) && /answer (code, maths|what you know)/.test(A[k])), "every agent layer says NO CARD still means answer code, maths and facts", ["full", "small", "mini"].map((k) => (A[k].match(/NO CARD[^.]*\./) || [""])[0]).join(" / "));
console.log(fails ? fails + " FAILED" : "all ok"); process.exit(fails ? 1 : 0);

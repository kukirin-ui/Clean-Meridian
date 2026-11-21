/* 3.0.00: the internet switch (shared/web/meridian-net.js) in a bare window (node vm), the app's bridge a stand-in.
   1. With the switch on, the page's requests go out; loopback and the app's own files always do.
   2. With this app's switch off, or the family's master switch off in Core, a request to the internet is refused before it
      leaves, with the reason; a lookalike host (127.0.0.1.example) is the internet, not loopback.
   node tests/nettest.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

const sw = { app: true, master: true }, sent = [];
const w = {
  location: { href: "https://appassets.androidplatform.net/assets/www/index.html", origin: "https://appassets.androidplatform.net" },
  MeridianNet: { state: () => JSON.stringify({ app: sw.app, master: sw.master, online: sw.app && sw.master }), set: (on) => { sw.app = !!on; return ""; } },
  fetch: (u) => { sent.push(String(u)); return Promise.resolve({ ok: true }); },
  URL, Promise, Date, JSON, Math, setTimeout, console, Error, TypeError
};
w.window = w;
const ctx = vm.createContext(w);
vm.runInContext(fs.readFileSync(path.join(ROOT, "shared/web/meridian-net.js"), "utf8"), ctx, { filename: "meridian-net.js" });
const W = ctx.window;
const go = (u) => W.fetch(u).then(() => "sent", (e) => "refused: " + e.message);

(async () => {
  ok(await go("https://huggingface.co/api/models") === "sent", "switch on: the internet is reached");
  W.MeridianNetSet(false);
  const r = await go("https://huggingface.co/api/models");
  ok(/^refused: Offline: .*this app/.test(r), "this app's switch off: refused before it leaves", r);
  ok(await go("http://127.0.0.1:8080/health") === "sent", "loopback (the local model) still works");
  ok(await go("img/logo.png") === "sent", "the app's own files still load");
  ok(/^refused/.test(await go("https://127.0.0.1.example/x")), "a lookalike of loopback is the internet");
  W.MeridianNetSet(true); sw.master = false; W.MeridianNetState();   /* a change in Core is seen within a second; read it now */
  const m = await go("https://api.search.brave.com/");
  ok(/whole family/.test(m), "Core's master switch off: refused, and it says why", m);
  ok(sent.every((u) => !/huggingface|brave|example/.test(u) || u === "https://huggingface.co/api/models") && sent.filter((u) => /huggingface/.test(u)).length === 1, "nothing refused ever reached the network", sent.join(" "));
  console.log(fails ? fails + " failed" : "all ok");
  process.exit(fails ? 1 : 0);
})();

/* Chat webSearch: chosen engine first, then Brave, then DuckDuckGo. No browser.
   node tests/searchtest.js */
const fs = require("fs");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "out/assets/www/chat.js"), "utf8");
const a = src.indexOf("/* ---------- web search");
const b = src.indexOf("\nfunction readPage(");
if (a < 0 || b < a) { console.error("web search block not found"); process.exit(1); }
let calls = [], fail = {};
global.window = {};
global.document = { documentElement: { getAttribute: () => "en" } };
global.MeridianPhone = {
  webGet(u) {
    calls.push(u.split("?")[0]);
    for (const k in fail) if (u.includes(k)) return fail[k];
    if (u.includes("googleapis")) return JSON.stringify({ items: [{ title: "G", link: "https://g.example/a", snippet: "gs" }] });
    if (u.includes("format=json")) return JSON.stringify({ results: [{ title: "S", url: "https://s.example/a", content: "ss" }] });
    if (u.includes("brave.com")) return JSON.stringify({ web: { results: [{ title: "B", url: "https://b.example/a", description: "bs" }] } });
    if (u.includes("duckduckgo")) return '<a rel="nofollow" href="https://d.example/a" class="result-link">D result</a><td class="result-snippet">ds</td>';
    if (u.includes("custom.example")) return '<a href="https://custom.example/x">Own link here</a><a href="https://c.example/a">Custom result</a>';
    return "ERR unknown";
  }
};
const run = new Function("X", "cfg", src.slice(a, b) + "\nreturn { webSearch: webSearch, webCopy: webCopy, webEngine: webEngine };");
let failed = 0;
function t(label, X, f, expect) {
  calls = []; fail = f || {};
  const r = run(X, {}).webSearch("q");
  const got = r.items.length ? r.items[0].title : "(none)";
  const ok = got === expect;
  if (!ok) failed++;
  console.log((ok ? "ok " : "FAIL ") + label.padEnd(42), "->", r.engine, got, "| tried:", calls.join(", "));
}
t("default, no engine", {}, null, "D result");
t("old settings with Brave key", { braveKey: "k" }, null, "B");
t("google", { engine: "google", googleKey: "k", googleCx: "c" }, null, "G");
t("google 403 falls back", { engine: "google", googleKey: "k", googleCx: "c" }, { googleapis: "ERR 403" }, "D result");
t("google empty, Brave key", { engine: "google", googleKey: "k", googleCx: "c", braveKey: "b" }, { googleapis: "{}" }, "B");
t("google bad JSON", { engine: "google", googleKey: "k", googleCx: "c" }, { googleapis: "<html>" }, "D result");
t("google with no cx", { engine: "google", googleKey: "k" }, null, "D result");
t("searx", { engine: "searx", searxUrl: "https://sx.example/" }, null, "S");
t("custom", { engine: "custom", customUrl: "https://custom.example/s?q={q}" }, null, "Custom result");
t("all fail", { engine: "brave", braveKey: "b" }, { "brave.com": "ERR 401", duckduckgo: "ERR offline" }, "(none)");
global.window.prefs = { lang: "hr" };
const title = run({}, {}).webCopy().title;
console.log((title === "Web search" ? "ok " : "FAIL ") + "an old Croatian setting still gives the English title: " + title);
if (title !== "Web search") failed++;
process.exit(failed ? 1 : 0);

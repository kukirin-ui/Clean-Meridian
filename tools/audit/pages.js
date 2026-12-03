/* Every page of the four web apps, read from their own source: what tools/audit/crawl.js visits and what
   tests/manualtest.js expects in docs/SUITE-INVENTORY.txt (and so in Aurora's manual). A page added to an app is found here
   without anyone updating a list; the lists below only add pages the code builds in a way the source scan cannot see. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const rd = p => { try { return fs.readFileSync(path.join(ROOT, p), "utf8"); } catch (e) { return ""; } };
const uniq = a => Array.from(new Set(a)).sort();
const attr = (s, name) => [...s.matchAll(new RegExp('data-' + name + '="([a-z]+)"', "g"))].map(m => m[1]);

/* pages the apps draw from script (Parallel's Tools list, Chat's sheets opened by name) */
const EXTRA = {
  www_gaming: { view: "battery hardware home security system tools setup settings support", more: "about bench docs killer links parallel privacy profiles support tuning" },
  www_parallel: { view: "apis build console debug diagnose files home key plan settings setup support tools", more: "about clients commands desk docs doctor fixes mesh pc phone privacy" },
  www_nullcloud: { view: "home read tools library settings" },
  www: { sheet: "projects instructions memory files tfiles prompts termux mesh online fit recipes kpack lessons skills phone cluster about settings family tconnect pick", view: "home" }
};
const split = s => (s || "").split(" ").filter(Boolean);

function pages() {
  const out = {};
  for (const [dir, app] of [["www_gaming", "gaming"], ["www_parallel", "parallel"], ["www_nullcloud", "nullcloud"]]) {
    const s = rd("apps/" + app + "/web/index.html");
    out[dir] = {
      view: uniq(split(EXTRA[dir].view).concat(attr(s, "view"), attr(s, "go"))),
      more: uniq(split(EXTRA[dir].more).concat(attr(s, "more")))
    };
  }
  const chat = fs.readdirSync(path.join(ROOT, "apps/chat/web")).filter(f => /\.(js|html)$/.test(f)).map(f => rd("apps/chat/web/" + f)).join("\n");
  const sheets = [...chat.matchAll(/xsheet\s*===?\s*["']([a-z]+)["']/g)].map(m => m[1]);
  out.www = { view: split(EXTRA.www.view), sheet: uniq(split(EXTRA.www.sheet).concat(sheets)) };
  return out;
}
/* "view:home", "more:about", "sheet:mesh" per app folder, in crawl order */
function keys() {
  const p = pages(), out = {};
  for (const dir of ["www_gaming", "www_parallel", "www_nullcloud", "www"])
    out[dir] = [].concat(...["view", "more", "sheet"].map(k => (p[dir][k] || []).map(n => k + ":" + n)));
  return out;
}
module.exports = { pages, keys };
if (require.main === module) for (const [d, ks] of Object.entries(keys())) console.log(d, ks.length, ks.join(" "));

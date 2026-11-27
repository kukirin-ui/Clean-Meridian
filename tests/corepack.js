/* 3.0.00 test stand-in for Meridian Core's mirror: the knowledge pack is in Core only (shared/web/knowledge-pack.json, the
   mirror's "pack" section), and every app's engine reads it through MeridianData.mirrorSection("pack"). A test page has no
   Core, so this init script plays that one part of it with the real pack. It keeps whatever MeridianData a test sets up and
   only adds the two mirror calls when they are missing, so the page sees Core's pack the way it would on the phone.
     const { withCorePack } = require("./corepack");  await withCorePack(page);   (before page.goto) */
const fs = require("fs");
const path = require("path");
const PACK = path.join(__dirname, "..", "shared", "web", "knowledge-pack.json");
let text = null;

function script(packText) {
  return "(" + function (T) {
    var W = window, held = W.MeridianData;
    /* the pack, as Core's mirror would give it (the engine takes a pack that is already there) */
    try { W.MERIDIAN_KNOWLEDGE_DATA = JSON.parse(T); } catch (e) { }
    /* a Core the test sets up gets the mirror's "pack" section too; no Core stays no Core */
    function wrap(d) {
      if (!d || typeof d !== "object") return d;
      var own = typeof d.mirrorSection === "function" ? d.mirrorSection : null;
      d.mirrorSection = function (n) { return n === "pack" ? T : own ? own.apply(this, arguments) : ""; };
      var ix = typeof d.mirrorIndex === "function" ? d.mirrorIndex : null;
      d.mirrorIndex = function () {
        var o = null; try { o = ix ? JSON.parse(ix.apply(this, arguments) || "null") : null; } catch (e) { o = null; }
        o = o && o.sections ? o : { version: 1, sections: {} }; o.sections.pack = 1; return JSON.stringify(o);
      };
      return d;
    }
    held = wrap(held);
    try { Object.defineProperty(W, "MeridianData", { configurable: true, enumerable: true, get: function () { return held; }, set: function (v) { held = wrap(v); } }); } catch (e) { }
  } + ")(" + JSON.stringify(packText) + ");";
}

async function withCorePack(page) {
  if (text === null) text = fs.readFileSync(PACK, "utf8").trim();
  await page.addInitScript({ content: script(text) });
}

module.exports = { withCorePack, PACK };

/* Core · Translator, the apps' side (shared/web/meridian-lang.js) and Core's Helpers page row (apps/core/web/hub-helpers.js):
   no Core = original text with ok:false; English goes to the model as it is; Croatian goes through Core in pieces; a refused
   or damaged translation gives the original back with the reason; Core's page shows the Translator and its pack button.
   node tests/langtest.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
let fails = 0;
const ok = (c, n, x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' | ' + x : '')); if (!c) fails++; };

function load(core) {
  const W = { setTimeout, clearTimeout, Promise, JSON, console };
  W.window = W; W.globalThis = W;
  if (core) W.MeridianData = { lang: (op, json) => JSON.stringify(core(op, JSON.parse(json))) };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'shared/web/meridian-lang.js'), 'utf8'), W, { filename: 'meridian-lang.js' });
  return W.MeridianLang;
}

(async () => {
  // 1. Without Core the text comes back unchanged, with the reason.
  let L = load(null);
  let r = await L.forOwner('Run it', 'hr');
  ok(r.ok === false && r.text === 'Run it' && /Core 3.0.01/.test(r.why), 'no Core: original text and why', JSON.stringify(r));
  ok(L.status() === null && L.ready() === false, 'no Core: no status, not ready');

  // 2. With Core: English stays English, Croatian is translated, long text goes in pieces.
  const calls = [];
  L = load((op, a) => {
    calls.push([op, a]);
    if (op === 'status') return { ok: true, on: true, pack: 'ready', glossary: 40 };
    if (op === 'detect') return { ok: true, lang: /[čćšđž]|kako|zašto/i.test(a.text) ? 'hr' : 'en' };
    if (op === 'translate') return { ok: true, text: '[' + a.to + ']' + a.text, engine: 'mlkit', kept: 0 };
    return { ok: false };
  });
  ok(L.ready() === true, 'Core ready: pack on the phone and Translator on');
  r = await L.forModel('How do I run it?');
  ok(r.ok && r.from === 'en' && r.text === 'How do I run it?' && !calls.some(c => c[0] === 'translate'), 'English goes to the model untouched');
  r = await L.forModel('Kako da pokrenem model?');
  ok(r.ok && r.from === 'hr' && r.text === '[en]Kako da pokrenem model?', 'Croatian is translated to English for the model', JSON.stringify(r));
  r = await L.forOwner('Done.', 'hr');
  ok(r.ok && r.text === '[hr]Done.', 'the model\'s English goes back to Croatian');
  calls.length = 0;
  const long = Array.from({ length: 30 }, (_, i) => 'Odlomak ' + i + ' ' + 'x'.repeat(400)).join('\n\n');
  r = await L.translate(long, 'en', 'hr');
  const n = calls.filter(c => c[0] === 'translate').length;
  ok(r.ok && n >= 2 && calls.every(c => c[0] !== 'translate' || c[1].text.length <= 6000 + 402), 'a long text goes to Core in pieces', 'pieces ' + n);
  ok(r.text.split('[en]').length - 1 === n && r.text.replace(/\[en\]/g, '') === long, 'pieces come back whole and in order');

  // 3. Core refuses (Translator off, no pack, damaged placeholders): the original is shown with the reason.
  L = load((op) => op === 'translate' ? { ok: false, why: 'the translation damaged 1 protected part(s)', text: 'x' } : { ok: true, lang: 'hr' });
  r = await L.forModel('Zašto se ruši');
  ok(r.ok === false && r.text === 'Zašto se ruši' && /damaged/.test(r.why), 'a refused translation gives the original and why', JSON.stringify(r));

  // 4. Core's Helpers page lists the Translator with its pack and the Download button.
  const src = fs.readFileSync(path.join(ROOT, 'apps/core/web/hub-helpers.js'), 'utf8');
  ok(/\["translator", "Core · Translator"/.test(src) && /data-langprep/.test(src) && /A\.lang\("prepare"/.test(src), 'Core page: Translator row, pack status, Download button');
  const chat = fs.readFileSync(path.join(ROOT, 'apps/chat/web/index.html'), 'utf8');
  ok(chat.indexOf('<script src="meridian-lang.js"></script>') > chat.indexOf('<script src="meridian-mind.js"></script>'), 'Chat loads meridian-lang.js');
  const java = fs.readFileSync(path.join(ROOT, 'shared/java/port/com/meridian/port/Data.java'), 'utf8');
  ok(/@JavascriptInterface public String lang\(String op, String json\)/.test(java) && /call\("lang\." \+ op/.test(java), 'every app\'s MeridianData has lang(op, json)');
  const prov = fs.readFileSync(path.join(ROOT, 'apps/core/android/core/src/main/java/com/meridian/core/data/FamilyDataProvider.java'), 'utf8');
  ok(/startsWith\("lang\."\)\) return com\.meridian\.core\.lang\.Lang\.handle/.test(prov), 'Core\'s provider routes lang.* to the Translator');

  console.log(fails ? fails + ' FAILED' : 'all ok');
  process.exit(fails ? 1 : 0);
})();

"use strict";
const M = require("../apps/parallel/web/meridian-struct.js");
let failed = 0;
function check(ok, name, detail) { console.log((ok ? "ok   " : "FAIL ") + name + (detail ? " | " + detail : "")); if (!ok) failed++; }
check(M.abstract('alpha("secret", 123, /tmp/file.js)') === '<VAR> ( <STR> , <NUM> , <PATH> )', "abstraction preserves typed placeholders", M.abstract('alpha("secret", 123, /tmp/file.js)'));
check(M.abstract('alpha("one")') === M.abstract('beta("two")'), "identifier and string values generalize consistently");
const cards = [
  { id: "a", proven: true, wrong: "TypeError: cannot read property length", fixed: "Check value before reading length" },
  { id: "b", proven: true, wrong: "SyntaxError: unexpected token", fixed: "Close the expression and validate syntax" },
  { id: "c", proven: true, wrong: "TypeError: cannot read property length", fixed: "Guard null before accessing length" },
  { id: "d", proven: false, wrong: "TypeError: cannot read property length", fixed: "Unproven suggestion" }
];
const ranked = M.rankCards("TypeError cannot read property length", cards.filter(c => c.proven));
check(ranked.length >= 2, "ranker returns relevant corpus matches", String(ranked.length));
check(ranked[0].card.id === "a" || ranked[0].card.id === "c", "closest lexical error family ranks first", ranked[0] && ranked[0].card.id);
check(ranked.every(x => x.evidence && Number.isFinite(x.evidence.bm25)), "ranking exposes BM25 evidence");
check(ranked.some(x => x.evidence.bm25 !== 0), "BM25 uses query/document term frequencies");
check(M.topSimilar("TypeError cannot read property length", cards.filter(c => c.proven), 3).every(x => x.card.proven), "topSimilar respects supplied proven-only corpus");
check(M.corpusStats(["alpha beta", "alpha gamma"]).df.alpha === 2, "document frequency is corpus-derived");
check(M.corpusStats(["alpha beta", "alpha gamma"]).avgdl === 2, "average document length is corpus-derived");
console.log(failed ? failed + " failed" : "all passed"); process.exit(failed ? 1 : 0);

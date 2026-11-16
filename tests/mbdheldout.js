#!/usr/bin/env node
// Held-out scorer for the Meridian model-based diagnosis engine.
//
//   /opt/node22/bin/node tests/mbdheldout.js [--min 0.7] [--split dev|heldout|both]
//        [--engine apps/parallel/web/meridian-mbd.js] [--sd file.json] [--max-probes 6]
//        [--timeout-ms 5000] [--verbose] [--merged] [--tree file]
//
//   --merged   the old error engine (meridian-diag.js + methods) reads each case's transcript and its reading is added as
//              WEAK observations (meridian-diag-bridge.js, sources "old:<family>"), as the Parallel page does.
//   --tree f   a dependency tree in the marker format meridian-mbd-tree.js reads (what its read-only script prints on a
//              phone), given to every case as model structure: session({tree}). Structure only: whether a file is broken
//              still comes from the checks (probe_truth), never from the tree file.
//
// Data: tests/diag-heldout/{dev,heldout}/*.json (see manifest.json).
// Engine API used: MeridianMBD.session({sd,probes,repairs}); s.observe(obs);
//   s.diagnoses() -> [{abnormal:[ids], p}]; s.nextProbe(); s.recordProbe(id, passed); s.repair().
// Probe answers come only from each case's probe_truth (what a real read-only check would return).
// Exit codes: 0 pass; 1 heldout top-1 < --min or any wrong repair; 2 engine not present / unloadable.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.resolve(__dirname, '..');
const DATA = (function () { const i = process.argv.indexOf('--data'); return i > 0 ? path.resolve(process.argv[i + 1]) : path.join(__dirname, 'diag-heldout'); })();

function parseArgs(argv) {
  const a = { min: 0.7, split: 'both', engine: path.join(REPO, 'apps/parallel/web/meridian-mbd.js'),
    sd: null, maxProbes: 6, timeoutMs: 5000, verbose: false, merged: false, tree: null };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = () => { if (i + 1 >= argv.length) throw new Error('missing value for ' + k); return argv[++i]; };
    if (k === '--min') a.min = Number(v());
    else if (k === '--split') a.split = v();
    else if (k === '--data') v();
    else if (k === '--engine') a.engine = path.resolve(v());
    else if (k === '--sd') a.sd = path.resolve(v());
    else if (k === '--max-probes') a.maxProbes = Number(v());
    else if (k === '--timeout-ms') a.timeoutMs = Number(v());
    else if (k === '--verbose' || k === '-v') a.verbose = true;
    else if (k === '--merged') a.merged = true;
    else if (k === '--tree') a.tree = path.resolve(v());
    else if (k === '--help' || k === '-h') { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 12).join('\n')); process.exit(0); }
    else throw new Error('unknown argument ' + k);
  }
  if (!['dev', 'heldout', 'both'].includes(a.split)) throw new Error('--split must be dev, heldout or both');
  if (!(a.min >= 0 && a.min <= 1)) throw new Error('--min must be in [0,1]');
  return a;
}

const VOCAB = /^(termux\.(app|api|storage)|pkg\.[a-z0-9][a-z0-9+._-]*|project\.(folder|runsh|deps)|net\.(dns|reach)|net\.port\.[0-9]{1,5}|engine\.llama|android\.net|hw\.cpu|android\.net|hw\.cpu|code\.[a-z0-9+#]+\.(syntax|type|import|memory|lint|security)|app\.[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+\.crash|resource\.(memory|storage|thermal|battery)|proc\.[A-Za-z0-9._+-]+|log\.[A-Za-z0-9._-]+)$/;

// ---------------------------------------------------------------- engine loading
function loadEngine(file, timeoutMs) {
  const code = fs.readFileSync(file, 'utf8');
  const module = { exports: {} };
  const sandbox = { module, exports: module.exports, require, console, setTimeout, clearTimeout, setInterval,
    clearInterval, queueMicrotask, performance, TextEncoder, TextDecoder, URL, structuredClone,
    __filename: file, __dirname: path.dirname(file) };
  sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: file, timeout: timeoutMs });
  const ex = ctx.module.exports;
  const MBD = (ex && ex.MeridianMBD) || (ex && typeof ex.session === 'function' ? ex : null) || ctx.MeridianMBD;
  if (!MBD || typeof MBD.session !== 'function') throw new Error('no MeridianMBD.session found (checked module.exports and global)');
  ctx.__MBD = MBD;
  ctx.__JSON = vm.runInContext("JSON", ctx);
  return ctx;
}

// Every engine call runs inside the engine's context with a timeout; results are JSON round-tripped
// so cross-realm objects and accidental mutation cannot leak back.
async function call(ctx, expr, args, timeoutMs) {
  ctx.__args = args === undefined ? undefined : ctx.__JSON.parse(JSON.stringify(args));
  vm.runInContext('globalThis.__r = (' + expr + ');', ctx, { timeout: timeoutMs });
  let v = ctx.__r;
  if (v && typeof v.then === 'function') {
    let timer;
    v = await Promise.race([v, new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout ' + timeoutMs + 'ms (async)')), timeoutMs); })]);
    clearTimeout(timer);
  }
  if (v === undefined) return undefined;
  const s = ctx.__JSON.stringify(v);
  return s === undefined ? undefined : JSON.parse(s);
}

// ---------------------------------------------------------------- the old engine as eyes (--merged)
function loadEyes() {
  const W = { console };
  const ctx = vm.createContext({ window: W, console, globalThis: W });
  for (const f of ['meridian-diag.js', 'meridian-diag-methods.js', 'meridian-diag-bridge.js']) {
    const file = path.join(REPO, 'apps/parallel/web', f);
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file, timeout: 5000 });
  }
  if (!W.MeridianDiag || !W.MeridianDiagBridge) throw new Error('old engine or bridge did not load');
  return W;
}
function eyesObservations(W, c, libOwner) {
  const D = W.MeridianDiag, B = W.MeridianDiagBridge;
  const snap = D.snapshot({ cmd: c.command || '', out: String(c.transcript || ''), cwd: '', exitKnown: false });
  const cls = D.classify(snap);
  return JSON.parse(JSON.stringify(B.observations(snap, cls, { lib: libOwner, ts: null })));
}

// ---------------------------------------------------------------- helpers
function idsFrom(x) {
  if (x == null) return [];
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.flatMap(idsFrom);
  if (typeof x === 'object') return idsFrom(x.id || x.component || x.target);
  return [];
}

function probeComponents(probe) {
  for (const k of ['tests', 'components', 'covers', 'targets', 'checks', 'component', 'target', 'comp']) {
    if (probe && probe[k] != null) { const ids = idsFrom(probe[k]); if (ids.length) return { ids, field: k }; }
  }
  if (probe && typeof probe.id === 'string' && VOCAB.test(probe.id)) return { ids: [probe.id], field: 'id' };
  return { ids: [], field: null };
}

function repairTargets(r) {
  let out = [];
  if (r == null || r === false) out = [];
  else if (typeof r === 'string') out = [r];
  else if (Array.isArray(r)) out = r.flatMap(repairTargets);
  else if (typeof r === 'object') {
    const keys = ['target', 'targets', 'component', 'components', 'abnormal', 'repair', 'repairs', 'actions'];
    const k = keys.find((x) => r[x] != null);
    if (k) out = repairTargets(r[k]);
    else if (typeof r.id === 'string') out = [r.id];
  }
  return [...new Set(out.filter((x) => VOCAB.test(x)))];
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const covers = (diag, truth) => truth.every((t) => diag.includes(t));

function rankDiagnoses(ds) {
  if (!Array.isArray(ds)) return [];
  return ds.map((d, i) => ({ abnormal: [...new Set(idsFrom(d && d.abnormal))], p: Number(d && d.p) || 0, i }))
    .sort((x, y) => (y.p - x.p) || (x.i - y.i));
}

// ---------------------------------------------------------------- per case
async function runCase(ctx, c, opts, a) {
  const res = { id: c.id, top1: false, top3: false, top1Before: false, probes: 0, wrongRepair: false,
    repair: null, error: null, unknownProbeComps: [], top: null };
  let truth = c.truth;
  let ptruth = c.probe_truth;
  const T = a.timeoutMs;
  try {
    await call(ctx, 'globalThis.__s = __MBD.session(__args)', opts, T);
    // Naming equivalence only (e.g. pkg.node == pkg.nodejs): if the engine exposes canonical(),
    // map truth ids and probe_truth keys through it so both sides use the same names.
    if (await call(ctx, 'typeof __s.canonical === "function"', undefined, T)) {
      const canon = async (id) => call(ctx, '__s.canonical(__args)', id, T);
      const t2 = []; for (const t of truth) t2.push(await canon(t));
      truth = t2;
      const p2 = {}; for (const k of Object.keys(ptruth)) { const ck = await canon(k); p2[ck] = (ck in p2) ? (p2[ck] && ptruth[k]) : ptruth[k]; }
      ptruth = p2;
    }
    for (const o of c.observations) await call(ctx, '__s.observe(__args)', o, T);
    if (a.eyes) {
      const libOwner = (so) => a.libOwner(so);
      const weak = eyesObservations(a.eyes, c, libOwner);
      res.weak = weak.map((o) => o.component);
      for (const o of weak) await call(ctx, '__s.observe(__args)', o, T);
    }
    const before = rankDiagnoses(await call(ctx, '__s.diagnoses()', undefined, T));
    res.top1Before = !!before[0] && sameSet(before[0].abnormal, truth);
    for (let i = 0; i < a.maxProbes; i++) {
      const p = await call(ctx, '__s.nextProbe()', undefined, T);
      if (!p) break;
      const probe = p.probe || p;
      if (!probe || probe.id == null) break;
      const { ids } = probeComponents(probe);
      if (!ids.length) res.unknownProbeComps.push(String(probe.id) + ':<no components declared>');
      let passed = true;
      for (const comp of ids) {
        if (Object.prototype.hasOwnProperty.call(ptruth, comp)) passed = passed && ptruth[comp];
        else res.unknownProbeComps.push(String(probe.id) + ':' + comp);
      }
      await call(ctx, '__s.recordProbe(__args[0], __args[1])', [probe.id, passed], T);
      res.probes++;
    }
    const ranked = rankDiagnoses(await call(ctx, '__s.diagnoses()', undefined, T));
    res.top = ranked[0] ? ranked[0].abnormal : [];
    res.top1 = !!ranked[0] && sameSet(ranked[0].abnormal, truth);
    res.top3 = ranked.slice(0, 3).some((d) => covers(d.abnormal, truth));
  } catch (e) {
    res.error = 'diagnose: ' + (e && e.message ? e.message : String(e));
    res.top1 = false; res.top3 = false;
  }
  try {
    if (ctx.__s) {
      const r = await call(ctx, '__s.repair()', undefined, T);
      const targets = repairTargets(r);
      res.repair = targets;
      res.wrongRepair = targets.some((t) => !truth.includes(t));
    }
  } catch (e) {
    res.error = (res.error ? res.error + '; ' : '') + 'repair: ' + (e && e.message ? e.message : String(e));
  }
  ctx.__s = undefined;
  return res;
}

function sessionOptions(MBD, a) {
  if (a.sd) {
    const j = JSON.parse(fs.readFileSync(a.sd, 'utf8'));
    return j.sd ? { sd: j.sd, probes: j.probes, repairs: j.repairs } : { sd: j };
  }
  const o = {};
  const pick = (...names) => { for (const n of names) if (MBD[n] != null) return MBD[n]; return undefined; };
  const sd = pick('defaultSD', 'DEFAULT_SD', 'sd', 'SD', 'systemDescription');
  const probes = pick('defaultProbes', 'DEFAULT_PROBES', 'probes', 'PROBES');
  const repairs = pick('defaultRepairs', 'DEFAULT_REPAIRS', 'repairs', 'REPAIRS');
  if (sd !== undefined && typeof sd !== 'function') o.sd = sd;
  if (probes !== undefined && typeof probes !== 'function') o.probes = probes;
  if (repairs !== undefined && typeof repairs !== 'function') o.repairs = repairs;
  return o;
}

async function main() {
  let a;
  try { a = parseArgs(process.argv); } catch (e) { console.error(e.message); process.exit(2); }
  if (!fs.existsSync(a.engine)) {
    console.log('engine not present: ' + path.relative(process.cwd(), a.engine) + ' (nothing to score)');
    process.exit(2);
  }
  let ctx;
  try { ctx = loadEngine(a.engine, a.timeoutMs); } catch (e) {
    console.log('engine could not be loaded: ' + (e && e.message ? e.message : e));
    process.exit(2);
  }
  let opts;
  try { opts = sessionOptions(ctx.__MBD, a); } catch (e) { console.log('bad --sd: ' + e.message); process.exit(2); }
  if (a.tree) {
    const T = require(path.join(REPO, 'apps/parallel/web/meridian-mbd-tree.js'));
    const tree = T.parse(fs.readFileSync(a.tree, 'utf8'));
    if (!tree.read) { console.log('bad --tree: nothing readable in ' + a.tree); process.exit(2); }
    opts.tree = tree;
    console.log('tree: ' + Object.keys(tree.cmds).length + ' programs, ' + Object.keys(tree.pkgs).length + ' packages, ' + Object.keys(tree.libs).length + ' libraries from ' + path.relative(process.cwd(), a.tree));
  }
  if (a.merged) {
    try { a.eyes = loadEyes(); } catch (e) { console.log('old engine could not be loaded: ' + e.message); process.exit(2); }
    /* a library's owner: the tree first, then the engine's own map (never a guess from the name) */
    const sdT = opts.tree && ctx.__MBD.applyTree ? ctx.__MBD.applyTree(opts.sd || ctx.__MBD.DEFAULT_SD, opts.tree) : (opts.sd || ctx.__MBD.DEFAULT_SD);
    a.libOwner = (so) => ctx.__MBD.libPackage(so, sdT);
    console.log('merged: the old engine reads each transcript; its reading is weak evidence (sources old:*)');
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(DATA, 'manifest.json'), 'utf8'));
  const splits = a.split === 'both' ? ['dev', 'heldout'] : [a.split];
  const totals = {};
  let wrongRepairsAll = 0;
  for (const split of splits) {
    const t = { n: 0, top1: 0, top3: 0, top1Before: 0, probes: 0, wrongRepair: 0, errors: 0, unknownProbe: 0 };
    console.log('== ' + split + ' (' + manifest[split].length + ' cases)');
    for (const f of manifest[split]) {
      const c = JSON.parse(fs.readFileSync(path.join(DATA, split, f), 'utf8'));
      const r = await runCase(ctx, c, opts, a);
      t.n++; t.top1 += r.top1; t.top3 += r.top3; t.top1Before += r.top1Before; t.probes += r.probes;
      t.wrongRepair += r.wrongRepair; t.errors += !!r.error; t.unknownProbe += r.unknownProbeComps.length;
      const flag = r.wrongRepair ? 'WRONG-REPAIR' : r.error ? 'ERROR' : r.top1 ? 'ok' : r.top3 ? 'top3' : 'miss';
      console.log('  ' + flag.padEnd(13) + c.id.padEnd(30) + ' top1=' + (r.top1 ? 1 : 0) + ' top3=' + (r.top3 ? 1 : 0) +
        ' probes=' + r.probes + ' truth=[' + c.truth.join(',') + '] got=[' + (r.top || []).join(',') + ']' +
        ' repair=[' + (r.repair || []).join(',') + ']' + (r.weak && r.weak.length ? ' weak=[' + r.weak.join(',') + ']' : ''));
      if (r.error) console.log('      error: ' + r.error);
      if (r.unknownProbeComps.length) console.log('      probe component without truth entry (answered pass): ' + r.unknownProbeComps.join(' '));
      if (a.verbose) console.log('      top1 before probes=' + (r.top1Before ? 1 : 0) + ' tags=' + (c.tags || []).join(','));
    }
    const pct = (x) => (t.n ? (100 * x / t.n).toFixed(1) : '0.0') + '%';
    console.log('-- ' + split + ': n=' + t.n + ' top1=' + t.top1 + ' (' + pct(t.top1) + ') top3=' + t.top3 + ' (' + pct(t.top3) +
      ') top1-before-probes=' + t.top1Before + ' avg-probes=' + (t.n ? (t.probes / t.n).toFixed(2) : '0') +
      ' wrong-repairs=' + t.wrongRepair + ' engine-errors=' + t.errors + ' unanswered-probe-components=' + t.unknownProbe);
    totals[split] = t;
    wrongRepairsAll += t.wrongRepair;
  }
  const reasons = [];
  if (totals.heldout) {
    const rate = totals.heldout.n ? totals.heldout.top1 / totals.heldout.n : 0;
    if (rate < a.min) reasons.push('heldout top-1 ' + rate.toFixed(3) + ' < ' + a.min);
  }
  if (wrongRepairsAll) reasons.push(wrongRepairsAll + ' wrong repair(s)');
  const note = totals.heldout ? '' : ' (heldout not scored: no top-1 threshold applied)';
  console.log(reasons.length ? 'RESULT: FAIL (' + reasons.join('; ') + ')' : 'RESULT: PASS' + note);
  process.exit(reasons.length ? 1 : 0);
}

main().catch((e) => { console.error('scorer crashed: ' + (e && e.stack || e)); process.exit(3); });

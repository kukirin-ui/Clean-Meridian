#!/usr/bin/env node
// Validates the second held-out diagnosis benchmark (diag-heldout2).
//   node tests/diag-heldout2/validate.js [--no-rerun]
// Checks: schema, component vocabulary (incl. android.net, hw.cpu, android:net probes),
// manifest vs files, internal consistency (analyser observation text appears in the
// transcript), probe_truth coverage (every truth id, every observed component, the
// baseline set, all code kinds of each language, loopback ports in the transcript),
// independence from tests/diag-heldout/dev, and re-runs every captured command to
// confirm it still reproduces the stored transcript.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HERE = __dirname;
const REPO = path.resolve(HERE, '..', '..');
const FORMAT_ONLY = 'format-of-real-message, not captured on a phone';
const VOCAB = new RegExp('^(' + [
  'termux\\.(app|api|storage)',
  'pkg\\.[a-z0-9][a-z0-9+._-]*',
  'project\\.(folder|runsh|deps)',
  'net\\.(dns|reach)',
  'net\\.port\\.[0-9]{1,5}',
  'android\\.net',
  'hw\\.cpu',
  'engine\\.llama',
  'code\\.[a-z0-9+#]+\\.(syntax|type|import|memory|lint|security)',
  'app\\.[A-Za-z][A-Za-z0-9_]*(\\.[A-Za-z][A-Za-z0-9_]*)+\\.crash',
  'resource\\.(memory|storage|thermal|battery)',
  'proc\\.[A-Za-z0-9._+-]+',
  'log\\.[A-Za-z0-9._-]+',
].join('|') + ')$');
const KINDS = new Set(['diagnostic', 'crash', 'resource', 'process', 'log', 'probe']);
const SEVERITIES = new Set(['info', 'warning', 'error', 'fatal']);
const OBS_KEYS = ['source', 'component', 'kind', 'ok', 'severity', 'file', 'line', 'col', 'code', 'message', 'evidence', 'ts'];
const CASE_KEYS = ['id', 'title', 'category', 'tags', 'transcript', 'provenance', 'observations', 'probe_truth', 'truth', 'notes'];
const BASELINE = ['termux.app', 'termux.storage', 'resource.memory', 'resource.storage', 'android.net',
  'net.dns', 'net.reach', 'project.folder', 'project.runsh', 'hw.cpu'];
const CODE_KINDS = ['syntax', 'type', 'import', 'memory'];
const ANDROID_NET_COMPONENTS = new Set(['android.net', 'net.dns', 'net.reach']);
const NOT_FROM_TRANSCRIPT = new Set(['monitor', 'android:net']);

const rerun = !process.argv.includes('--no-rerun');
const errors = [];
const warnings = [];
const err = (id, m) => errors.push(id + ': ' + m);
const warn = (id, m) => warnings.push(id + ': ' + m);
const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const manifest = readJSON(path.join(HERE, 'manifest.json'));
const dev = manifest.dev || [];
const heldout = manifest.heldout || [];
if (!heldout.length) err('manifest', 'no heldout cases');
const listed = [...dev, ...heldout];
if (new Set(listed).size !== listed.length) err('manifest', 'a case is listed twice');
const splitOf = {};
for (const [split, list] of [['dev', dev], ['heldout', heldout]]) {
  const dir = path.join(HERE, split);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : [];
  if (JSON.stringify(files) !== JSON.stringify([...list].sort())) err('manifest', split + '/ contents do not match manifest');
  for (const f of list) splitOf[f] = split;
}

// Independence from the first benchmark: no shared ids or transcripts with its dev split.
const oldDevDir = path.join(REPO, 'tests', 'diag-heldout', 'dev');
const oldDev = fs.existsSync(oldDevDir) ? fs.readdirSync(oldDevDir).filter((f) => f.endsWith('.json')).map((f) => readJSON(path.join(oldDevDir, f))) : [];

function normalize(text, rules) {
  let t = text;
  for (const [re, rep] of rules || []) t = t.replace(new RegExp(re, 'gm'), rep);
  return t;
}

function loopbackPorts(text) {
  const ports = new Set();
  const res = [/(?:127\.0\.0\.1|localhost):([0-9]{2,5})\b/g, /127\.0\.0\.1,? port:? ([0-9]{2,5})\b/g, /--port ([0-9]{2,5})\b/g];
  for (const re of res) for (const m of text.matchAll(re)) ports.add(m[1]);
  return [...ports];
}

const counts = { total: 0, captured: 0, format: 0, reran: 0, reproduced: 0, envMismatch: 0, skipped: 0 };
const byCategory = {};
const byTag = {};
const seenIds = new Set();
for (const f of listed) {
  const p = path.join(HERE, splitOf[f], f);
  if (!fs.existsSync(p)) { err(f, 'listed but missing'); continue; }
  const c = readJSON(p);
  const id = c.id || f;
  counts.total++;
  if (seenIds.has(id)) err(id, 'duplicate id');
  seenIds.add(id);
  for (const k of CASE_KEYS) if (!(k in c)) err(id, 'missing field ' + k);
  if (c.id + '.json' !== f) err(id, 'file name does not match id');
  if (typeof c.title !== 'string' || !c.title) err(id, 'empty title');
  if (typeof c.transcript !== 'string' || !c.transcript.trim()) err(id, 'empty transcript');
  if (!['code', 'system'].includes(c.category)) err(id, 'bad category');
  if (!Array.isArray(c.tags)) err(id, 'tags not an array');
  byCategory[c.category] = (byCategory[c.category] || 0) + 1;
  for (const t of c.tags || []) byTag[t] = (byTag[t] || 0) + 1;
  if (!Array.isArray(c.observations) || !c.observations.length) err(id, 'no observations');
  if (!Array.isArray(c.truth) || !c.truth.length) err(id, 'empty truth');
  if (new Set(c.truth || []).size !== (c.truth || []).length) err(id, 'duplicate truth id');
  const pt = c.probe_truth || {};

  for (const o of c.observations || []) {
    for (const k of OBS_KEYS) if (!(k in o)) err(id, 'observation missing ' + k);
    for (const k of Object.keys(o)) if (!OBS_KEYS.includes(k)) err(id, 'observation has extra key ' + k);
    if (!KINDS.has(o.kind)) err(id, 'bad kind ' + o.kind);
    if (!SEVERITIES.has(o.severity)) err(id, 'bad severity ' + o.severity);
    if (typeof o.ok !== 'boolean') err(id, 'ok not boolean');
    if (typeof o.message !== 'string' || !o.message) err(id, 'observation without message');
    if (!VOCAB.test(o.component)) err(id, 'observation component not in vocabulary: ' + o.component);
    if (o.line != null && !Number.isInteger(o.line)) err(id, 'line not integer');
    if (o.col != null && !Number.isInteger(o.col)) err(id, 'col not integer');
    if (o.source === 'android:net') {
      if (o.kind !== 'probe') err(id, 'android:net observation must be kind probe');
      if (!ANDROID_NET_COMPONENTS.has(o.component)) err(id, 'android:net observation on unexpected component ' + o.component);
    } else if (o.kind === 'probe') err(id, 'kind probe is reserved for android:net here');
    // Consistency: what an analyser parsed must be visible in the raw text.
    if (!NOT_FROM_TRANSCRIPT.has(o.source)) {
      if (o.message && !c.transcript.includes(o.message)) err(id, 'observation message not in transcript: ' + o.message);
      if (o.file) {
        const base = path.basename(o.file);
        if (!c.transcript.includes(base) && !c.transcript.includes(o.file)) err(id, 'observation file not in transcript: ' + o.file);
      }
      if (o.line != null && !c.transcript.includes(String(o.line))) err(id, 'observation line not in transcript');
    }
    // Fairness: every observed component can be probed.
    if (!(o.component in pt)) err(id, 'observed component has no probe_truth entry: ' + o.component);
  }

  // probe_truth: vocabulary, booleans, coverage.
  for (const [k, v] of Object.entries(pt)) {
    if (!VOCAB.test(k)) err(id, 'probe_truth component not in vocabulary: ' + k);
    if (typeof v !== 'boolean') err(id, 'probe_truth value not boolean for ' + k);
  }
  for (const t of c.truth || []) {
    if (!VOCAB.test(t)) err(id, 'truth component not in vocabulary: ' + t);
    if (pt[t] !== false) err(id, 'truth component ' + t + ' must have probe_truth false');
  }
  for (const b of BASELINE) if (!(b in pt)) err(id, 'probe_truth misses baseline component ' + b);
  if (!Object.keys(pt).some((k) => k.startsWith('pkg.'))) err(id, 'probe_truth names no package');
  const langs = new Set(Object.keys(pt).concat(c.truth || []).filter((k) => k.startsWith('code.')).map((k) => k.split('.')[1]));
  for (const lang of langs) for (const k of CODE_KINDS) {
    if (!(('code.' + lang + '.' + k) in pt)) err(id, 'probe_truth misses code.' + lang + '.' + k);
  }
  for (const port of loopbackPorts(c.transcript || '')) {
    if (!(('net.port.' + port) in pt)) err(id, 'transcript mentions loopback port ' + port + ' but probe_truth has no net.port.' + port);
  }
  if (c.category === 'code' && !(c.truth || []).every((t) => t.startsWith('code.'))) err(id, 'code case with non-code truth');

  for (const o of oldDev) {
    if (o.id === c.id) err(id, 'same id as a diag-heldout dev case');
    if (o.transcript === c.transcript) err(id, 'same transcript as diag-heldout dev case ' + o.id);
  }

  const pv = c.provenance || {};
  if (pv.method === FORMAT_ONLY) {
    counts.format++;
    if (!pv.basis) err(id, 'format-only provenance needs a basis');
    if ((c.transcript || '').includes('/home/claude')) err(id, 'format-only transcript contains a sandbox path');
    continue;
  }
  if (pv.method !== 'captured') { err(id, 'unknown provenance method'); continue; }
  counts.captured++;
  for (const k of ['command', 'cwd', 'captured_abs_cwd', 'exit_code']) if (!(k in pv)) err(id, 'captured provenance missing ' + k);
  if (!rerun) continue;
  const cwd = path.join(REPO, pv.cwd);
  if (!fs.existsSync(cwd)) { err(id, 'fixture dir missing: ' + pv.cwd + ' (run build_cases.py)'); continue; }
  const tool = pv.command.replace(/^(env (-u \S+ )+)?/, '').replace(/^ulimit[^;]*;\s*/, '').split(/\s+/)[0];
  const have = spawnSync('bash', ['-c', 'command -v ' + JSON.stringify(tool)], { encoding: 'utf8' });
  if (have.status !== 0) { counts.skipped++; warn(id, 'tool not present, not re-run: ' + tool); continue; }
  const env = Object.assign({}, process.env, pv.env || {}, { MBDH_CMD: pv.command });
  const r = spawnSync('bash', ['-c', 'bash -c "$MBDH_CMD" 2>&1'], { cwd, env, encoding: 'utf8', timeout: 180000, stdio: ['ignore', 'pipe', 'inherit'] });
  counts.reran++;
  const out = (r.stdout || '').split(cwd).join(pv.captured_abs_cwd);
  const same = normalize(out, pv.normalize) === normalize(c.transcript, pv.normalize) && r.status === pv.exit_code;
  if (same) { counts.reproduced++; continue; }
  const detail = 'rerun differs (exit ' + r.status + ' vs ' + pv.exit_code + ')\n--- stored\n' + c.transcript + '--- rerun\n' + out;
  if (pv.env_dependent) { counts.envMismatch++; warn(id, detail + '\n(env-dependent: ' + pv.env_dependent + ')'); }
  else err(id, detail);
}

console.log('cases: ' + counts.total + ' (captured ' + counts.captured + ', format-only ' + counts.format + ')');
console.log('dev: ' + dev.length + '  heldout: ' + heldout.length);
console.log('categories: ' + Object.entries(byCategory).map(([k, v]) => k + '=' + v).join(' '));
console.log('tags: ' + Object.entries(byTag).sort().map(([k, v]) => k + '=' + v).join(' '));
if (rerun) console.log('re-run: ' + counts.reran + ', reproduced: ' + counts.reproduced + ', env-dependent mismatches: ' + counts.envMismatch + ', skipped (tool missing): ' + counts.skipped);
for (const w of warnings) console.log('WARN ' + w);
for (const e of errors) console.log('FAIL ' + e);
console.log(errors.length ? 'VALIDATION FAILED (' + errors.length + ')' : 'VALIDATION OK');
process.exit(errors.length ? 1 : 0);

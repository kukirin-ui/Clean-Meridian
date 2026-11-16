#!/usr/bin/env node
// Validates the held-out diagnosis benchmark data.
//   node tests/diag-heldout/validate.js [--no-rerun]
// Checks schema, component vocabulary, dev/heldout split, internal consistency
// (observation text appears in the transcript), and re-runs every captured
// provenance command to confirm it still reproduces the stored transcript.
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
  'engine\\.llama',
  'code\\.[a-z0-9+#]+\\.(syntax|type|import|memory|lint|security)',
  'app\\.[A-Za-z][A-Za-z0-9_]*(\\.[A-Za-z][A-Za-z0-9_]*)+\\.crash',
  'resource\\.(memory|storage|thermal|battery)',
  'proc\\.[A-Za-z0-9._+-]+',
  'log\\.[A-Za-z0-9._-]+',
].join('|') + ')$');
const KINDS = new Set(['diagnostic', 'crash', 'resource', 'process', 'log', 'probe']);
const OBS_KEYS = ['source', 'component', 'kind', 'ok', 'severity', 'file', 'line', 'col', 'code', 'message', 'evidence', 'ts'];
const CASE_KEYS = ['id', 'title', 'category', 'tags', 'transcript', 'provenance', 'observations', 'probe_truth', 'truth', 'notes'];

const rerun = !process.argv.includes('--no-rerun');
const errors = [];
const warnings = [];
const err = (id, m) => errors.push(id + ': ' + m);
const warn = (id, m) => warnings.push(id + ': ' + m);

function readJSON(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }

const manifest = readJSON(path.join(HERE, 'manifest.json'));
const caseFiles = fs.readdirSync(path.join(HERE, 'cases')).filter((f) => f.endsWith('.json')).sort();
const listed = [...manifest.dev, ...manifest.heldout];
if (new Set(listed).size !== listed.length) err('manifest', 'a case is listed twice');
for (const f of caseFiles) if (!listed.includes(f)) err('manifest', f + ' not in dev or heldout');
for (const f of listed) if (!caseFiles.includes(f)) err('manifest', f + ' listed but missing in cases/');
for (const [split, list] of [['dev', manifest.dev], ['heldout', manifest.heldout]]) {
  const dir = path.join(HERE, split);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  if (JSON.stringify(files) !== JSON.stringify([...list].sort())) err('manifest', split + '/ contents do not match manifest');
  for (const f of list) {
    const p = path.join(dir, f);
    if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') !== fs.readFileSync(path.join(HERE, 'cases', f), 'utf8')) {
      err(f, split + '/ copy differs from cases/');
    }
  }
}

function normalize(text, rules) {
  let t = text;
  for (const [re, rep] of rules || []) t = t.replace(new RegExp(re, 'gm'), rep);
  return t;
}

const counts = { total: 0, captured: 0, format: 0, reran: 0, reproduced: 0, envMismatch: 0, skipped: 0 };
for (const f of caseFiles) {
  const c = readJSON(path.join(HERE, 'cases', f));
  const id = c.id || f;
  counts.total++;
  for (const k of CASE_KEYS) if (!(k in c)) err(id, 'missing field ' + k);
  if (c.id + '.json' !== f) err(id, 'file name does not match id');
  if (typeof c.transcript !== 'string' || !c.transcript.trim()) err(id, 'empty transcript');
  if (!['code', 'system'].includes(c.category)) err(id, 'bad category');
  if (!Array.isArray(c.observations) || !c.observations.length) err(id, 'no observations');
  if (!Array.isArray(c.truth) || !c.truth.length) err(id, 'empty truth');
  for (const o of c.observations || []) {
    for (const k of OBS_KEYS) if (!(k in o)) err(id, 'observation missing ' + k);
    for (const k of Object.keys(o)) if (!OBS_KEYS.includes(k)) err(id, 'observation has extra key ' + k);
    if (!KINDS.has(o.kind)) err(id, 'bad kind ' + o.kind);
    if (typeof o.ok !== 'boolean') err(id, 'ok not boolean');
    if (!VOCAB.test(o.component)) err(id, 'observation component not in vocabulary: ' + o.component);
    if (o.line != null && !Number.isInteger(o.line)) err(id, 'line not integer');
    if (o.col != null && !Number.isInteger(o.col)) err(id, 'col not integer');
    // Consistency: what the analyser reports must be visible in the raw text.
    if (o.source !== 'monitor') {
      if (o.message && !c.transcript.includes(o.message)) err(id, 'observation message not in transcript: ' + o.message);
      if (o.file && o.line != null) {
        const base = path.basename(o.file);
        if (!c.transcript.includes(base) && !c.transcript.includes(o.file)) err(id, 'observation file not in transcript: ' + o.file);
        if (!c.transcript.includes(String(o.line))) err(id, 'observation line not in transcript');
      }
    }
  }
  for (const t of c.truth || []) {
    if (!VOCAB.test(t)) err(id, 'truth component not in vocabulary: ' + t);
    if (!c.probe_truth || c.probe_truth[t] !== false) err(id, 'truth component ' + t + ' must have probe_truth false');
  }
  for (const [k, v] of Object.entries(c.probe_truth || {})) {
    if (!VOCAB.test(k)) err(id, 'probe_truth component not in vocabulary: ' + k);
    if (typeof v !== 'boolean') err(id, 'probe_truth value not boolean for ' + k);
  }
  const pv = c.provenance || {};
  if (pv.method === FORMAT_ONLY) {
    counts.format++;
    if (!pv.basis) err(id, 'format-only provenance needs a basis');
    continue;
  }
  if (pv.method !== 'captured') { err(id, 'unknown provenance method'); continue; }
  counts.captured++;
  for (const k of ['command', 'cwd', 'captured_abs_cwd', 'exit_code']) if (!(k in pv)) err(id, 'captured provenance missing ' + k);
  if (!rerun) continue;
  const cwd = path.join(REPO, pv.cwd);
  if (!fs.existsSync(cwd)) { err(id, 'fixture dir missing: ' + pv.cwd); continue; }
  const tool = pv.command.replace(/^(env (-u \S+ )+)?/, '').replace(/^ulimit[^;]*;\s*/, '').split(/\s+/)[0];
  const have = spawnSync('bash', ['-c', 'command -v ' + JSON.stringify(tool)], { encoding: 'utf8' });
  if (have.status !== 0) { counts.skipped++; warn(id, 'tool not present, not re-run: ' + tool); continue; }
  // Merge stdout+stderr into one pipe, as the builder did.
  const env = Object.assign({}, process.env, pv.env || {}, { MBDH_CMD: pv.command });
  const r = spawnSync('bash', ['-c', 'bash -c "$MBDH_CMD" 2>&1'], { cwd, env, encoding: 'utf8', timeout: 120000, stdio: ['ignore', 'pipe', 'inherit'] });
  counts.reran++;
  const out = (r.stdout || '').split(cwd).join(pv.captured_abs_cwd);
  const same = normalize(out, pv.normalize) === normalize(c.transcript, pv.normalize) && r.status === pv.exit_code;
  if (same) { counts.reproduced++; continue; }
  const detail = 'rerun differs (exit ' + r.status + ' vs ' + pv.exit_code + ')\n--- stored\n' + c.transcript + '--- rerun\n' + out;
  if (pv.env_dependent) { counts.envMismatch++; warn(id, detail + '\n(env-dependent: ' + pv.env_dependent + ')'); }
  else err(id, detail);
}

console.log('cases: ' + counts.total + ' (captured ' + counts.captured + ', format-only ' + counts.format + ')');
console.log('dev: ' + manifest.dev.length + '  heldout: ' + manifest.heldout.length);
if (rerun) console.log('re-run: ' + counts.reran + ', reproduced: ' + counts.reproduced + ', env-dependent mismatches: ' + counts.envMismatch + ', skipped (tool missing): ' + counts.skipped);
for (const w of warnings) console.log('WARN ' + w);
for (const e of errors) console.log('FAIL ' + e);
console.log(errors.length ? 'VALIDATION FAILED (' + errors.length + ')' : 'VALIDATION OK');
process.exit(errors.length ? 1 : 0);

#!/usr/bin/env node
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const targets = [
  ['chat', 'out/assets/www'],
  ['gaming', 'out/assets/www_gaming'],
  ['parallel', 'out/assets/www_parallel'],
  ['nullcloud', 'out/assets/www_nullcloud'],
  ['core', 'out/assets/hub']
];
for (const [app, dir] of targets) {
  const html = fs.readFileSync(path.join(root, dir, 'index.html'), 'utf8');
  const runtime = path.join(root, dir, 'meridian-schema-runtime.js');
  assert.ok(fs.existsSync(runtime), `${app}: runtime asset present`);
  assert.ok(html.includes('src="meridian-schema-runtime.js"'), `${app}: runtime loaded in HTML`);
  const bytes = fs.readFileSync(runtime);
  const digest = require('crypto').createHash('sha256').update(bytes).digest('hex');
  const lock = JSON.parse(fs.readFileSync(path.join(root, `apps/${app}/web/shared.lock.json`), 'utf8'));
  assert.ok(lock['meridian-schema-runtime.js'], `${app}: lock contains runtime pin`);
  if (global.__schemaRuntimeDigest) assert.strictEqual(global.__schemaRuntimeDigest, digest, `${app}: identical runtime bytes`);
  else global.__schemaRuntimeDigest = digest;
}
console.log('schema-runtime-apps PASS: runtime asset and lock verified in all 5 apps');

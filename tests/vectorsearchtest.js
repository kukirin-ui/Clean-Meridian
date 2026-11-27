/* Hybrid vector retrieval regression checks for the optional embedding hook. */
global.window = global; global.localStorage = { getItem: () => null, setItem: () => {} };
/* 3.0.00: the pack is in Core only (knowledge-pack.json, the mirror's "pack" section); a test gives it to the engine as Core would */
global.MERIDIAN_KNOWLEDGE_DATA = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../shared/web/knowledge-pack.json'), 'utf8'));
require('../shared/web/meridian-knowledge.js');
const K = global.MeridianKnowledge;
let fails = 0;
const ok = (c, name, detail) => { console.log((c ? 'ok   ' : 'FAIL ') + name + (detail ? '  | ' + detail : '')); if (!c) fails++; };
const replay = [
  ['How do I fix adb: more than one device/emulator?', 't20-adb-more-than-one-device'],
  ['my 35B MoE model runs out of memory in llama.cpp', 'r1-big-moe-model-on-a-small-gpu-llama-cpp'],
  ['how do I read a resistor colour code', 'n42-what-a-resistor-does-and-how-to-read-its-colour-code'],
  ['what is port forwarding', 'n57-what-port-forwarding-is-and-when-to-use-it'],
  ['magisk bootloop after flashing patched boot', 'd04-magisk-patch-exact-matching-boot-init-boot'],
  ['zašto mi se mobitel grije', 'r9-phone-overheating-finding-the-real-cause'],
  ['how to change power plan windows 11', 'n55-how-to-change-power-plan'],
  ['what is externalism in epistemology', 'g1-2-externalism-in-epistemology'],
  ['tailscale ssh drops when switching wifi', 'r34-mosh-tmux-over-tailscale'],
  ['Core says helper is not running', 'm01-core-helper-not-running'],
  ['how do I test an API with curl and json', 'n511-how-to-test-http-apis-with-curl'],
  ['what can termux do with wifi', 'n56-what-can-termux-do-with-wifi-on-android'],
  ['write a python function that reverses a string', ''],
  ['what is the capital of France', '']
];
(async () => {
  const opt = { k: 1, methods: false, brief: false, chars: 1800 };
  for (const [q] of replay) {
    const expected = K.forModel(q, 0.8, opt);
    K.setVectors(null);
    const absent = await K.forModelAsync(q, 0.8, opt);
    ok(JSON.stringify(absent) === JSON.stringify(expected), 'no vectors preserves keyword output exactly: ' + q);
  }

  const target = 't20-adb-more-than-one-device', other = 't16-phantom-process-killer';
  const dim = 2, ids = [target, other], vec = new Int8Array([100, 0, 0, 100]), scale = new Float32Array([0.01, 0.01]);
  const embed = async () => new Float32Array([1, 0]);
  ok(K.setVectors({ dim, ids, vec, scale, embed }), 'accepts a structurally valid vector index');
  const v = await K.vectorSearch('unrelated wording', 10);
  ok(v.length && v[0].card.id === target && v[0].cosine >= 0.55, 'vector search retrieves semantic hit', v[0] && v[0].card.id);
  const fused = await K.forModelAsync(replay[0][0], 0.8, opt);
  ok(fused.used[0] === target, 'hybrid RRF prioritizes matching vector card', fused.used.join(','));

  const lowEmbed = async () => new Float32Array([0.1, 0.995]);
  K.setVectors({ dim, ids: [target], vec: new Int8Array([100, 0]), scale: new Float32Array([0.01]), embed: lowEmbed });
  const low = await K.vectorSearch('low similarity', 10);
  ok(!low.length, 'vector-only result below cosine floor is rejected');

  const packed = K.encodeVectors('Qwen3-Embedding-0.6B-Q8_0.gguf', dim, ids, vec, scale, 'test-pack');
  const unpacked = K.decodeVectors(packed);
  ok(unpacked.ids.join(',') === ids.join(',') && unpacked.vec[0] === 100 && Math.abs(unpacked.scale[0] - 0.01) < 1e-5, 'int8 store round-trips');
  let bad = false; try { K.decodeVectors(packed.replace(/\n([^\t]+)\t([0-9.e+-]+)\t/, function (_m, id, scale) { return '\n' + id + '\t-' + scale + '\t'; })); } catch (_) { bad = true; }
  ok(bad, 'rejects negative per-vector scale');
  bad = false; try { K.decodeVectors(packed.replace('t20-adb-more-than-one-device', 't20-adb-more-than-one-device\t0.01\t!')); } catch (_) { bad = true; }
  ok(bad, 'rejects malformed base64');
  ok(!K.setVectors({ dim, ids: [target, target], vec, scale, embed }), 'rejects duplicate IDs');
  ok(!K.setVectors({ dim, ids: [target], vec: new Int8Array([1, 2]), scale: new Float32Array([0]), embed }), 'rejects zero scale');
  ok(!K.setVectors({ dim: 2.5, ids: [target], vec: new Int8Array([1, 2]), scale: new Float32Array([0.1]), embed }), 'rejects non-integer dimensions');

  let signalSeen = false;
  K.setVectors({ dim, ids: [target], vec: new Int8Array([100, 0]), scale: new Float32Array([0.01]), embed: (_q, opts) => new Promise(() => { if (opts && opts.signal) opts.signal.addEventListener('abort', () => { signalSeen = true; }); }) });
  const started = Date.now();
  const timed = await K.forModelAsync(replay[0][0], 0.8, opt);
  ok(timed.used[0] === K.forModel(replay[0][0], 0.8, opt).used[0] && Date.now() - started >= 1400 && Date.now() - started < 2600, 'timeout falls back to keyword search', timed.used.join(','));
  ok(signalSeen, 'timeout abort signal is sent to embed callback');
  K.setVectors(null);
  console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

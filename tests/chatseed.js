/* Start Chat with settings, models and chats already in place, without a reload.
   Use: await page.addInitScript(chatSeed, { x: { choice: "local", mesh: { models: [...] } }, chats: [...] })
   after tests/bridges.js. It writes localStorage before the page's own scripts run, on the first load of the page only
   (a reload keeps what the page saved). Every Chat migration is marked done, so none of them changes the seed. */
function chatSeed(seed) {
  try {
    if (sessionStorage.getItem("mf-seeded")) return;
    sessionStorage.setItem("mf-seeded", "1");
    var done = { v19: true, v20: true, v21: true, v232: true, v236: true, v244: true, v245s: true, v245m: true, v250d: true };
    var x = seed && seed.x || {};
    var mesh = Object.assign({ on: false, lock: "", loaded: "", dir: "/data/data/com.termux/files/home/models", models: [], tune: {} }, x.mesh || {});
    var X = Object.assign({ choice: "", web: "auto", engine: "ddg", icm: false, skills: {} }, done, x, { mesh: mesh });
    localStorage.setItem("mchat-v17", JSON.stringify(X));
    if (seed && seed.chats) localStorage.setItem("m-chat-threads", JSON.stringify(seed.chats));
    if (seed && seed.cfg) localStorage.setItem("m-chat-cfg", JSON.stringify(seed.cfg));
  } catch (e) { }
}
/* a mesh model as Chat stores it; file names are test data, not app defaults */
function model(id, name, params, extra) {
  return Object.assign({ id: id, name: name, file: "/data/data/com.termux/files/home/models/" + name.replace(/\s+/g, "-") + "-Q4_K_M.gguf", mmproj: "", on: true, params: params, paramsManual: true, paramSrc: "set by you", tune: {} }, extra || {});
}
module.exports = { chatSeed: chatSeed, model: model };

const fs = require("fs");
const chat = fs.readFileSync("apps/chat/web/chat.js", "utf8");
const nullcloud = fs.readFileSync("apps/nullcloud/web/index.html", "utf8");
const core = fs.readFileSync("apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java", "utf8");
const runtime = fs.readFileSync("apps/core/android/core/src/main/java/app/meridian/core/bridge/CoreRuntime.kt", "utf8");
const gate = fs.readFileSync("apps/core/android/core/src/main/java/com/meridian/core/work/ModelGate.java", "utf8");
const assert = (v, m) => { if (!v) throw new Error(m); };
/* 3.0.30 the owner's decisions: helper and judge take any model size; 8083 is NullCloud's own model, last in NullCloud's order */
assert(/8080 primary Seat/.test(chat) && /8081 helper/.test(chat) && /8082 judge/.test(chat), "Chat port-role contract");
assert(!/maxB/.test(chat) && /any size/.test(chat), "helper and judge take a model of any size");
assert(/8083 NullCloud's own model/.test(chat), "8083 is documented in Chat source as NullCloud's own model");
assert(/127\.0\.0\.1:8083\/v1/.test(nullcloud) && /startScript\(m\.path, "", 8083,/.test(nullcloud) && !/127\.0\.0\.1:8087/.test(nullcloud), "NullCloud's own server is on 8083 (an old one on 8087 is only stopped)");
assert(/CoreRuntime\.peerInferenceEnabled\(\)/.test(core), "peer inference gated by opt-in");
assert(/premium-inference.*false/.test(runtime) && /setPeerInferenceEnabled/.test(runtime), "remote inference preference defaults off and is explicit");
assert(/ModelRoles\.SERVERS/.test(gate) && /public static Route resolve/.test(gate) && /8083 NullCloud's own/.test(gate), "Core ModelGate names roles from the one table and routes jobs");
assert(/Model-independent path/.test(chat) && /Knowledge · model-free/.test(chat), "no-model/no-seat path answers from cards rather than blocking for a model selection");
console.log("model-port-contract PASS: 8 assertions");

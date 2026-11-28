/* Meridian's voice and ears in every app (3.0.00).
   One voice for the family: each app asks Core (MeridianWork, kind termux) to run `meridian-voice` in Termux, where one
   resident process holds Kokoro (tools/voice). Listening: the microphone through Termux:API, words through whisper.cpp.
   Nothing leaves the phone and no port is used. Set up once in Termux: sh tools/voice/setup.sh
   The one setting, "speak answers", is kept in Core (voice/prefs), so it is the same in all five apps.
     MeridianVoice.ready()          true when she can speak: in Core (its voice model), or through Core's work service (Termux)
     MeridianVoice.say(text)        speak (always, when asked directly); stop()
     MeridianVoice.listen(cb)       first call starts the microphone, the next stops it: cb(text, err)
     MeridianVoice.speaks() / setSpeaks(on)   speak answers by themselves (Chat's answers, the morning brief) */
(function () {
  "use strict";
  var W = window, APP = (function () { try { return W.MeridianWork && MeridianWork.app ? String(MeridianWork.app()) : ""; } catch (e) { return ""; } })();
  var listening = false, n = 0;

  function termux() { try { return !!(W.MeridianWork && String(MeridianWork.available()) !== "0"); } catch (e) { return false; } }
  function shq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  /* plain words to say: no markdown, no code, no links */
  function plain(t) {
    return String(t || "").replace(/```[\s\S]*?```/g, " (code) ").replace(/`([^`]*)`/g, "$1").replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "a link").replace(/^#+\s*/gm, "").replace(/[*_>|~]/g, "")
      .replace(/^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim().slice(0, 1500);
  }
  /* a job in Termux through Core; its printed output comes back in Core's tlm.work.<app> port */
  function run(script, cb) {
    if (!termux()) { if (cb) cb("", "Meridian Core is needed for the voice."); return; }
    var id = "voice-" + Date.now().toString(36) + "-" + (++n);
    try { if (String(MeridianWork.start("termux", id, JSON.stringify({ script: script }))) !== "ok") { if (cb) cb("", "Core did not take it."); return; } } catch (e) { if (cb) cb("", String(e)); return; }
    if (!cb) return;
    var t0 = Date.now();
    (function wait() {
      var e = null;
      try { var v = W.MeridianData && MeridianData.get("port.tlm.work." + APP, id); var o = v ? JSON.parse(v) : null; e = o && (o.data || o); } catch (x) { }
      if (e && e.state && e.state !== "running") return cb(String(e.text || "").trim(), e.state === "done" && !e.code ? "" : (e.err || e.text || e.state));
      if (Date.now() - t0 > 90000) return cb("", "No answer from Termux.");
      setTimeout(wait, 300);
    })();
  }

  function prefs() { try { return JSON.parse((W.MeridianData && MeridianData.get("voice", "prefs")) || "{}") || {}; } catch (e) { return {}; } }
  function speaks() { return !!prefs().speak; }
  function setSpeaks(on) { try { var p = prefs(); p.speak = !!on; MeridianData.put("voice", "prefs", JSON.stringify(p)); } catch (e) { } }

  /* 3.0.00 Auralis C: Aurora's voice in Core itself (Kokoro through sherpa-onnx), once its model is on the phone. Then she
     speaks without Termux; otherwise her Termux engine speaks, as before. The same voice and words either way. */
  function core(op, args) {
    var j = JSON.stringify(args || {}), r = "";
    try { if (W.HubNative && HubNative.auralis) r = HubNative.auralis(op, j); else if (W.MeridianData && MeridianData.auralis) r = MeridianData.auralis(op, j); } catch (e) { r = ""; }
    try { return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  var cv = { at: 0, on: false };
  function coreVoice() {
    if (Date.now() - cv.at < 8000) return cv.on;
    var s = core("state"); cv = { at: Date.now(), on: !!(s && s.models && s.models.voice && s.models.voice.ready) }; return cv.on;
  }
  function ready() { return coreVoice() || termux(); }
  function say(text) { var t = plain(text); if (!t) return; if (coreVoice()) { var r = core("say", { text: t }); if (r && r.ok) return; } if (termux()) run("meridian-voice say " + shq(t)); }
  function stop() { if (coreVoice()) core("hush"); if (termux()) run("meridian-voice stop"); }
  function listen(cb) {
    if (!listening) {
      listening = true;
      run("meridian-voice listen start", function (out, err) { if (err) { listening = false; cb("", err); } });
      return "listening";
    }
    listening = false;
    run("meridian-voice listen stop", function (out, err) { cb(err ? "" : out, err); });
    return "thinking";
  }

  W.MeridianVoice = { ready: ready, say: say, stop: stop, termux: termux, inCore: coreVoice, listen: listen, _run: run, listening: function () { return listening; }, speaks: speaks, setSpeaks: setSpeaks, plain: plain };
})();

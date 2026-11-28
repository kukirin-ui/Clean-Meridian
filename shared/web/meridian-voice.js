/* Meridian's voice and ears in every app (3.0.00).
   One voice, one engine: Aurora lives in Meridian Core (Auralis: Kokoro, speech recognition and the wake word through
   sherpa-onnx, on the phone). Every app asks Core; nothing runs in Termux, nothing leaves the phone, no port is used.
   The one setting, "speak answers", is kept in Core (voice/prefs), so it is the same in all five apps.
     MeridianVoice.ready()          true when she can speak (her voice is on the phone, in Core)
     MeridianVoice.say(text)        speak (always, when asked directly); stop()
     MeridianVoice.listen(cb)       first call: she listens (as while holding to talk); the next: what you said, cb(text, err)
     MeridianVoice.speaks() / setSpeaks(on)   speak answers by themselves (Chat's answers, the morning brief) */
(function () {
  "use strict";
  var W = window, listening = false, waiting = false;

  /* plain words to say: no markdown, no code, no links */
  function plain(t) {
    return String(t || "").replace(/```[\s\S]*?```/g, " (code) ").replace(/`([^`]*)`/g, "$1").replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "a link").replace(/^#+\s*/gm, "").replace(/[*_>|~]/g, "")
      .replace(/^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim().slice(0, 1500);
  }
  /* Core's Auralis: on Core's own page HubNative, in the apps MeridianData (the family's provider) */
  function core(op, args) {
    var j = JSON.stringify(args || {}), r = "";
    try { if (W.HubNative && HubNative.auralis) r = HubNative.auralis(op, j); else if (W.MeridianData && MeridianData.auralis) r = MeridianData.auralis(op, j); } catch (e) { r = ""; }
    try { return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  var cv = { at: 0, s: null };
  function state() { if (Date.now() - cv.at > 5000) cv = { at: Date.now(), s: core("state") }; return cv.s || {}; }
  function ready() { var s = state(); return !!(s.models && s.models.voice && s.models.voice.ready); }
  function say(text) { var t = plain(text); if (t) core("say", { text: t }); }
  function stop() { core("hush"); }
  function heard() { try { return JSON.parse((W.MeridianData && MeridianData.get("auralis", "heard")) || "null"); } catch (e) { return null; } }

  /* the Command deck's microphone: hold-to-talk by two taps. While it waits, the Deck leaves the sentence to this call. */
  var since = 0;
  function listen(cb) {
    if (!listening) {
      var s = state();
      listening = true; since = Date.now();
      if (!s.on) {
        cv.at = 0;
        if (W.HubNative && HubNative.auralis) { var r = core("start"); if (!r || !r.ok) { listening = false; cb("", r && r.why === "permission" ? "allow the microphone, then tap again" : (r && r.why) || "the microphone did not start"); return "idle"; } }
        else if (W.MeridianData && MeridianData.auralisListen) MeridianData.auralisListen();   /* Core starts listening for this app (a moment's invisible screen) */
        else { listening = false; cb("", "Meridian Core is needed to listen"); return "idle"; }
      }
      /* hold to talk once Core's ears are on (they need a moment when they were just started) */
      (function down(n) { var p = core("ptt", { down: true }); if ((!p || !p.ok) && n < 12 && listening) setTimeout(function () { down(n + 1); }, 250); })(0);
      return "listening";
    }
    listening = false; waiting = true; core("ptt", { down: false });
    var t0 = Date.now();
    (function wait() {
      var h = heard();
      if (h && h.final && h.at >= since) { waiting = false; return cb(h.addressed ? h.text : "", null); }
      if (Date.now() - t0 > 15000) { waiting = false; return cb("", "nothing heard"); }
      setTimeout(wait, 250);
    })();
    return "thinking";
  }

  function prefs() { try { return JSON.parse((W.MeridianData && MeridianData.get("voice", "prefs")) || "{}") || {}; } catch (e) { return {}; } }
  function speaks() { return !!prefs().speak; }
  function setSpeaks(on) { try { var p = prefs(); p.speak = !!on; MeridianData.put("voice", "prefs", JSON.stringify(p)); } catch (e) { } }

  W.MeridianVoice = { ready: ready, say: say, stop: stop, listen: listen, listening: function () { return listening; }, busy: function () { return listening || waiting; }, speaks: speaks, setSpeaks: setSpeaks, plain: plain };
})();

/* MERIDIAN_TELEMETRY  core-telemetry.js: the phone's live readings from Meridian Core (port tlm.phone, docs/ports.json).
   Core is the one reader for the suite: an app that shows readings asks Core (WorkService kind "phone", a 30 s lease renewed
   every 10 s while the page is visible) and reads what Core publishes. No app reads the sensors itself while this works.
     MeridianTelemetry.want(true|false)   ask Core to read (true while a page with readings is open)
     MeridianTelemetry.latest()           { at, zones:[{n,t,type}], cpu, gpu, battery, memTotal, memAvail } or null
     MeridianTelemetry.fresh()            latest() when it is under 10 s old, else null (old Core, helper off)
     MeridianTelemetry.on(fn)             fn(data) on every new reading */
(function () {
  "use strict";
  if (window.MeridianTelemetry) return;
  var W = window, wanted = false, timer = 0, subs = [], last = null, hooked = false;
  function ask(on) { try { if (W.MeridianWork && String(MeridianWork.available()) === "1") MeridianWork.start("phone", "tlm", JSON.stringify({ on: on })); } catch (e) { } }
  function hook() {
    if (hooked || !W.MeridianBus) return; hooked = true;
    MeridianBus.subscribe("tlm.phone", function (d) { last = d; subs.slice().forEach(function (f) { try { f(d); } catch (e) { } }); });
  }
  function latest() { if (!last && W.MeridianBus) { var e = MeridianBus.read("tlm.phone"); if (e) last = e.data; } return last; }
  W.MeridianTelemetry = {
    want: function (on) {
      on = !!on; hook();
      if (on === wanted) return; wanted = on; clearInterval(timer);
      ask(on);
      if (on) timer = setInterval(function () { if (!document.hidden) ask(true); }, 10000);
    },
    latest: latest,
    fresh: function () { var d = latest(); return d && d.at && Date.now() - d.at < 10000 ? d : null; },
    on: function (fn) { hook(); subs.push(fn); }
  };
  document.addEventListener("visibilitychange", function () { if (wanted && !document.hidden) ask(true); });
})();

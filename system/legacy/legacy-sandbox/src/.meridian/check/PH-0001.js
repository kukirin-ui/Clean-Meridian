<style>
/* Overlay za živu sliku (kao na videu) + 5 galerija */
.m-hub {
  position: fixed; inset: 0; z-index: 30;
  background: rgba(5, 3, 12, .94);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  display: none; flex-direction: column; overflow-y: auto;
  color: var(--ink);
}
.m-hub.open { display: flex; }
.m-hub-top {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  padding: 12px 16px; background: rgba(5, 3, 12, .88); border-bottom: 1px solid var(--line);
}
.m-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.m-tabs button {
  height: 34px; padding: 0 13px; border-radius: 999px;
  border: 1px solid var(--line); background: rgba(255, 255, 255, .04);
  font: 700 12px/1 var(--display); letter-spacing: .16em; text-transform: uppercase; cursor: pointer;
}
.m-tabs button.active {
  border-color: var(--cyan); background: rgba(72, 216, 255, .16); color: #fff;
}
.m-close {
  height: 34px; padding: 0 14px; border-radius: 999px;
  border: 1px solid var(--line); background: rgba(255,255,255,.06);
  font: 700 12px/1 var(--display); letter-spacing: .16em; text-transform: uppercase; cursor: pointer;
}

/* Interaktivna živa slika (Core portal u sredini + 4 aplikacije oko njega) */
.m-live-stage {
  position: relative; width: 100%; min-height: 62vh;
  display: grid; place-items: center; overflow: hidden;
  border-bottom: 1px solid var(--line);
}
.m-live-nodes {
  position: relative; z-index: 2; width: min(440px, 92vw); height: min(440px, 92vw);
  display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
}
.m-node {
  display: flex; align-items: center; justify-content: center;
  font: 700 15px/1 var(--display); letter-spacing: .26em; text-transform: uppercase;
  color: rgba(238, 243, 255, .92); text-shadow: 0 0 14px #000;
  background: transparent; border: 0; cursor: pointer;
}
.m-node-core {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 124px; height: 124px; border-radius: 50%;
  border: 1px solid rgba(242, 184, 90, .55);
  background: radial-gradient(circle, rgba(255, 235, 190, .28), rgba(5, 3, 12, .25));
  color: #fff; font: 700 18px/1 var(--display); letter-spacing: .3em;
  text-shadow: 0 0 18px #f2b85a; cursor: pointer;
}

/* Galerija unutar odabrane stranice */
.m-gal-wrap {
  width: min(1040px, 94vw); margin: 24px auto 64px; display: grid; gap: 22px;
}
.m-card {
  display: grid; grid-template-columns: 1.05fr .95fr; gap: 22px; align-items: start;
  padding: 22px; border-radius: 16px;
  background: rgba(10, 8, 26, .78); border: 1px solid var(--line);
  border-top: 2px solid var(--cyan);
}
@media (max-width: 760px) { .m-card { grid-template-columns: 1fr; } }
.m-card .kicker { font: 700 11px/1 var(--display); letter-spacing: .24em; text-transform: uppercase; color: var(--cyan); margin-bottom: 6px; }
.m-card h3 { font-size: 26px; margin-bottom: 6px; }
.m-card .sub { color: var(--mute); font-size: 14px; margin-bottom: 18px; }
.m-card .step-tag { font: 700 11px/1 var(--display); letter-spacing: .2em; text-transform: uppercase; color: #48d8ff; margin-bottom: 6px; }
.m-card h4 { font: 700 18px/1.2 var(--display); margin: 0 0 10px; }
.m-card p, .m-card li { color: #c7d1ec; font-size: 14px; line-height: 1.55; margin-bottom: 10px; }
.m-card ol { padding-left: 18px; margin: 0 0 12px; }

/* Spušteni raspored slika (1 iznad 2, kako je nacrtano crtom na skici) */
.m-shots-stack {
  display: flex; flex-direction: column; gap: 16px; align-items: center;
}
.m-shot-item {
  width: 100%; max-width: 260px; display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.m-shot-item img {
  width: 100%; border-radius: 18px; border: 1px solid rgba(160, 190, 255, .28);
  box-shadow: 0 12px 32px rgba(0, 0, 0, .65); display: block;
}
.m-shot-cap {
  font: 700 11px/1 var(--display); letter-spacing: .22em; text-transform: uppercase; color: var(--cyan);
}
.m-badge {
  display: inline-block; margin-top: 6px; padding: 5px 12px; border-radius: 999px;
  border: 1px solid rgba(72, 216, 255, .45); font: 700 11px/1 var(--display);
  letter-spacing: .18em; color: var(--cyan); text-transform: uppercase;
}
</style>

<div class="m-hub" id="m-hub" role="dialog" aria-modal="true" aria-label="Meridian Worlds & Galleries">
  <div class="m-hub-top">
    <div class="m-tabs" id="m-tabs">
      <button type="button" data-gal="live" class="active">Live Core</button>
      <button type="button" data-gal="core">01 · Core</button>
      <button type="button" data-gal="chat">02 · Chat</button>
      <button type="button" data-gal="gaming">03 · Gaming</button>
      <button type="button" data-gal="parallel">04 · Parallel</button>
      <button type="button" data-gal="nullcloud">05 · NullCloud</button>
    </div>
    <button type="button" class="m-close" id="m-hub-close">✕ Close</button>
  </div>

  <!-- Živa slika s 5 interaktivnih polja (kao na videu 2) -->
  <section class="m-live-stage" id="m-live-stage">
    <div class="m-live-nodes">
      <button type="button" class="m-node" data-jump="parallel">PARALLEL</button>
      <button type="button" class="m-node" data-jump="gaming">GAMING</button>
      <button type="button" class="m-node" data-jump="nullcloud">NULLCLOUD</button>
      <button type="button" class="m-node" data-jump="chat">CHAT</button>
      <button type="button" class="m-node-core" data-jump="core">CORE</button>
    </div>
  </section>

  <!-- Kontejner za 5 galerija -->
  <div class="m-gal-wrap" id="m-gal-content"></div>
</div>

<script>
(function () {
  var hub = document.getElementById("m-hub");
  var openBtn = document.getElementById("open-live-hub");
  var closeBtn = document.getElementById("m-hub-close");
  var galBox = document.getElementById("m-gal-content");
  var liveStage = document.getElementById("m-live-stage");
  var tabs = document.querySelectorAll("#m-tabs button");

  /* Podaci za 5 galerija; Core je složen točno po skici (slike 1 i 2 spuštene jedna ispod druge, donji zašarani dio izbačen) */
  var GALLERIES = {
    core: [
      {
        kicker: "CORE / HOW-TO 01",
        title: "Start pairing from Core",
        sub: "The Pair again flow opens an in-app instruction sheet instead of leaving the user to guess.",
        step: "03 / IN-APP INSTRUCTIONS",
        h4: "Guided pairing",
        body: "<ol><li>Tap Start. Meridian displays a pairing notification and opens Android Wireless debugging.</li><li>Tap “Pair device with pairing code”. Keep the code window open.</li><li>Pull down the notification shade, choose Enter code on the Meridian notification, and type the six digits.</li></ol><p>The screen explicitly says Settings stays in front so the pairing-code window does not close.</p>",
        shots: [
          { src: "assets/core-01.jpg", cap: "IN-APP PAIR SHEET" }
        ]
      },
      {
        kicker: "CORE / HOW-TO 02",
        title: "Android Wireless debugging",
        sub: "The screenshots show the exact Android settings screens used by the guided flow.",
        step: "04 / ANDROID SETTINGS",
        h4: "The user is guided to the right place",
        body: "<p>The Meridian notification appears while Android Settings is open. Wireless debugging is then enabled.</p><p>The next screen shows the pairing options. In this capture, Android reports that the IP address and port are unavailable because Wi-Fi is disconnected.</p><p>We preserve the status bar and system messages as evidence of the real device state—not as decorative mockups.</p>",
        /* Slika 1 gore, slika 2 spuštena odmah ispod nje */
        shots: [
          { src: "assets/core-02-1.jpg", cap: "1 · DEVELOPER SETTINGS" },
          { src: "assets/core-02-2.jpg", cap: "2 · WIRELESS DEBUGGING" }
        ]
      },
      {
        kicker: "CORE / HOW-TO 03",
        title: "Pair using the notification",
        sub: "The notification bridges the Android pairing dialog and Meridian's automated connection flow.",
        step: "05 / NOTIFICATION FEEDBACK",
        h4: "Code entry → paired",
        body: "<p><b>PAIRING CODE:</b> Meridian's notification tells the user to tap Enter code and type the six-digit value.</p><p><b>SUCCESS:</b> a second notification confirms “Meridian paired” and says the helper is connecting. Settings can now close.</p><p>This is a useful BEFORE / AFTER pair: the first image shows the code-entry stage; the second confirms success.</p>",
        /* Slika 1 gore, slika 2 spuštena odmah ispod nje */
        shots: [
          { src: "assets/core-03-1.jpg", cap: "1 · ENTER CODE" },
          { src: "assets/core-03-2.jpg", cap: "2 · PAIRED ✓" }
        ]
      },
      {
        kicker: "CORE / RESULT",
        title: "Back in Core: Connected",
        sub: "After pairing, the helper returns to the connected state and the Core dashboard is available.",
        step: "06 / AFTER",
        h4: "Connection restored",
        body: "<p>The helper card again reads Connected and offers Disconnect and Wireless debugging.</p><p>The screenshots retain the phone's top status area, so Wi-Fi / mobile connectivity indicators and the visible system state remain part of the documentation.</p><span class='m-badge'>PAIRING FLOW COMPLETE</span>",
        shots: [
          { src: "assets/core-04.jpg", cap: "CONNECTED DASHBOARD" }
        ]
      }
    ],
    chat: [
      { kicker: "CHAT / GALLERY 01", title: "Meridian Chat", sub: "Local models through llama.cpp in Termux and learned cards.", step: "01 / OVERVIEW", h4: "On-device AI workspace", body: "<p>Dodaj svoje Chat screenshotove u <code>assets/chat-01.jpg</code> itd. Isti vertikalni raspored (1 ispod 2) primjenjuje se automatski.</p>", shots: [] }
    ],
    gaming: [
      { kicker: "GAMING / GALLERY 01", title: "Meridian Gaming", sub: "Live CPU clusters, GPU clocks, profiles and heat guard.", step: "01 / OVERVIEW", h4: "Performance measured", body: "<p>Dodaj svoje Gaming screenshotove u <code>assets/gaming-01.jpg</code> itd.</p>", shots: [] }
    ],
    parallel: [
      { kicker: "PARALLEL / GALLERY 01", title: "Meridian Parallel", sub: "Termux co-pilot, 66 autofixes and Meridian Doctor.", step: "01 / OVERVIEW", h4: "Verified terminal automation", body: "<p>Dodaj svoje Parallel screenshotove u <code>assets/parallel-01.jpg</code> itd.</p>", shots: [] }
    ],
    nullcloud: [
      { kicker: "NULLCLOUD / GALLERY 01", title: "Meridian NullCloud", sub: "Links in, structured summaries and shared knowledge out.", step: "01 / OVERVIEW", h4: "Private knowledge cloud", body: "<p>Dodaj svoje NullCloud screenshotove u <code>assets/nullcloud-01.jpg</code> itd.</p>", shots: [] }
    ]
  };

  function renderGallery(key) {
    tabs.forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-gal") === key); });
    if (key === "live") {
      liveStage.style.display = "grid";
      galBox.innerHTML = "";
      /* Pomakni pozadinski WebGL film na Core svijet (u = 2.55) dok je živa slika otvorena */
      window.scrollTo({ top: 2.55 * window.innerHeight, behavior: "auto" });
      return;
    }
    liveStage.style.display = "none";
    var items = GALLERIES[key] || [];
    galBox.innerHTML = items.map(function (it) {
      var shotsHtml = it.shots.map(function (s) {
        return '<div class="m-shot-item"><img src="' + s.src + '" alt="' + s.cap + '" loading="lazy"><span class="m-shot-cap">' + s.cap + '</span></div>';
      }).join("");
      return '<article class="m-card">' +
        '<div><div class="kicker">' + it.kicker + '</div><h3>' + it.title + '</h3><p class="sub">' + it.sub + '</p>' +
        '<div class="step-tag">' + it.step + '</div><h4>' + it.h4 + '</h4>' + it.body + '</div>' +
        '<div class="m-shots-stack">' + shotsHtml + '</div>' +
      '</article>';
    }).join("");
    hub.scrollTop = 0;
  }

  openBtn.addEventListener("click", function (e) {
    e.preventDefault();
    hub.classList.add("open");
    /* Aktiviraj žiroskop ako je na mobitelu */
    try {
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
        DeviceOrientationEvent.requestPermission().catch(function () {});
      }
    } catch (err) {}
    renderGallery("live");
  });

  closeBtn.addEventListener("click", function () { hub.classList.remove("open"); });
  tabs.forEach(function (b) { b.addEventListener("click", function () { renderGallery(b.getAttribute("data-gal")); }); });
  document.querySelectorAll("[data-jump]").forEach(function (b) {
    b.addEventListener("click", function () { renderGallery(b.getAttribute("data-jump")); });
  });
})();
</script>


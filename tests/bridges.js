/* Test stand-in for the native bridges. Not the phone.
   Methods are the ones the web apps already call. Unknown methods return "" and are recorded.
   A test can replace one answer: window.__mf.over["MeridianPhone.webGet"] = function (url) { return "..."; }
   The apps open straight into the app (2.5.0: no first-run screens). */
/* 3.0.17: Aurora and the Deck live in a drawer that is closed until you open it; the page tests tap the orbs, so the drawer
   starts open here unless a test set it (tests/docktest.js checks the closed default and the tab) */
try { if (localStorage.getItem("m-dock") == null && !window.__dockDefault) localStorage.setItem("m-dock", "open"); } catch (e) { }
(function () {
  /* 3.0.10: Aurora greets on a first start; the tests open as someone she already met (assistanttest starts fresh: __auroraFresh) */
  try { if (!window.__auroraFresh && !localStorage.getItem("meridian-aurora")) localStorage.setItem("meridian-aurora", JSON.stringify({ met: 1 })); } catch (e) { }
  var files = {};
  var dirs = {};
  var family = null;
  var clip = "";
  var job = { done: true, out: "", code: 0 };
  window.__mf = { calls: [], files: files, over: {}, clip: function () { return clip; } };
  /* Numbers below are a sample phone so pages have something to draw. They are not a real reading. */
  var phoneFacts = {
    model: "Test Phone", manufacturer: "Meridian", brand: "Meridian", board: "test",
    android: "14", sdk: 34, chip: "Test SoC", soc: "Test SoC", socMaker: "Meridian",
    hardware: "test", cores: 8, fingerprint: "meridian/test/test:14/TEST/1:user/release-keys",
    app: "2.4.4", ramBytes: 8589934592,
    memTotal: 8589934592, memFree: 3221225472, memAvail: 4294967296, memRaw: 1073741824, memCached: 1073741824,
    swapTotal: 0, zramTotal: 2147483648, ramPlus: 0,
    storageTotal: 128849018880, storageFree: 42949672960,
    gpuHz: 680, gpuLoad: 12, renderer: "Adreno (TM) 740",
    battery: 72, charging: false, temp: 31, battC: 31,
    coresLive: [{ n: 0, mhz: 1800 }, { n: 1, mhz: 1800 }, { n: 2, mhz: 2400 }, { n: 3, mhz: 2400 }]
  };
  function record(bridge, method, args) {
    window.__mf.calls.push({ bridge: bridge, method: method, args: Array.prototype.slice.call(args) });
    var over = window.__mf.over[bridge + "." + method];
    if (typeof over === "function") return over.apply(null, args);
    return null;
  }
  function wrap(bridge, methods) {
    var api = {};
    Object.keys(methods).forEach(function (name) {
      api[name] = function () {
        var hit = record(bridge, name, arguments);
        if (hit !== null && hit !== undefined) return hit;
        return methods[name].apply(null, arguments);
      };
    });
    window[bridge] = new Proxy(api, {
      get: function (t, k) {
        if (k in t) return t[k];
        if (typeof k !== "string") return undefined;
        return function () { record(bridge, k, arguments); return ""; };
      }
    });
  }
  wrap("MeridianPhone", {
    termuxLinked: function () { return "1"; },
    askTermuxPermission: function () { return "granted"; },
    bond: function () { return "termux"; },
    termuxCheck: function () { return "ok"; },
    termuxState: function () { return "linked"; },
    markLinked: function () { return "1"; },
    firstConnect: function () { return "ok"; },
    haptic: function () { return "1"; },
    version: function () { return "2.4.4"; },
    appId: function () { return "com.meridian.family"; },
    appInstalled: function () { return "1"; },
    vpnActive: function () { return ""; },
    hideKeyboard: function () { return ""; },
    showKeyboard: function () { return ""; },
    clip: function (s) { clip = String(s || ""); return "ok"; },
    copy: function (s) { clip = String(s || ""); return "ok"; },
    open: function () { return "ok"; },
    openApp: function () { return "ok"; },
    openTermux: function () { return "ok"; },
    openInTermux: function () { return "ok"; },
    openAppInfo: function () { return "ok"; },
    openCare: function () { return "ok"; },
    openDeviceSettings: function () { return "ok"; },
    openUsageAccess: function () { return "ok"; },
    adbOpenWireless: function () { return "ok"; },
    adbStatus: function () { return "off"; },
    adbMarkPaired: function () { return "ok"; },
    webGet: function () { return "ERR no handler"; },
    meshReadPage: function () { return ""; },
    readFile: function (path) { return Object.prototype.hasOwnProperty.call(files, path) ? files[path] : ""; },
    writeFile: function (path, body) { files[path] = String(body == null ? "" : body); return "ok"; },
    makeDir: function (path) { dirs[path] = true; return "ok"; },
    entries: function () { return "models\nmeridian-library\n"; },
    startJob: function () { job = { done: true, out: "ok\n", code: 0 }; return "ok"; },
    cancelJob: function () { job.done = true; return "ok"; },
    jobStatus: function () { return JSON.stringify(job); },
    keepAwake: function () { return "ok"; },
    termuxBattery: function () { return JSON.stringify({ level: 72, temp: 31 }); },
    status: function () { return JSON.stringify(phoneFacts); },
    probe: function () { return JSON.stringify(phoneFacts); },
    deviceFacts: function () { return JSON.stringify(phoneFacts); },
    memNow: function () { return JSON.stringify({ memTotal: phoneFacts.memTotal, memFree: phoneFacts.memFree, memAvail: phoneFacts.memAvail }); },
    batteryTemp: function () { return "310"; },
    networkName: function () { return "Test Wi-Fi"; },
    networkPosture: function () { return JSON.stringify({ vpn: false, dns: "1.1.1.1" }); },
    signalBars: function () { return "3"; },
    sysRead: function () { return ""; },
    localEngineStatus: function () { return "{}"; },
    localPickModel: function () { return ""; },
    localSetConfig: function () { return "ok"; },
    localUseCore: function () { return ""; },
    hasProviderKey: function () { return ""; },
    hasApiKey: function () { return ""; },
    saveProviderKey: function () { return "ok"; },
    saveApiKey: function () { return "ok"; },
    loadPlatforms: function () { return "[]"; },
    savePlatforms: function () { return "ok"; },
    openRouterModels: function () { return "[]"; },
    installedApps: function () { return "[]"; },
    killerList: function () { return "[]"; },
    killTargets: function () { return "[]"; },
    killApps: function () { return "ok"; },
    profilesLoad: function () { return "[]"; },
    profilesSave: function () { return "ok"; },
    profilesStatus: function () { return "{}"; },
    profilesWatch: function () { return "ok"; },
    profilesOpenPerm: function () { return "ok"; },
    coreElevationState: function () { return "1"; },
    coreRun: function () { return JSON.stringify({ code: 0, out: "" }); },
    coreForceStop: function () { return "ok"; },
    coreDiag: function () { return "{}"; },
    agentStart: function () { return "1"; },
    agentCancel: function () { return "ok"; },
    startMeshListen: function () { return "ok"; },
    stopMeshListen: function () { return "ok"; },
    meshConfig: function () { return "{}"; },
    meshSpeak: function () { return "ok"; },
    meshVoiceList: function () { return "[]"; },
    pickAttach: function () { return ""; },
    share: function () { return "ok"; },
    savePdf: function () { return "ok"; },
    saveBenchCard: function () { return "ok"; },
    benchNativeStart: function () { return "ok"; },
    benchNativeStatus: function () { return JSON.stringify({ done: true, score: 0 }); },
    benchNativeAbort: function () { return "ok"; },
    benchSign: function () { return ""; },
    benchVerify: function () { return ""; },
    startSpeed: function () { return "ok"; },
    speedStatus: function () { return JSON.stringify({ done: true }); },
    stopSpeed: function () { return "ok"; },
    hfSearch: function () { return "[]"; },
    hfFiles: function () { return "[]"; },
    hfInfo: function () { return "{}"; },
    hfDownload: function () { return "ok"; },
    hfDownloaded: function () { return "[]"; },
    hfCancel: function () { return "ok"; },
    hfDelete: function () { return "ok"; },
    hfOpen: function () { return "ok"; },
    hfUse: function () { return "ok"; },
    hfSetToken: function () { return "ok"; },
    loadDownloads: function () { return "[]"; },
    requestBiometricSignature: function () { return ""; },
    qrMatrix: function () { return ""; }
  });
  /* 3.0.00: online models through Chat's CloudGate (shared/java/port/Cloud.java). Default: Chat has no online seat. */
  wrap("MeridianCloud", {
    seat: function () { return JSON.stringify({ ok: false, provider: "", why: "Choose an online provider in Chat (Settings, Online)." }); },
    start: function (id) { setTimeout(function () { if (window.__meridianCloud) window.__meridianCloud(id, JSON.stringify({ ok: false, err: "Choose an online provider in Chat (Settings, Online)." })); }, 20); return "ok"; },
    cancel: function () { return "{\"ok\":true}"; },
    adopt: function () { return "{\"ok\":false,\"err\":\"Meridian Chat is not installed.\"}"; },
    setSeat: function () { return "{\"ok\":true}"; }
  });
  /* 3.0.00: this app's internet switch (shared/java/port/Net.java). Default: on, Core's master switch on. */
  var netOn = true;
  wrap("MeridianNet", {
    state: function () { return JSON.stringify({ app: netOn, master: true, online: netOn }); },
    set: function (on) { netOn = !!on; return JSON.stringify({ app: netOn, master: true, online: netOn }); },
    probe: function () { return JSON.stringify({ reached: false, ms: 3000, why: "network is unreachable (test)" }); }
  });
  wrap("NC", {
    device: function () { return JSON.stringify(phoneFacts); },
    health: function () { return "0"; },
    brain: function () { return ""; },
    llm: function () { return ""; },
    stop: function () { return "ok"; },
    pickModel: function () { return ""; },
    pickPdf: function () { return ""; },
    fetch: function () { return ""; },
    download: function () { return "ok"; },
    dlStatus: function () { return JSON.stringify({ done: true }); },
    dlCancel: function () { return "ok"; },
    saveText: function () { return "ok"; },
    clip: function (s) { clip = String(s || ""); return "ok"; },
    termux: function () { return "ok"; },
    termuxJob: function () { return JSON.stringify(job); },
    installed: function () { return "1"; },
    openApp: function () { return "ok"; },
    setPref: function () { return "ok"; }
  });
  wrap("MeridianCoreLink", {
    state: function () { return "running"; },
    coreState: function () { return "1"; },
    coreRun: function () { return JSON.stringify({ code: 0, out: "" }); },
    open: function () { return "ok"; },
    downloads: function () { return ""; }
  });
  wrap("MeridianAsync", { state: function () { return "1"; } });
  wrap("MeridianElevate", {
    state: function () { return 1; },
    run: function () { return JSON.stringify({ code: 0, out: "" }); }
  });
  wrap("MeridianBrain", {
    put: function () { return "ok"; },
    openNullCloud: function () { return "ok"; }
  });
  wrap("MeridianFamily", {
    get: function () { return family == null ? "null" : family; },
    put: function (s) { family = String(s || ""); return "ok"; }
  });
})();

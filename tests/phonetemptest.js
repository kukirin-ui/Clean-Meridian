/* The phone's temperature in Pulse and the Deck (3.0.00): its skin sensor, never the USB port, the charger or the battery-limit
   values (they read 50 and more while charging). Without a skin sensor: the hottest of CPU, GPU, battery and chip.
   node tests/phonetemptest.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + x : "")); if (!c) fails++; };
function phone(zones) {
  const store = {};
  const W = { MeridianTelemetry: { latest: () => ({ at: 1, zones, memTotal: 100, memAvail: 50 }) },
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    addEventListener() { }, setTimeout() { return 0; }, setInterval() { return 0; }, clearInterval() { }, Date, JSON, Math };
  W.window = W; W.document = { addEventListener() { }, hidden: false, createElement: () => ({ style: {}, setAttribute() { }, appendChild() { } }), head: { appendChild() { } }, body: { appendChild() { } }, querySelector: () => null, getElementById: () => null };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../shared/web/meridian-pulse.js"), "utf8"), Object.assign(W, { self: W }));
  return W.MeridianPulse.phone();
}
const charging = [{ n: "cpu-0", t: 38, type: 0 }, { n: "battery", t: 34, type: 2 }, { n: "skin-therm", t: 33, type: 3 }, { n: "usb_port", t: 52, type: 4 }, { n: "chg_therm", t: 49, type: 13 }, { n: "bcl_percent", t: 83, type: 8 }];
let p = phone(charging);
ok(p && p.temp === 33 && !p.hot, "on the charger: the skin (33°), not the USB port (52°) or the charger", JSON.stringify(p));
p = phone([{ n: "cpu-0", t: 41, type: 0 }, { n: "battery", t: 35, type: 2 }, { n: "usb_port", t: 50, type: 4 }]);
ok(p && p.temp === 41, "no skin sensor: the hottest of CPU, GPU, battery and chip (41°)", JSON.stringify(p));
p = phone([{ n: "skin-therm", t: 46, type: 3 }]);
ok(p && p.hot, "a hot skin (46°) is hot");
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);

/* Core without Wi-Fi (2026-11-16): the pairing sheet offers "No Wi-Fi? Connect over USB instead" with the adb tcpip 5555 steps,
   and its button asks Core (HubNative.coreAction "usb") to connect over adb in TCP mode. HubNative is a stand-in; the native side
   (Elevation.connectUsb, the quiet port 5555 check on launch) is Java and is not run here.
   node tests/coreusb.js */
const path = require("path"), { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }));
  const p = await (await b.newContext({ viewport: { width: 340, height: 740 } })).newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => {
    window.__acts = [];
    window.HubNative = { launch: () => true, haptic: () => "ok", copy: () => "ok", selfTest: () => "[]", releaseRam: () => "ok", parse: s => s, takeOpen: () => "",
      coreStatus: () => JSON.stringify({ helper: "off", paired: false, apps: [] }),
      coreInfo: () => JSON.stringify({ version: "2.5.5", phase: "DISCONNECTED", everPaired: false, log: [] }),
      coreAction: (n, a) => { window.__acts.push(n); setTimeout(() => window.coreActionDone && window.coreActionDone(n, n === "usb" ? { ok: true, note: "Connecting over USB mode." } : { ok: true }), 50); return "ok"; },
      pairNotify: () => JSON.stringify({ ok: true }) };
    try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "reduce" })); } catch (e) {}
  });
  await p.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await p.waitForTimeout(1500);
  await p.evaluate(() => window.MeridianCorePage.open()); await p.waitForTimeout(400);
  const pairBtn = await p.evaluate(() => { const b = document.querySelector('#corepage [data-act="pairsheet"]'); if (b) b.click(); return !!b; });
  await p.waitForTimeout(300);
  ok(pairBtn, "Core's page has the pairing button");
  const sheet = await p.evaluate(() => (document.getElementById("cpsheet") || {}).innerHTML || "");
  ok(/Start pairing/.test(sheet) && /No Wi-Fi\? Connect over USB instead/.test(sheet), "the pairing sheet keeps Wireless debugging first and offers the USB route under it");
  ok(/USB debugging/.test(sheet) && /adb tcpip 5555/.test(sheet) && /Allow USB debugging\?/.test(sheet) && /restarts/.test(sheet), "the USB steps: USB debugging, adb tcpip 5555, the key question, and that it resets on restart");
  ok((await p.evaluate(() => window.__acts.length)) === 0, "nothing was asked of Core before a tap");
  await p.evaluate(() => { document.getElementById("cpusb").open = true; document.querySelector('#cpsheet [data-act="usb"]').click(); }); await p.waitForTimeout(300);
  ok((await p.evaluate(() => window.__acts.join(","))) === "usb", "Connect over USB asks Core for the USB route, once");
  ok(/Allow USB debugging\?/.test(await p.textContent("#cpusbmsg")), "the sheet tells the person to watch for the key question");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "340 px: nothing wider than the screen");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();

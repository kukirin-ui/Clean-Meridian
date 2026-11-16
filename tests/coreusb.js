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
    window.__acts = []; window.__info = { version: "2.5.6", phase: "DISCONNECTED", everPaired: false, log: [] };
    window.HubNative = { launch: () => true, haptic: () => "ok", copy: () => "ok", selfTest: () => "[]", releaseRam: () => "ok", parse: s => s, takeOpen: () => "",
      coreStatus: () => JSON.stringify({ helper: "off", paired: false, apps: [] }),
      coreInfo: () => JSON.stringify(window.__info),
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
  /* 2.5.7 (Tamara, Z Fold4 on 2.5.6): the 2.5 s refresh rebuilt the sheet, so the folded part closed within a second and the message vanished */
  await p.evaluate(() => { const d = document.querySelectorAll("#cpsheet details")[0]; d.open = true; document.getElementById("cppaircode").value = "123"; });
  await p.waitForTimeout(3200);
  ok(await p.evaluate(() => document.getElementById("cpusb").open), "the USB part stays open across Core's 2.5 s refresh");
  ok(await p.evaluate(() => document.querySelectorAll("#cpsheet details")[0].open && document.getElementById("cppaircode").value === "123"), "the code part stays open and keeps what was typed");
  ok(/Allow USB debugging\?/.test(await p.textContent("#cpusbmsg")), "the USB message survives the refresh");
  await p.evaluate(() => { window.__info.detail = "USB connect failed: nothing answers on port 5555. Run \"adb tcpip 5555\" again"; });
  await p.waitForTimeout(2800);
  ok(/^Not connected: nothing answers on port 5555/.test(await p.textContent("#cpusbmsg")), "a failed USB connect shows Core's own reason under the button", await p.textContent("#cpusbmsg"));
  await p.evaluate(() => { window.__info.phase = "CONNECTED"; delete window.__info.detail; });
  await p.waitForTimeout(2800);
  ok(/Connected over USB/.test(await p.textContent("#cpusbmsg")), "a USB connect that worked says so");
  await p.waitForTimeout(1700);
  ok(await p.evaluate(() => !document.getElementById("cpsheet").classList.contains("on")), "and the sheet closes by itself");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "340 px: nothing wider than the screen");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();

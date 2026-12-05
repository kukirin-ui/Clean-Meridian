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
  /* 3.0.32 Pair is on the Elevation part of Core's one page; it opens the same sheet */
  await p.evaluate(() => { const r = document.getElementById("reveal"); if (r) r.remove(); });
  const pairBtn = await p.evaluate(() => { MeridianGraph.sheet("core.elevation"); const b = document.querySelector('#mgsheet [data-g="sheet"][data-a="pair"]'); if (b) b.click(); return !!b; });
  await p.waitForTimeout(300);
  ok(pairBtn, "Core's page has the pairing button (on the Elevation part)");
  const sheet = await p.evaluate(() => (document.getElementById("cpsheet") || {}).innerHTML || "");
  const modes = await p.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#cpsheet [data-act="pairmode"]'), b => b.textContent + (b.classList.contains("solid") ? "*" : "")).join(","));
  ok(modes === "Wi-Fi debugging*,USB debugging", "2.5.8: two clear buttons, Wi-Fi debugging (chosen) and USB debugging", modes);
  ok(/Start pairing/.test(sheet) && !/adb tcpip 5555/.test(sheet), "Wi-Fi debugging shows the pairing steps only, exactly as before");
  await p.evaluate(() => document.querySelector('#cpsheet [data-act="pairmode"][data-arg="usb"]').click()); await p.waitForTimeout(200);
  const usbSheet = await p.evaluate(() => (document.getElementById("cpsheet") || {}).innerHTML || "");
  ok(/Connect over USB/.test(usbSheet) && !/Start pairing/.test(usbSheet), "USB debugging shows the USB steps only");
  ok(/USB debugging/.test(usbSheet) && /adb tcpip 5555/.test(usbSheet) && /Allow USB debugging\?/.test(usbSheet) && /restarts/.test(usbSheet), "the USB steps: USB debugging, adb tcpip 5555, the key question, and that it resets on restart");
  ok((await p.evaluate(() => window.__acts.length)) === 0, "nothing was asked of Core before a tap");
  await p.evaluate(() => { document.querySelector('#cpsheet [data-act="usb"]').click(); }); await p.waitForTimeout(300);
  ok((await p.evaluate(() => window.__acts.join(","))) === "usb", "Connect over USB asks Core for the USB route, once");
  ok(/Allow USB debugging\?/.test(await p.textContent("#cpusbmsg")), "the sheet tells the person to watch for the key question");
  /* 2.5.7 (Tamara, Z Fold4 on 2.5.6): the 2.5 s refresh rebuilt the sheet, so the folded part closed within a second and the message vanished */
  await p.waitForTimeout(3200);
  ok(await p.evaluate(() => !!document.getElementById("cpusb") && document.querySelector('[data-act="pairmode"][data-arg="usb"]').classList.contains("solid")), "USB debugging stays chosen across Core's 2.5 s refresh");
  ok(/Allow USB debugging\?/.test(await p.textContent("#cpusbmsg")), "the USB message survives the refresh");
  await p.evaluate(() => { window.__info.detail = "USB connect failed: nothing answers on port 5555. Run \"adb tcpip 5555\" again"; });
  await p.waitForTimeout(2800);
  ok(/^Not connected: nothing answers on port 5555/.test(await p.textContent("#cpusbmsg")), "a failed USB connect shows Core's own reason under the button", await p.textContent("#cpusbmsg"));
  await p.evaluate(() => { window.__info.phase = "CONNECTED"; delete window.__info.detail; });
  await p.waitForTimeout(2800);
  ok(/Connected over USB/.test(await p.textContent("#cpusbmsg")), "a USB connect that worked says so");
  await p.waitForTimeout(1700);
  ok(await p.evaluate(() => !document.getElementById("cpsheet").classList.contains("on")), "and the sheet closes by itself");
  await p.evaluate(() => { window.__info.phase = "DISCONNECTED"; MeridianCorePage.sheet("pair"); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !!document.getElementById("cpusb")), "the sheet opens again on the way chosen last (USB)");
  await p.evaluate(() => document.querySelector('#cpsheet [data-act="pairmode"][data-arg="wifi"]').click()); await p.waitForTimeout(200);
  await p.evaluate(() => { document.querySelector("#cpsheet details").open = true; document.getElementById("cppaircode").value = "123"; });
  await p.waitForTimeout(3000);
  ok(await p.evaluate(() => document.querySelector("#cpsheet details").open && document.getElementById("cppaircode").value === "123"), "Wi-Fi: the code part stays open and keeps what was typed across the refresh");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "340 px: nothing wider than the screen");
  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all passed");
  process.exit(fails ? 1 : 0);
})();

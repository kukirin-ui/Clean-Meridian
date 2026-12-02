/* Real Chromium CSP probes: hostile frame content must not execute; not an Android device test. */
const path = require('path');
const {chromium} = require('playwright');
const {launchOpts} = require('./chrome');
(async () => {
  const browser = await chromium.launch(launchOpts({webgl:true, args:['--allow-file-access-from-files']}));
  try {
    const page = await browser.newPage();
    const scriptRefusals=[];
    // Child-document policy events do not bubble into the parent's Document.
    page.on('console', message => {if (message.text().includes('script-src')) scriptRefusals.push(message.text());});
    await page.addInitScript(() => { try { localStorage.setItem('m-prefs', JSON.stringify({motion:'off', level:'low', showcase:'off'})); } catch (e) {} });   /* 3.0.00: a software-drawn living background can starve a slow test machine */
    await page.goto('file://' + path.join(__dirname, '../out/assets/hub/index.html'));
    await page.evaluate(() => {
      window.__frameProbe = []; window.__frameViolations = [];
      document.addEventListener('securitypolicyviolation', e => window.__frameViolations.push(e.effectiveDirective));
      const cases = [
        '<script>parent.__frameProbe.push("inline");<\/script>',
        `<img src="missing-test-image" onerror="parent.__frameProbe.push('handler')">`,
        `<script src="data:text/javascript,parent.__frameProbe.push('data')"><\/script>`
      ];
      cases.forEach(html => {const frame = document.createElement('iframe');frame.srcdoc=html;document.body.appendChild(frame);});
      const urlFrame=document.createElement('iframe');urlFrame.src='file:///android_asset/hub/index.html';document.body.appendChild(urlFrame);
    });
    // wait for the refusal itself, not for a fixed time: a slow machine needs longer than a fast one
    await page.waitForFunction(() => window.__frameViolations.includes('frame-src'), null, {timeout: 15000}).catch(() => {});
    await page.waitForTimeout(300);
    const result = await page.evaluate(() => ({executed:window.__frameProbe,violations:window.__frameViolations,ready:window.__hubReady}));
    if (result.executed.length || !scriptRefusals.length || !result.violations.includes('frame-src') || !result.ready) throw new Error('Frame policy failed: '+JSON.stringify(result));
    console.log('hubframetest: srcdoc inline/event/data scripts refused; ordinary frame refused; trusted Hub scripts run',JSON.stringify(result), 'script policy refusals:', scriptRefusals.length);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

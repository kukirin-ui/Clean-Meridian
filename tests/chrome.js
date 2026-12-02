/* Chrome for Playwright tests: CHROME_PATH or PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
   else /usr/local/bin/google-chrome when present, else Playwright's bundled Chromium. */
const fs = require("fs");
function chromePath() {
  const env = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || "";
  if (env && fs.existsSync(env)) return env;
  if (fs.existsSync("/usr/local/bin/google-chrome")) return "/usr/local/bin/google-chrome";
  return "";
}
/* 3.0.30 no WebGL unless a test asks for it ({ webgl: true }, or its own --use-angle / --use-gl flags): without a GPU,
   Chrome draws the living background in software, which takes the whole page thread on a slow CI runner and made page
   tests time out. Without WebGL the apps show their plain picture (the same as Motion Off), which every page supports. */
function launchOpts(extra) {
  const opts = Object.assign({}, extra || {});
  const webgl = !!opts.webgl; delete opts.webgl;
  const args = (opts.args || []).slice();
  const ownGl = args.some(a => /^--use-(angle|gl)=/.test(a));
  if (webgl && !ownGl) args.push("--use-gl=swiftshader", "--enable-unsafe-swiftshader");   /* as hubflow: Chrome's default GPU-less path (Vulkan/Dawn) stalled Core's page on the runner */
  else if (!webgl && !ownGl) args.push("--disable-webgl");
  opts.args = args;
  const p = chromePath();
  if (p) opts.executablePath = p;
  return opts;
}
module.exports = { chromePath, launchOpts };

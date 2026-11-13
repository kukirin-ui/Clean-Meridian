/* Chrome for Playwright tests: CHROME_PATH or PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
   else /usr/local/bin/google-chrome when present, else Playwright's bundled Chromium. */
const fs = require("fs");
function chromePath() {
  const env = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || "";
  if (env && fs.existsSync(env)) return env;
  if (fs.existsSync("/usr/local/bin/google-chrome")) return "/usr/local/bin/google-chrome";
  return "";
}
function launchOpts(extra) {
  const opts = Object.assign({}, extra || {});
  const p = chromePath();
  if (p) opts.executablePath = p;
  return opts;
}
module.exports = { chromePath, launchOpts };

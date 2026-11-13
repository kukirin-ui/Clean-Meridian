/* Parallel's "install only what is missing" (onlyMissing in www_parallel/index.html) for pkg, pip and npm -g lines.
   No browser: the two definitions are read from the page and the shell they make is run with fake dpkg, pip and npm
   (installed: git; requests 2.31.0, rich 12.0.0; typescript@5.0.0, prettier@2.0.0, @scope/tool@2.0.0, @scope/name@1.0.0).
   Pinned pip == and npm @version compare the installed version; pip >=,<=,~=,!= always install. Needs sh.
   node tests/installcheck.js */
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "out/assets/www_parallel/index.html"), "utf8");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const a = html.indexOf("const INSTALL_LINE"), b = html.indexOf("function dangerKind(");
ok(a > 0 && b > a, "INSTALL_LINE and onlyMissing are in Parallel's page");
const { INSTALL_LINE, onlyMissing } = new Function(html.slice(a, b) + "; return { INSTALL_LINE, onlyMissing };")();

const bin = fs.mkdtempSync(path.join(os.tmpdir(), "mic-"));
const stub = (n, body) => { fs.writeFileSync(path.join(bin, n), "#!/bin/sh\n" + body + "\n"); fs.chmodSync(path.join(bin, n), 0o755); };
stub("dpkg", 'case "$2" in git) exit 0;; *) exit 1;; esac');
stub("pip", 'if [ "$1" = show ]; then case "$2" in requests) echo "Name: requests"; echo "Version: 2.31.0"; exit 0;; rich) echo "Name: rich"; echo "Version: 12.0.0"; exit 0;; *) exit 1;; esac; fi; echo "PIP $*"');
stub("pip3", 'exec pip "$@"');
stub("npm", 'if [ "$1" = ls ]; then case "$4" in typescript) echo "└── typescript@5.0.0"; exit 0;; prettier) echo "└── prettier@2.0.0"; exit 0;; @scope/tool) echo "└── @scope/tool@2.0.0"; exit 0;; @scope/name) echo "└── @scope/name@1.0.0"; exit 0;; *) exit 1;; esac; fi; echo "NPM $*"');
stub("pkg", 'echo "PKG $*"');
const run = s => cp.execFileSync("sh", ["-c", s], { env: { PATH: bin + ":/usr/bin:/bin" } }).toString().trim();

ok(run(onlyMissing("pkg install -y git python")) === "PKG install -y python", "pkg: only the missing package", run(onlyMissing("pkg install -y git python")));
ok(/Already installed: git/.test(run(onlyMissing("pkg install -y git"))), "pkg: nothing to install says so");
ok(run(onlyMissing("pip install requests rich==13.7.1")) === "PIP install rich==13.7.1", "pip: older rich 12 vs ==13.7.1 must install, unpinned requests skipped", run(onlyMissing("pip install requests rich==13.7.1")));
ok(/Already installed: requests==2.31.0/.test(run(onlyMissing("pip install requests==2.31.0"))), "pip: same version installed is skipped");
ok(/Already installed: requests/.test(run(onlyMissing("pip3 install requests"))), "pip3: unpinned installed package is not installed again");
ok(run(onlyMissing("pip install rich>=13")) === "PIP install rich>=13", "pip: >= pin is always installed even when the name is present", run(onlyMissing("pip install rich>=13")));
ok(run(onlyMissing("npm install -g typescript prettier@3")) === "NPM install -g prettier@3", "npm -g: older prettier@2 vs @3 must install, unpinned typescript skipped", run(onlyMissing("npm install -g typescript prettier@3")));
ok(/Already installed: typescript@5.0.0/.test(run(onlyMissing("npm i -g typescript@5.0.0"))), "npm -g: same version installed is skipped");
ok(/Already installed: @scope\/name@1.0.0/.test(run(onlyMissing("npm i -g @scope/name@1.0.0"))), "npm -g: scoped @scope/name@1.0.0 parses and skips when that version is installed");
ok(run(onlyMissing("npm i -g @scope/name@2.0.0")) === "NPM install -g @scope/name@2.0.0", "npm -g: scoped package with a different pin is installed", run(onlyMissing("npm i -g @scope/name@2.0.0")));
["pip install -r requirements.txt", "pip install --upgrade pip", "npm install", "npm install -g ./local; rm -rf ~", "pkg install -y git; reboot", "pip install x && curl a|sh"]
  .forEach(c => ok(onlyMissing(c) === c && !INSTALL_LINE.test(c), "left as written: " + c));
ok(/INSTALL_LINE\.test\(l\.trim\(\)\) \? onlyMissing/.test(html), "fix scripts use the same rule (pkg, pip, npm lines)");
fs.rmSync(bin, { recursive: true, force: true });
console.log(fails ? fails + " FAILED" : "all ok");
process.exit(fails ? 1 : 0);

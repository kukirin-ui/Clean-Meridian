/* 2.5.0, five standalone apps: the sources build as separate APKs with no merged-app code left.
   - each app's MainActivity pauses / resumes its WebView with the activity (mfPause / mfResume), no pauseTimers
   - Chat, Gaming and Parallel attach their own MeridianAsync (shared/java CoreAsync), bound to com.meridian.core;
     Gaming also its own GameScan
   - no com.meridian.hub / Life / Compat in the app sources; no com.meridian.family ids in the web files or Core
   - versions from version.properties (one place); Core's home is the 3D menu; the merge kit is gone; the workflow builds all five unsigned
   - with ANDROID_JAR set (path to android.jar), the build-time Java also compiles
   node tests/standalonecheck.js */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const rd = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const ex = p => fs.existsSync(path.join(ROOT, p));
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
function method(src, head) {
  const L = src.split("\n"), s = L.findIndex(l => l.startsWith(head));
  if (s < 0) return [];
  const e = L.findIndex((l, i) => i > s && l.startsWith(".end method"));
  return L.slice(s, e + 1).map(l => l.trim()).filter(l => l && !l.startsWith(".line") && !l.startsWith("#"));
}

const APPS = { "chat": ["com/meridian/shell", "b", true], "gaming": ["com/meridian/shell", "b", true], "parallel": ["com/meridian/shell", "c", true], "nullcloud": ["com/meridian/nullcloud", "a", false] };
for (const [app, [pkg, field, attach]] of Object.entries(APPS)) {
  const s = rd("apps/" + app + "/android/smali/" + pkg + "/MainActivity.smali");
  const pause = method(s, ".method public final onPause()V").concat(method(s, ".method public onPause()V"));
  const resume = method(s, ".method public final onResume()V");
  const pi = pause.findIndex(l => l === "invoke-direct {p0}, L" + pkg + "/MainActivity;->mfPause()V"), si = pause.findIndex(l => l === "invoke-super {p0}, Landroid/app/Activity;->onPause()V");
  ok(pi >= 0 && si > pi, app + ": onPause pauses the WebView before super.onPause");
  const ri = resume.findIndex(l => l === "invoke-super {p0}, Landroid/app/Activity;->onResume()V");
  ok(ri >= 0 && resume[ri + 1] === "invoke-direct {p0}, L" + pkg + "/MainActivity;->mfResume()V", app + ": onResume resumes the WebView after super.onResume");
  for (const [m, call] of [["mfPause", "onPause"], ["mfResume", "onResume"]]) {
    const b = method(s, ".method private " + m + "()V");
    ok(b.includes("iget-object v0, p0, L" + pkg + "/MainActivity;->" + field + ":Landroid/webkit/WebView;") && b.includes("invoke-virtual {v0}, Landroid/webkit/WebView;->" + call + "()V"), app + ": " + m + " calls WebView." + call + " on field " + field);
  }
  ok(!/WebView;->pauseTimers\(\)V/.test(s), app + ": no pauseTimers");
  ok(/invoke-static \{[pv]\d+\}, Lcom\/meridian\/shell\/CoreAsync;->attach\(Landroid\/webkit\/WebView;\)V/.test(s) === attach, app + (attach ? ": attaches its own MeridianAsync" : ": no MeridianAsync (not needed)"));
  ok(/invoke-static \{[pv]\d+\}, Lcom\/meridian\/port\/Port;->attach\(Landroid\/webkit\/WebView;\)V/.test(s), app + ": attaches MeridianImport (the one-time import)");
  ok(/android:name="com\.meridian\.port\.PickActivity"/.test(rd("apps/" + app + "/android/AndroidManifest.xml")), app + ": declares the import picker");
  const yml = rd("apps/" + app + "/android/apktool.yml");
  ok(/^  versionCode: \d+$/m.test(yml) && /^  versionName: \S+$/m.test(yml), app + ": apktool.yml has the version lines build-app.sh sets from version.properties");
}
const smali = ["chat", "gaming", "parallel", "nullcloud"].flatMap(a => walk("apps/" + a + "/android").filter(f => f.endsWith(".smali")));
const hub = smali.filter(f => /Lcom\/meridian\/hub\//.test(rd(f)));
ok(!hub.length, "no merged-app classes (com/meridian/hub: Life, Compat, CoreAsync) in the app sources", hub.slice(0, 3).join(", "));

const ca = rd("shared/java/coreasync/com/meridian/shell/CoreAsync.java");
ok(/new Intent\("com\.meridian\.core\.elevation\.BIND"\)\.setPackage\("com\.meridian\.core"\)/.test(ca) && /"MeridianAsync"/.test(ca), "CoreAsync binds Core's elevation service (com.meridian.core) as MeridianAsync");
ok(/Class\.forName\("com\.meridian\.shell\.GameScan"\)/.test(ca) && ex("apps/gaming/build-java/com/meridian/shell/GameScan.java") && ["chat", "parallel", "nullcloud"].every(a => !ex("apps/" + a + "/build-java/com/meridian/shell/GameScan.java")), "GameScan is compiled into Gaming only");

const web = ["out/assets/www", "out/assets/www_gaming", "out/assets/www_parallel", "out/assets/www_nullcloud", "out/assets/hub", "apps/core/web", "shared/web"].flatMap(walk).filter(f => /\.(html|js|json)$/.test(f));
const fam = web.filter(f => /com\.meridian\.family/.test(rd(f)));
ok(!fam.length, "no com.meridian.family ids in the web files", fam.slice(0, 3).join(", "));
ok(!web.some(f => /window\.mfBusy/.test(rd(f))), "no merged-app busy hook in the pages");
const port = rd("shared/web/port.js");
for (const a of ["www", "www_gaming", "www_parallel", "www_nullcloud"]) { const h = rd("out/assets/" + a + "/index.html"); const i = h.indexOf(port); ok(i > 0 && i < h.indexOf("<script", h.indexOf("<head")) + 80, a + ": port.js verbatim, first in <head>"); }

const core = "apps/core/android/core/";
const gr = rd(core + "build.gradle.kts"), man = rd(core + "src/main/AndroidManifest.xml"), ha = rd(core + "src/main/java/com/meridian/hub/HubActivity.java");
const vp = rd("version.properties"), vcode = (vp.match(/^versionCode=(\d+)$/m) || [])[1], vname = (vp.match(/^versionName=(\S+)$/m) || [])[1];
ok(!!vcode && !!vname, "version.properties: versionCode " + vcode + ", versionName " + vname);
ok(/version\.properties/.test(rd("tools/build-app.sh")) && /s\/\^  versionCode: \.\*\/  versionCode: \$VCODE\//.test(rd("tools/build-app.sh")), "build-app.sh sets the four apps' version from version.properties");
ok(/version\.properties/.test(gr) && /versionCode = familyVersion\.getProperty\("versionCode"\)/.test(gr) && /versionName = familyVersion\.getProperty\("versionName"\)/.test(gr) && /applicationId = "com\.meridian\.core"/.test(gr), "Core: com.meridian.core, version from version.properties");
const hubAct = man.slice(man.indexOf('android:name="com.meridian.hub.HubActivity"'), man.indexOf("</activity>", man.indexOf('android:name="com.meridian.hub.HubActivity"')));
ok(/android\.intent\.category\.LAUNCHER/.test(hubAct) && (man.match(/category\.LAUNCHER/g) || []).length === 1, "Core: the 3D menu is the only launcher");
ok(!/Compat|com\.meridian\.family/.test(ha) && /setPackage\(getPackageName\(\)\)/.test(ha) && /getLaunchIntentForPackage\(pkg\)/.test(ha), "Core's HubActivity: its own elevation service, apps launched by package");
ok(/-keep class com\.meridian\.hub\.\*\* \{ \*; \}/.test(rd(core + "proguard-rules.pro")), "Core: the menu classes are kept in the minified build");

const gone = ["kit/merge.py", "kit/idmap.py", "kit/pmpatch.py", "kit/audit.py", "kit/build-hub.sh", "kit/native245.py", "kit/javasrc", "kit/stubs2", "tools/build-native.sh", "tools/build.sh"].filter(ex);
ok(!gone.length, "the merge kit is gone", gone.join(", "));
const wf = rd(".github/workflows/build.yml");
/* isolation (step 1): each app builds in its own matrix job, so one broken app leaves the others' APKs; one merged artifact */
ok(/:core:assembleRelease/.test(wf) && /app:\s*\[\s*chat,\s*gaming,\s*parallel,\s*nullcloud\s*\]/.test(wf) && /fail-fast:\s*false/.test(wf)
  && /sh tools\/build-app\.sh "\$\{\{ matrix\.app \}\}"/.test(wf) && /upload-artifact\/merge@/.test(wf) && /name:\s*meridian-unsigned/.test(wf), "the workflow builds Core (Gradle) and the four apps (apktool) into one artifact");
/* 3.0.00: the family key, its password and GitHub secrets never appear; the one key there is a throwaway the run makes itself
   (openssl, in the same step) for the test-signed APKs, and it is deleted in that step */
ok(!/meridian-family|MF_KEY|secrets\./.test(wf) && (!/\.p12|KS_PASS/.test(wf) || (/openssl req -x509 -newkey/.test(wf) && /rm -rf "\$K"/.test(wf))),
  "no family key, password or secret in the workflow; only a throwaway key made and deleted in the run");
ok(/android:name="com\.meridian\.core\.data\.FamilyDataProvider"/.test(man) && /checkCallingOrSelfPermission\(PERM\)/.test(rd(core + "src/main/java/com/meridian/core/data/FamilyDataProvider.java")), "Core declares FamilyDataProvider and checks the family permission in call()");
ok(/"MeridianData"/.test(rd("shared/java/port/com/meridian/port/Port.java")), "the apps get MeridianData through Port.attach");
const ws = rd(core + "src/main/java/com/meridian/core/work/WorkService.java");
const wsDecl = man.slice(man.indexOf('android:name="com.meridian.core.work.WorkService"'), man.indexOf("</service>", man.indexOf('android:name="com.meridian.core.work.WorkService"')));
ok(/android:permission="com\.meridian\.permission\.CORE"/.test(wsDecl) && /foregroundServiceType="specialUse"/.test(wsDecl), "Core declares WorkService: family permission only, foreground (special use)");
ok(/android:name="com\.meridian\.core\.work\.TermuxDone"/.test(man) && /com\.termux\.permission\.RUN_COMMAND/.test(man) && /FOREGROUND_SERVICE_SPECIAL_USE/.test(man), "Core: Termux results receiver and the permissions it needs");
ok(["http", "shell", "termux", "watch", "cancel"].every(k => ws.indexOf('"' + k + '".equals(kind)') >= 0) && /Elev\.run\(/.test(ws) && !/new ProcessBuilder|Runtime\.getRuntime\(\)\.exec/.test(ws), "WorkService: http, shell, termux, watch, cancel; elevated commands only through Core's helper");
ok(/token\.equals\(r\.readLine\(\)\)/.test(ws) && /InetAddress\.getByName\("127\.0\.0\.1"\)/.test(ws), "streamed Termux jobs: local socket, only the job's own token is read");
ok(!/cmd game mode|power-saver|thermalservice override|lowRes|setFrameRate/.test(ws), "the profile watch applies only what the profile sets (the owner controls performance); reading thermals for tlm.phone is fine");
ok(/"MeridianWork"/.test(rd("shared/java/port/com/meridian/port/Port.java")) && /setClassName\("com\.meridian\.core", "com\.meridian\.core\.work\.WorkService"\)/.test(rd("shared/java/port/com/meridian/port/Work.java")), "the apps get MeridianWork through Port.attach, aimed at Core's WorkService");
/* 3.0.00: Chat is the one home for API platforms: its CloudGate (family permission checked in call()) answers the other apps */
const cg = rd("apps/chat/build-java/com/meridian/chat/CloudGate.java"), chatMan = rd("apps/chat/android/AndroidManifest.xml");
ok(/checkCallingOrSelfPermission\(PERM\)/.test(cg) && /Binder\.getCallingUid\(\) == Process\.myUid\(\)/.test(cg) && /android:authorities="com\.meridian\.chat\.cloud"[^>]*android:name="com\.meridian\.chat\.CloudGate"[^>]*FAMILY_RUN/.test(chatMan)
  && /"MeridianCloud"/.test(rd("shared/java/port/com/meridian/port/Port.java")) && !/getProviderKey|api-platforms/.test(rd("shared/java/port/com/meridian/port/Cloud.java")),
  "CloudGate: Chat's provider, family permission checked in call(), only Chat sets its seat; the apps' bridge never reads a key");
for (const app of ["chat", "gaming", "parallel", "nullcloud"]) ok(/<uses-permission android:name="com\.meridian\.permission\.CORE"/.test(rd("apps/" + app + "/android/AndroidManifest.xml")), app + ": holds the family permission for Core's work service");
const coreJava = walk(core + "src/main/java").filter(f => /\.(kt|java)$/.test(f));
ok(!coreJava.some(f => /ModelsScreen|HfController|ModelDownloader|\/model\//.test(f)) && !/com\.meridian\.core\.models|ModelProvider/.test(man), "Core has no models: no Models screen, model library, downloader or model provider");
ok(!/MODELS|class Model\b|val models/.test(rd(core + "src/main/java/app/meridian/core/state/CoreState.kt")) && !/getModels|reloadmodels/.test(ha), "Core's state and the 3D menu's Core screen carry no models");
ok(!/models/.test(rd("out/assets/hub/core.js")) && rd("out/assets/hub/core.js") === rd("apps/core/web/core.js"), "the Core screen in the 3D menu has no Models block (hub/ and kit/hubweb the same)");
const hs = rd("apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/HelperStarter.java");
ok(/for d in \/sys\/fs\/cgroup \/acct \/dev\/cg2_bpf/.test(hs) && !/cgroup\.procs 2>\/dev\/null; then echo \\"cgroup: left adbd group via \$d\\"; break;/.test(hs) && /trap '' HUP/.test(hs) && /setsid/.test(hs), "Core's helper leaves adbd's group in every hierarchy (no break), ignores HUP, own session: it keeps running when Wi-Fi goes off");
ok(/Helper stays without Wi-Fi/.test(ha) && /uid_2000\/pid_/.test(ha), "Core's self-test says whether the running helper would survive Wi-Fi off");
ok(/attempt == 0 && tryAttachSavedHelper\(\)/.test(rd("apps/core/android/elevation/src/main/java/com/meridian/core/elevation/Elevation.java")), "Reconnect first attaches to the running helper over its local socket, before any ADB");
const deck = rd("apps/chat/android/smali/com/meridian/shell/MainActivity$Deck.smali"), ac = method(deck, ".method public agentCancel(Ljava/lang/String;)V");
ok(!ex("apps/chat/android/lib") && ac.length && !ac.some(l => /llm\//.test(l)) && ac.some(l => /ParallelReply;->cancelAll\(\)V/.test(l)), "Chat: the old 12 MB in-process engine is gone (no native libraries) and Stop does not touch it");
ok(/meridian-family-243\.p12/.test(rd("tools/sign-all.sh")) && /apksign\.py/.test(rd("tools/sign-all.sh")), "tools/sign-all.sh signs with the family key in Termux");

if (process.env.ANDROID_JAR) {
  const w = fs.mkdtempSync(path.join(os.tmpdir(), "sa-"));
  let r = "ok";
  /* 3.0.30: the same sources tools/build-app.sh compiles for Gaming (the port package, CoreAsync, Gaming's own Java), found
     on disk rather than listed, so a new file (Port.java uses Crash, Cloud, Net, Web, Update, Lease ...) is never left out */
  const javaFiles = ["shared/java/port", "shared/java/coreasync", "apps/gaming/build-java"].flatMap(d => walk(d)).filter(f => /\.java$/.test(f)).map(f => path.join(ROOT, f));
  try { execFileSync("javac", ["-nowarn", "--release", "8", "-cp", process.env.ANDROID_JAR, "-d", w].concat(javaFiles), { stdio: "pipe" }); }
  catch (e) { r = String(e.stderr || e.message).slice(0, 300); }
  ok(r === "ok", "build-time Java compiles against android.jar", r);
  fs.rmSync(w, { recursive: true, force: true });
} else console.log("skip compile: set ANDROID_JAR to check the build-time Java");

console.log(fails ? fails + " FAILED" : "all ok");
process.exit(fails ? 1 : 0);

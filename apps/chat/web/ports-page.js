/* Meridian Chat 3.0.33: Tweaks › Ports. Every model port is its own pod in Termux, ~/.meridian/ports/<port>/:
     bin/        that port's own llama.cpp (llama-server, llama-bench; static, so two builds never share a .so). None: the
                 Termux package (or the family build, Tweaks › Build › Run my build) runs it, as before.
     build.json  where the build came from (folder, commit, when)
     env         that port's driver and switches (sourced after the family ones, so the port's own win): Android's driver,
                 or RADV for Xclipse through a Khronos loader kept in ~/.meridian/drivers (nothing installed globally, so the
                 other ports keep Android's driver)
   Roles (the model in each is the owner's choice):
     8080 Seat 1 · Master: the MoE or any model, real RAM; its file mapped (mmap), never locked
     8081 Seat 2 · Worker: Doctor, Fixer, code, Labs while it waits; the backup when Seat 1 is down
     8082 Seat 3: a helper or judge next to the search model
     8085 Search model: Core's embedding model (its starter reads this pod too)
   Live, per port, read from /proc (never estimated): the process, its memory in RAM (anonymous: KV and buffers) and mapped
   from the file (the weights), swap, and page reads from storage per second (on a MoE these are its experts coming in).
   chat.js llamaEnv(tu, port) adds the pod to every start of that port. */
(function (W) {
  "use strict";
  /* 3.0.33 role presets: where each seat runs on a 10-core Exynos with an Xclipse GPU (the S26: cores 6-9 are the big
     ones). A preset fills only what the model's own settings leave empty; the start script's CFG line shows the result.
     The search model (8085) has its own default in Core's starter: cores 0-5, 2 threads, CPU. */
  var ROLE = { 8080: { cores: "6-9", threads: 4 }, 8081: { cores: "2-5", threads: 4 }, 8082: { cores: "0-1", threads: 2 } };
  function role(port, raw, big) {
    var r = ROLE[port]; raw = raw || {}; if (!r || !big) return {};
    var out = {}; if (raw.cores === undefined || raw.cores === "") { out.cores = r.cores; if (raw.threads === undefined || raw.threads === "") out.threads = r.threads; }
    return out;
  }
  var PORTS = [
    { port: 8080, role: "master", t: "Seat 1 · Master", d: "The MoE or any model, in real RAM. Its file is mapped (mmap), never locked, so the experts stay in the file and come in as needed." },
    { port: 8081, role: "worker", t: "Seat 2 · Worker and backup", d: "Doctor, Fixer, code and Labs while it waits; Seat 1's backup when Seat 1 is down." },
    { port: 8082, role: "seat3", t: "Seat 3", d: "A helper or judge next to the search model." },
    { port: 8085, role: "embed", t: "Search model", d: "Core's embedding model; Core's starter uses this pod too." }
  ];
  var DRV = "$HOME/.meridian/drivers", RADV = DRV + "/radv-xclipse", KHR = DRV + "/khronos";
  var ui = { st: {}, prev: {}, busy: "", msg: "" };
  function e(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function known(p) { return PORTS.some(function (x) { return x.port === Number(p); }); }
  function dir(p) { return "$HOME/.meridian/ports/" + Number(p); }

  /* what every start of a port adds (chat.js llamaEnv): the pod's own binaries first on PATH, then its env */
  function env(port) {
    if (!known(port)) return "";
    var D = dir(port);
    return 'PD=' + D + '; if [ -x $PD/bin/llama-server ]; then export PATH="$PD/bin:$PATH"; fi; [ -f $PD/env ] && . $PD/env\n';
  }

  /* one read for all ports: binary, build, driver, and the running server's memory and page reads */
  function statusScript() {
    return PORTS.map(function (x) {
      var D = dir(x.port);
      return 'D=' + D + '; V=""; [ -x $D/bin/llama-server ] && V=$($D/bin/llama-server --version 2>&1 | grep -m1 -oE "version: [0-9]+ \\([0-9a-f]+\\)")\n'
        + 'B=$(tr -d "\\n" 2>/dev/null < $D/build.json); DR=$(sed -n "s/^# driver //p" $D/env 2>/dev/null | head -n 1)\n'
        + 'P=""; for p in $(pgrep -x llama-server); do tr "\\0" " " < /proc/$p/cmdline | grep -q -- "--port ' + x.port + ' " && P=$p; done\n'
        + 'R=""; [ -n "$P" ] && R=$(awk \'/^(RssAnon|RssFile|VmSwap):/ {printf "%s=%s ", $1, $2}\' /proc/$P/status; awk \'{print "majflt=" $12}\' /proc/$P/stat)\n'
        + 'echo "PORT|' + x.port + '|${V:-package}|${DR:-system}|${P:-}|$R|$B"';
    }).join("\n") + '\necho "TIME|$(date +%s)"';
  }
  function parse(out) {
    var t = 0, st = {};
    String(out || "").split("\n").forEach(function (l) {
      var f = l.split("|");
      if (f[0] === "TIME") t = Number(f[1]) || 0;
      if (f[0] !== "PORT") return;
      var mem = {}; String(f[5] || "").replace(/(\w+):?=(\d+)/g, function (_, k, v) { mem[k.replace(/:$/, "")] = Number(v); });
      var b = null; try { b = f.slice(6).join("|") ? JSON.parse(f.slice(6).join("|")) : null; } catch (x) { b = null; }
      st[f[1]] = { bin: f[2], driver: f[3], pid: f[4] ? Number(f[4]) : 0, anon: mem.RssAnon || 0, file: mem.RssFile || 0, swap: mem.VmSwap || 0, majflt: mem.majflt || 0, build: b };
    });
    Object.keys(st).forEach(function (p) {   /* page reads per second since the last read of the same process */
      var a = st[p], o = ui.prev[p];
      a.rate = o && o.pid === a.pid && t > o.t ? Math.max(0, Math.round((a.majflt - o.majflt) / (t - o.t))) : null;
      ui.prev[p] = { pid: a.pid, majflt: a.majflt, t: t };
    });
    return st;
  }

  /* the actions, each one Termux job that says what it did */
  function useBuild(port) {   /* the family build (Tweaks › Build) copied into this port's pod */
    var D = dir(port);
    return '[ -x $HOME/.meridian/bin/llama-server ] || { echo "NOBUILD"; exit 3; }\nmkdir -p ' + D + '/bin\n'
      + 'for f in $HOME/.meridian/bin/llama-*; do cp -f "$f" ' + D + '/bin/; done\n'
      + 'C=$(grep -m1 "^COMMIT" $HOME/.meridian/build/log 2>/dev/null | cut -d" " -f2)\n'
      + 'printf \'{"from":"Tweaks > Build","commit":"%s","at":%s}\' "${C:-unknown}" "$(date +%s)" > ' + D + '/build.json\n'
      + 'ldd ' + D + '/bin/llama-server 2>/dev/null | grep -q "libggml\\|libllama" && echo "SHARED this build needs its .so files: build it with Shared libraries off for a port"\n'
      + D + '/bin/llama-server --version 2>&1 | head -n 2; echo DONE';
  }
  function usePackage(port) { var D = dir(port); return 'rm -rf ' + D + '/bin ' + D + '/build.json; echo DONE'; }
  function useDriver(port, drv) {
    var D = dir(port);
    if (drv !== "radv") return 'mkdir -p ' + D + '; printf "# driver system\\n" > ' + D + '/env; echo DONE';
    return 'mkdir -p ' + D + ' ' + KHR + ' ' + RADV + '\n'
      /* the driver: the one Drivers › RADV unpacked, else the newest radv-xclipse*.zip in Download */
      + '[ -s ' + RADV + '/vulkan.radeon.so ] || { Z=$(ls -t /sdcard/Download/radv-xclipse*.zip /sdcard/Download/*/radv-xclipse*.zip 2>/dev/null | head -n 1); [ -n "$Z" ] || { echo "NODRIVER put radv-xclipse*.zip in Download"; exit 3; }; command -v unzip >/dev/null || pkg install -y unzip >/dev/null 2>&1; unzip -o -q "$Z" -d ' + RADV + '/x; S=$(find ' + RADV + '/x -name vulkan.radeon.so | head -n 1); [ -n "$S" ] && cp -f "$S" ' + RADV + '/; }\n'
      + '[ -s ' + RADV + '/vulkan.radeon.so ] || { echo "NODRIVER no vulkan.radeon.so in the zip"; exit 3; }\n'
      + 'printf \'{"file_format_version":"1.0.0","ICD":{"library_path":"%s","api_version":"1.4.0"}}\' "' + RADV + '/vulkan.radeon.so" > ' + RADV + '/radv_icd.json\n'
      /* the Khronos loader in its own folder (never installed over vulkan-loader-android, so the other ports keep Android's driver) */
      + '[ -e ' + KHR + '/libvulkan.so ] || { T=$(mktemp -d); (cd $T && apt download vulkan-loader-generic >/dev/null 2>&1 && dpkg -x vulkan-loader-generic*.deb x) && cp -a $T/x/data/data/com.termux/files/usr/lib/libvulkan.so* ' + KHR + '/; rm -rf $T; }\n'
      + '[ -e ' + KHR + '/libvulkan.so ] || { echo "NOLOADER apt download vulkan-loader-generic failed"; exit 3; }\n'
      + 'cat > ' + D + '/env <<\'ENV\'\n# driver radv\nexport LD_LIBRARY_PATH="' + KHR + '${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"\nexport VK_ICD_FILENAMES="' + RADV + '/radv_icd.json"\nENV\n'
      + '(. ' + D + '/env; command -v vulkaninfo >/dev/null && vulkaninfo --summary 2>/dev/null | grep -m2 -E "deviceName|driverName")\necho DONE';
  }

  function mb(kb) { return kb ? (kb / 1024 >= 1024 ? (kb / 1048576).toFixed(1) + " GB" : Math.round(kb / 1024) + " MB") : "0"; }
  function card() {
    var h = '<div class="x-card" id="ptcard"><div class="x-cardh"><b>Ports</b><span>Each port runs its own llama.cpp and driver, in its own folder</span></div>';
    PORTS.forEach(function (x) {
      var s = ui.st[x.port] || {}, b = s.build;
      var run = s.pid ? "running · pid " + s.pid : "not running";
      var live = s.pid ? "In RAM " + mb(s.anon) + " (KV and buffers) · mapped from the file " + mb(s.file) + (s.swap ? " · in swap " + mb(s.swap) : "") + (s.rate != null ? " · " + s.rate + " page reads/s from storage" : "") : "";
      h += '<div class="pt-p" data-ptport="' + x.port + '"><div class="pt-h"><b>' + x.port + ' · ' + e(x.t) + '</b><small>' + e(run) + '</small></div>'
        + '<p class="x-muted">' + e(x.d) + '</p>'
        + (ROLE[x.port] ? '<p class="x-muted">Role preset: cores ' + ROLE[x.port].cores + ', ' + ROLE[x.port].threads + ' threads (only when the model has none of its own)</p>' : '')
        + '<p class="x-muted">llama.cpp: ' + (s.bin && s.bin !== "package" ? "own build, " + e(s.bin) + (b && b.commit ? " · commit " + e(b.commit) : "") : "the Termux package (or Build › Run my build)") + ' · driver: ' + e(s.driver === "radv" ? "RADV" : "Android\'s") + '</p>'
        + (live ? '<p class="pt-live">' + e(live) + '</p>' : '')
        + '<div class="x-btns"><button type="button" class="x-btn ghost" data-ptact="build|' + x.port + '"' + (ui.busy ? " disabled" : "") + '>Use my build</button>'
        + '<button type="button" class="x-btn ghost" data-ptact="package|' + x.port + '"' + (ui.busy ? " disabled" : "") + '>Use the package</button>'
        + '<button type="button" class="x-btn ghost" data-ptact="' + (s.driver === "radv" ? "system" : "radv") + '|' + x.port + '"' + (ui.busy ? " disabled" : "") + '>' + (s.driver === "radv" ? "Android\'s driver" : "RADV driver") + '</button></div></div>';
    });
    h += '<div class="x-btns"><button type="button" class="x-btn" id="ptref"' + (ui.busy ? " disabled" : "") + '>' + (ui.busy ? e(ui.busy) : "Refresh") + '</button></div>'
      + (ui.msg ? '<pre class="tp-pre">' + e(ui.msg) + '</pre>' : '') + '<p class="x-muted">A change takes effect at the port\'s next start. Page reads per second need two Refreshes.</p></div>';
    return h;
  }
  function refresh(repaint) {
    if (typeof termuxRun !== "function") return;
    ui.busy = "Reading the ports…"; repaint && repaint();
    termuxRun(statusScript(), 20).then(function (r) { ui.st = parse(r.out); ui.busy = ""; repaint && repaint(); });
  }
  function wire(repaint) {
    if (!ui.read) { ui.read = true; refresh(repaint); }
    var rf = document.getElementById("ptref"); if (rf) rf.onclick = function () { refresh(repaint); };
    Array.prototype.forEach.call(document.querySelectorAll("[data-ptact]"), function (b) {
      b.onclick = function () {
        var a = b.getAttribute("data-ptact").split("|"), port = Number(a[1]);
        var sc = a[0] === "build" ? useBuild(port) : a[0] === "package" ? usePackage(port) : useDriver(port, a[0]);
        ui.busy = "Port " + port + "…"; ui.msg = ""; repaint();
        termuxRun(sc, a[0] === "radv" ? 120 : 30).then(function (r) {
          var o = String(r.out || "").trim();
          ui.msg = /NOBUILD/.test(o) ? "There is no build yet: Tweaks › Build › Build now first."
            : /NODRIVER|NOLOADER/.test(o) ? o.replace(/^(NODRIVER|NOLOADER) /m, "") : ("Port " + port + ": " + (o.replace(/\nDONE$/, "") || "done") + "\nIt takes effect at this port's next start.");
          ui.busy = ""; refresh(repaint);
        });
      };
    });
  }
  W.MeridianPorts = { PORTS: PORTS, ROLE: ROLE, role: role, env: env, statusScript: statusScript, parse: parse, useBuild: useBuild, usePackage: usePackage, useDriver: useDriver, card: card, wire: wire };
})(window);

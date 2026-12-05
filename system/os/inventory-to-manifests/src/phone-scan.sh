#!/data/data/com.termux/files/usr/bin/bash
# Meridian phone scan: what lives on the phone outside the repository, how it starts, what runs and what refers to what.
# Read-only: it changes nothing, moves nothing, deletes nothing.
#
#   bash system/os/inventory-to-manifests/src/phone-scan.sh
#
# Writes one text report to ~/.meridian/scan/scan-<time>.txt and a copy to /sdcard/Download/meridian-scan-<time>.txt
# (when shared storage is set up), ready to send. Secret files are never opened: any name with key, token, secret,
# password, .ssh, .gnupg, keystore or jks is listed by name only, and lines that look like keys are dropped.
#
# Sections: 1 home folders and sizes, 2 scripts and programs (newest first), 3 what starts by itself, 4 what runs now
# and which ports listen, 5 who refers to what (paths, ports, models, other scripts), 6 models, 7 files skipped as secret.
# Note: Android mounts storage without access times, so "last used" cannot be read; the newest change time is shown.
set -u
H="$HOME"
REPO_SKIP="300-foundation|Clean-Meridian|clean-meridian"
T=$(date +%Y%m%d-%H%M%S); OUTD="$H/.meridian/scan"; mkdir -p "$OUTD"; OUT="$OUTD/scan-$T.txt"
SECRET='(key|token|secret|passw|\.ssh|\.gnupg|keystore|\.jks|credential)'
is_secret() { printf '%s' "$1" | grep -qiE "$SECRET"; }
sec() { printf '\n==== %s ====\n' "$1"; }
# every file Meridian may have written by hand: scripts and programs, outside repositories, caches and models
list_scripts() {
  find "$H" -xdev \( -path "$H/.cache" -o -path "$H/.npm" -o -path "$H/.gradle" -o -path "*/node_modules" -o -path "*/.git" \
       -o -path "$H/models" -o -path "$H/.meridian/scan" -o -regex "$H/\($REPO_SKIP\).*" -o -path "*/__pycache__" -o -path "*/build-*" \) -prune -o \
       -type f \( -name '*.sh' -o -name '*.py' -o -name '*.js' -o -name '*.json' -o -name '*.conf' -o -name '*.service' -o -perm -u+x \) \
       -size -2M -print 2>/dev/null
}
{
echo "Meridian phone scan  $(date '+%Y-%m-%d %H:%M:%S')  $(getprop ro.product.model 2>/dev/null) Android $(getprop ro.build.version.release 2>/dev/null)"
echo "HOME $H"

sec "1 home folders (2 levels, largest first)"
du -h -d 2 "$H" 2>/dev/null | sort -rh | grep -vE "/\.cache|/\.npm|/node_modules" | head -n 60

sec "2 scripts and programs outside the repository (newest first: change date, size, path)"
SCRIPTS=$(list_scripts)
printf '%s\n' "$SCRIPTS" | while IFS= read -r f; do
  [ -n "$f" ] || continue
  is_secret "$f" && continue
  printf '%s  %8s  %s\n' "$(date -r "$f" '+%Y-%m-%d %H:%M' 2>/dev/null)" "$(stat -c %s "$f" 2>/dev/null)" "${f#$H/}"
done | sort -r | head -n 400

sec "3 what starts by itself"
echo "-- ~/.termux/boot (runs when the phone starts, with Termux:Boot)"
ls -la "$H/.termux/boot" 2>/dev/null || echo "(none)"
for f in "$H"/.termux/boot/*; do [ -f "$f" ] && { echo "--- $f"; grep -vE '^\s*#|^\s*$' "$f" | grep -viE "$SECRET" | head -n 40; }; done
for rc in .bashrc .bash_profile .profile .zshrc; do
  [ -f "$H/$rc" ] && { echo "-- ~/$rc (lines that start or call something)"; grep -nE 'meridian|llama|python|node|sh |bash |nohup|&$|termux|alias|export PATH|cd ' "$H/$rc" | grep -viE "$SECRET" | head -n 60; }
done
[ -f "$PREFIX/etc/bash.bashrc" ] && { echo "-- \$PREFIX/etc/bash.bashrc (meridian lines)"; grep -nE 'meridian|llama' "$PREFIX/etc/bash.bashrc" | head -n 20; }
echo "-- crontab"; crontab -l 2>/dev/null || echo "(none or cron not installed)"
echo "-- termux-services (runit)"; ls "$PREFIX/var/service" 2>/dev/null || echo "(none)"
echo "-- Termux:Widget shortcuts"; ls -la "$H/.shortcuts" "$H/.shortcuts/tasks" 2>/dev/null || echo "(none)"

sec "4 what runs now (Termux's own processes) and which ports listen"
ps -eo pid,etime,rss,args 2>/dev/null | grep -v " ps -eo" | head -n 80
echo "-- listening TCP ports"
if command -v ss >/dev/null 2>&1; then ss -ltnp 2>/dev/null | head -n 40
elif command -v netstat >/dev/null 2>&1; then netstat -ltnp 2>/dev/null | head -n 40
else echo "(no ss or netstat: pkg install iproute2)"; fi
echo "-- known model ports answering"
for p in 8080 8081 8082 8083 8085 8086 17331; do r=$(curl -s -m 1 "http://127.0.0.1:$p/health" 2>/dev/null | head -c 80); [ -n "$r" ] && echo "$p: $r"; done

sec "5 who refers to what (script -> path, port, model or other script)"
printf '%s\n' "$SCRIPTS" | grep -E '\.(sh|py|js|conf|service)$' | while IFS= read -r f; do
  [ -n "$f" ] || continue; is_secret "$f" && continue
  refs=$(grep -ohE "(~|\\\$HOME|/data/data/com\.termux/files/home)/[A-Za-z0-9._/-]+|127\.0\.0\.1:[0-9]{2,5}|localhost:[0-9]{2,5}|--port[ =][0-9]{2,5}|[A-Za-z0-9._-]+\.gguf|[A-Za-z0-9_-]+\.(sh|py)\b" "$f" 2>/dev/null \
         | grep -viE "$SECRET" | sort -u | head -n 25 | tr '\n' ' ')
  [ -n "$refs" ] && printf '%s -> %s\n' "${f#$H/}" "$refs"
done | head -n 400

sec "6 models"
find "$H" /sdcard/Download -xdev -name '*.gguf' 2>/dev/null | while IFS= read -r f; do printf '%6s MB  %s  %s\n' "$(( $(stat -c %s "$f" 2>/dev/null || echo 0) / 1048576 ))" "$(date -r "$f" '+%Y-%m-%d' 2>/dev/null)" "$f"; done | sort -k4 | head -n 120

sec "7 files skipped as secret (names only, never opened)"
find "$H" -xdev \( -path "*/node_modules" -o -path "*/.git" -o -path "$H/models" \) -prune -o -type f -print 2>/dev/null | grep -iE "$SECRET" | sed "s#^$H/#~/#" | head -n 80
} > "$OUT" 2>&1

# drop any line that still looks like a key or token (long base64 or hex runs)
sed -i -E '/[A-Za-z0-9+\/]{40,}={0,2}/d; /[0-9a-fA-F]{48,}/d' "$OUT"
echo "written: $OUT ($(wc -l < "$OUT") lines)"
if [ -d /sdcard/Download ] && cp "$OUT" "/sdcard/Download/meridian-scan-$T.txt" 2>/dev/null; then
  echo "copy for sending: /sdcard/Download/meridian-scan-$T.txt"
fi

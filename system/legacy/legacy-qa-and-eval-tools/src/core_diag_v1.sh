adb logcat -c
echo "OTVORI CORE SADA - 60 s"
sleep 60
{
adb shell top -b -n 1 | head -20
adb shell dumpsys gfxinfo com.meridian.core | grep -E "Total frames|Janky|50th|90th|99th"
adb shell dumpsys meminfo com.meridian.core | head -25
adb logcat -d | grep -iE "meridian|chromium|cr_|webview|sandboxed|renderer|died|ANR|lmkd|SIGSEGV|Console" | tail -150
} > /sdcard/Download/core_diag_v1.txt 2>&1
echo GOTOVO; wc -l /sdcard/Download/core_diag_v1.txt

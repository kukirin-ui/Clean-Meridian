#!/bin/sh
# Sys.read (shared/java/port/com/meridian/port/Sys.java) path rules on the JVM: only /proc/meminfo and /sys/, no "..",
# at most 8 KB, symlinks that leave /sys/ refused. Needs javac/java (JDK 17) and ANDROID_JAR (android.jar, compile classpath only).
set -e
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?set ANDROID_JAR to android.jar}"
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT
javac -nowarn --release 8 -cp "$ANDROID_JAR" -d "$W" shared/java/port/com/meridian/port/Sys.java tests/sysread/com/meridian/port/SysReadTest.java
java -cp "$W:$ANDROID_JAR" com.meridian.port.SysReadTest

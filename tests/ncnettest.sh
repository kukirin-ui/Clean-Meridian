#!/bin/sh
# NcNet.publicHost (apps/nullcloud/build-java/com/meridian/nullcloud/NcNet.java, audit R1) on the JVM: loopback, local
# network, link-local, unique-local, IPv4-mapped and numeric spellings are refused; public addresses pass. No network needed.
# Needs javac/java (JDK 17) and ANDROID_JAR (android.jar, compile classpath only).
set -e
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?set ANDROID_JAR to android.jar}"
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT
javac -nowarn --release 8 -cp "$ANDROID_JAR" -d "$W" shared/java/port/com/meridian/port/*.java apps/nullcloud/build-java/com/meridian/nullcloud/NcNet.java tests/ncnet/com/meridian/nullcloud/NcNetTest.java
java -cp "$W:$ANDROID_JAR" com.meridian.nullcloud.NcNetTest

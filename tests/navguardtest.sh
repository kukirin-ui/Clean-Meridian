#!/bin/sh
# NavGuard.decide and allowOpen/decideOpen (shared/java/port/com/meridian/port/NavGuard.java) on the JVM:
# file:///android_asset/ stays in the WebView, https:// and mailto: go outside, everything else is dropped; "..", %2e,
# backslashes, case and spaces. allowOpen (F-09, the open/openUrl bridges) keeps https://host and mailto:something; allowOpenOrPackage (Parallel) also allows a regex-valid package name.
# Needs javac/java (JDK 17) and ANDROID_JAR (android.jar, compile classpath only).
set -e
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?set ANDROID_JAR to android.jar}"
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT
javac -nowarn --release 8 -cp "$ANDROID_JAR" -d "$W" shared/java/port/com/meridian/port/NavGuard.java tests/navguard/com/meridian/port/NavGuardTest.java
java -cp "$W:$ANDROID_JAR" com.meridian.port.NavGuardTest

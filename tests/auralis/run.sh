#!/bin/sh
# Auralis's pure logic on real speech (see AuralisLogicTest.kt). Needs kotlinc and Kokoro (tools/voice/setup.sh).
#   sh tests/auralis/run.sh [dir-for-recordings]
set -e
cd "$(dirname "$0")/../.."
D=${1:-/tmp/aurtest}
A=apps/core/android/core/src/main/java/com/meridian/core/auralis
[ -f "$D/adam3.wav" ] || python3 tests/auralis/make_audio.py "$D"
O=$(mktemp -d)
kotlinc $A/Dsp.kt $A/SpeechGate.kt $A/Learning.kt tests/auralis/AuralisLogicTest.kt -d "$O" 2>&1 | grep -v "^warning" || true
kotlin -cp "$O" AuralisLogicTestKt "$D"

#!/bin/sh
# Auralis's pure logic, off the phone (needs kotlinc):
#   AuralisLogicTest  the ears (pitch, speech gate, quality gate, learning) on speech made with Kokoro (make_audio.py; KOKORO=the Kokoro folder)
#   LearnChecks       learning a word: each language's rules (every sound one Kokoro has), the recording gate, the comparison
#   AuralisWakeTest   which sentences are said to her (the wake word's rule), on what the recognizer really wrote
#   AuralisTextTest   text made sayable for the voice in Core; with Kokoro's word list (AURALIS_LEXICON=.../lexicon-us-en.txt)
#                     every word of real sentences is checked to be one the voice can say
#   sh tests/auralis/run.sh [dir-for-recordings]
set -e
cd "$(dirname "$0")/../.."
D=${1:-/tmp/aurtest}
A=apps/core/android/core/src/main/java/com/meridian/core/auralis
export JAVA_TOOL_OPTIONS="${JAVA_TOOL_OPTIONS:-} -Dfile.encoding=UTF-8 -Dsun.stdout.encoding=UTF-8"
O=$(mktemp -d)
kotlinc $A/Dsp.kt $A/SpeechGate.kt $A/Learning.kt $A/AuralisText.kt $A/AuralisLexicon.kt $A/AuralisAddress.kt $A/AuralisG2P.kt $A/AuralisMatch.kt tests/auralis/AuralisLearnTest.kt tests/auralis/AuralisLogicTest.kt tests/auralis/AuralisTextTest.kt tests/auralis/AuralisWakeTest.kt -d "$O" 2>&1 | grep -v "^warning" || true
kotlin -cp "$O" AuralisTextTestKt ${AURALIS_LEXICON:-}
kotlin -cp "$O" AuralisWakeTest
kotlin -cp "$O" LearnChecks ${KOKORO:+$KOKORO/tokens.txt}
[ -f "$D/adam3.wav" ] || python3 tests/auralis/make_audio.py "$D" "${KOKORO:?set KOKORO to the Kokoro folder}"
kotlin -cp "$O" AuralisLogicTestKt "$D"

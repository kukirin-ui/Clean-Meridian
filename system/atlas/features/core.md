# Features of Core (generated; do not edit)

Written by system/os/inventory-to-manifests/src/features.py from the app's web code. A name found in a file is
a lead, not proof of use. Which system a file belongs to is set by hand in the script.

## Systems

- Online model and cluster: meridian-net.js (shared)
- Knowledge and memory: hub-knowledge.js, meridian-card-outcomes.js, meridian-cards.js (shared), meridian-knowledge.js (shared), meridian-learn.js (shared), meridian-mem.js (shared)
- Assistant (Aurora) and voice: meridian-aurora.js (shared), meridian-voice-studio.js (shared), meridian-voice.js (shared)
- Health, care and maintenance: hub-care.js, hub-health.js, hub-setup.js, hub-startup.js, meridian-pulse.js (shared), meridian-report.js (shared), meridian-watch.js (shared)
- Links to Core and jobs: meridian-schema-runtime.js (shared)
- Security and identity: hub-identity.js, meridian-secrets.js (shared)
- Core hub: core.js, hub-helpers.js, hub-playbooks.js, hub.js
- App shell and look: hub-theme.js, theme-presets.js, mclock.js (shared), meridian-deck.js (shared), meridian-icons.js (shared), meridian-theme.js (shared), mfx-gl.js (shared), mfx-sound.js (shared), motion.js (shared)
- The app's page (index.html): index.html

## Native side (Android)

### apps/core/android/core/src/main/AndroidManifest.xml

- activity: com.meridian.hub.HubActivity
- activity: app.meridian.core.MainActivity
- activity: app.meridian.core.OpenPairing
- service: com.meridian.core.elevation.ElevationService
- provider: com.meridian.core.settings.FamilyPrefsProvider
- service: com.meridian.core.work.WorkService
- receiver: com.meridian.core.work.TermuxDone
- service: com.meridian.core.work.CoreVpn
- service: com.meridian.core.mind.Caretaker
- receiver: com.meridian.core.mind.CareAction
- service: com.meridian.core.mind.MindService
- receiver: com.meridian.core.work.GateAction
- provider: com.meridian.core.lang.LangProvider
- activity: com.meridian.core.auralis.AuralisStart
- service: com.meridian.core.auralis.AuralisService
- receiver: com.meridian.core.mind.RefreshReceiver
- service: com.meridian.hub.LearnDaily
- provider: com.meridian.core.data.FamilyDataProvider
- receiver: app.meridian.core.install.InstallStatusReceiver
- permissions (17): ACCESS_NETWORK_STATE, CHANGE_WIFI_MULTICAST_STATE, FOREGROUND_SERVICE, FOREGROUND_SERVICE_MICROPHONE, FOREGROUND_SERVICE_SPECIAL_USE, INTERNET, NEARBY_WIFI_DEVICES, PACKAGE_USAGE_STATS, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, RECORD_AUDIO, REQUEST_INSTALL_PACKAGES, VIBRATE, com.meridian.permission.CORE, com.meridian.permission.ELEVATION, com.meridian.permission.FAMILY_PREFS, com.termux.permission.RUN_COMMAND

### apps/core/android/elevation/src/main/AndroidManifest.xml


### apps/core/android/core/src/main/java/app/meridian/core/MainActivity.kt (192 lines)

- Methods (7): CoreApp, attachBaseContext, go, onCreate, onNewIntent, onResume, onWindowFocusChanged

### apps/core/android/core/src/main/java/app/meridian/core/bridge/CoreRuntime.kt (326 lines)

```text
CoreRuntime: Bridges Abc's Compose UI ([CoreState]) to the elevation engine, family prefs
provider and persisted activity log. Core has no models (2.5.0).
```

- Methods (24): appendLog, applyStart, approvePeerFingerprint, approvedPeerFingerprints, clearLog, contentUri, init, onForeground, openWirelessDebugging, peerMeshEnabled, peerMeshFingerprint, peerMeshLeader, peerMeshStatus, peerPing, persistLog, persistSettings, prefs, refreshConnectedApps, revokePeerFingerprint, setAppPriority, setPeerInferenceEnabled, setPeerMeshEnabled, startCore, stopCore

### apps/core/android/core/src/main/java/app/meridian/core/bridge/FamilyCenter.kt (511 lines)

```text
FamilyCenter: Installs the other Meridian apps as their own packages, then links them on request.
A link shares settings. It does not pull that app's screens into this one.
Nothing here runs until the user taps Download, Connect, Open, or Check for updates.
```

- Links (2): https://raw.githubusercontent.com/kukirin-ui/Meridian-Family/$BRANCH_REF/site/family.json, https://raw.githubusercontent.com/kukirin-ui/Meridian-Family/main/site/family.json
- Methods (12): checkForUpdate, connect, disconnectLink, dismissUpdate, download, init, linkedNames, onInstallStatus, open, prefetchCatalog, refreshInstalled, startUpdateDownload

### apps/core/android/core/src/main/java/app/meridian/core/family/FamilyLink.java (53 lines)

```text
FamilyLink: Link rules for the five separate Meridian apps.
Installing an app does not merge it into Core. Shared settings turn on only
after an explicit link, and only while that package is still installed.
```

- Methods (3): prefKey, presence, sharedStateActive

### apps/core/android/core/src/main/java/app/meridian/core/install/InstallStatusReceiver.kt (24 lines)

```text
InstallStatusReceiver: Receives PackageInstaller session results and forwards them to [FamilyCenter].
```

- Methods (1): onReceive

### apps/core/android/core/src/main/java/app/meridian/core/state/CoreState.kt (59 lines)

```text
CoreState: Shared UI state for Meridian Core. Persistence and providers are handled by
[app.meridian.core.bridge.CoreRuntime] — this object is the Compose-facing mirror.

Pairing: Wireless-debugging link. Home reads this instead of treating "paired" as "running". */
    var link by mutableStateOf(LinkSnapshot(LinkSnapshot.Phase.DISCONNECTED, null, null, false, false))
    /** True while the on-phone helper is answering. Wi-Fi can be off in this state. */
    var helperUp by mutableStateOf(false)
    val priorityNotes = mutableStateMapOf<String, String>()
    var priorityBusy by mutableStateOf<String?>(null)
    /** Set when a family app opened Core with ACTION_OPEN_PAIRING and this phone has never paired. */
    var openPairing by mutableStateOf(false)
    val connectedApps = mutableStateListOf<String>()
    val log = mutableStateListOf<LogEntry>()

    var language by mutableStateOf(Language.EN)
    var theme by mutableStateOf(ThemeMode.DARK)
    var reduceMotion by mutableStateOf(false)
    var haptics by mutableStateOf(true)
    var textSize by mutableStateOf(TextSizeLevel.DEFAULT)
    var highContrast by mutableStateOf(false)
    var phoneFamily by mutableStateOf(detectPhoneFamily())
}

/**
Bridge to the real ADB pairing layer.
Invokes [done] on the main thread with true when the 6-digit code pairs.
```

- Methods (1): detectPhoneFamily

### apps/core/android/core/src/main/java/app/meridian/core/state/LinkMachine.java (127 lines)

```text
LinkMachine: Pure connection state machine for Meridian Core.

Disconnected → Pairing → Connecting → Connected → Reconnecting → Error.
An already-paired phone never has to walk the setup guide again: a drop
returns to Disconnected, and Start reconnects.
```

- Methods (7): Decision, initial, onDisconnect, onElevation, onPairStarted, onProbeStarted, onStart

### apps/core/android/core/src/main/java/app/meridian/core/state/LinkSnapshot.java (49 lines)

```text
LinkSnapshot: Immutable connection snapshot. A new instance is published on every transition.
```

- Methods (2): LinkSnapshot, with

### apps/core/android/core/src/main/java/app/meridian/core/ui/components/Components.kt (288 lines)

- Methods (11): ChoiceRow, ConfirmDialog, CoreNav, GlowBackground, LabeledValue, MButton, MCard, MLogo, ProgressDots, SubHeader, ToggleRow

### apps/core/android/core/src/main/java/app/meridian/core/ui/screens/AboutScreen.kt (84 lines)

- Methods (1): AboutScreen

### apps/core/android/core/src/main/java/app/meridian/core/ui/screens/HomeScreen.kt (314 lines)

- Methods (1): HomeScreen

### apps/core/android/core/src/main/java/app/meridian/core/ui/screens/LogScreen.kt (75 lines)

- Methods (1): LogScreen

### apps/core/android/core/src/main/java/app/meridian/core/ui/screens/SettingsScreen.kt (188 lines)

- Methods (1): SettingsScreen

### apps/core/android/core/src/main/java/app/meridian/core/ui/screens/SetupScreen.kt (291 lines)

- Methods (1): SetupScreen

### apps/core/android/core/src/main/java/app/meridian/core/ui/screens/UpdateSheet.kt (111 lines)

- Methods (1): UpdateSheet

### apps/core/android/core/src/main/java/app/meridian/core/ui/theme/Theme.kt (117 lines)

```text
CoreColors: Glass panels on the night, white type, the Meridian accent.
```

- Methods (1): MeridianCoreTheme

### apps/core/android/core/src/main/java/app/meridian/core/update/ReleasePolicy.java (67 lines)

```text
ReleasePolicy: Version and hash rules shared by the manual update button and family installs.
```

- Methods (7): formatSize, isNewer, normalizeHex, sha256File, sha256FileMatches, sha256Hex, sha256Matches

### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/FeatureConfig.kt (12 lines)

- Methods (1): getFeatureConfig

### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/HomophoneReplacerConfig.kt (8 lines)


### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/KeywordSpotter.kt (160 lines)

```text
Copyright (c)  2024  Xiaomi Corporation
```

- Links (3): https://k2-fsa.github.io/sherpa/onnx/kws/pretrained_models/index.html, https://www.modelscope.cn/models/pkufool/sherpa-onnx-kws-zipformer-gigaspeech-3.3M-2024-01-01/summary, https://www.modelscope.cn/models/pkufool/sherpa-onnx-kws-zipformer-wenetspeech-3.3M-2024-01-01/summary
- Methods (9): createStream, decode, getKeywordsFile, getKwsModelConfig, getResult, isReady, release, reset, toString

### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/OnlineRecognizer.kt (800 lines)

- Links (10): https://github.com/k2-fsa/icefall/blob/master/icefall/rnn_lm/train.py, https://huggingface.co/csukuangfj/sherpa-onnx-streaming-paraformer-bilingual-zh-en, https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-bilingual-zh-en-2023-02-20, https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-en-2023-06-26, https://huggingface.co/pkufool/icefall-asr-zipformer-streaming-wenetspeech-20230615, https://huggingface.co/shaojieli/sherpa-onnx-streaming-zipformer-fr-2023-04-14, https://k2-fsa.github.io/sherpa/onnx/pretrained_models/index.html, https://k2-fsa.github.io/sherpa/onnx/pretrained_models/lstm-transducer-models.html#csukuangfj-sherpa-onnx-lstm-en-2023-02-17-english, https://k2-fsa.github.io/sherpa/onnx/pretrained_models/lstm-transducer-models.html#csukuangfj-sherpa-onnx-lstm-zh-2023-02-20-chinese, https://k2-fsa.github.io/sherpa/onnx/pretrained_models/zipformer-transducer-models.html#sherpa-onnx-streaming-zipformer-bilingual-zh-en-2023-02-20-bilingual-chinese-english
- Methods (10): createStream, decode, getEndpointConfig, getModelConfig, getOnlineLMConfig, getResult, isEndpoint, isReady, release, reset

### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/OnlineStream.kt (47 lines)

- Methods (6): acceptWaveform, getOption, inputFinished, release, setOption, use

### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/QnnConfig.kt (9 lines)


### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/Tts.kt (501 lines)

```text
Copyright (c)  2023  Xiaomi Corporation

OfflineTtsPocketModelConfig: Configuration for Pocket TTS models.

See https://k2-fsa.github.io/sherpa/onnx/tts/pocket/index.html for details.

@property lmFlow Path to the LM flow model (.onnx)
@property lmMain Path to the LM main model (.onnx)
@property encoder Path to the encoder model (.onnx)
@property decoder Path to the decoder model (.onnx)
@property textConditioner Path to the text conditioner model (.onnx)
@property vocabJson Path to vocabulary JSON file
@property tokenScoresJson Path to token scores JSON file
```

- Links (2): https://k2-fsa.github.io/sherpa/onnx/tts/pocket/index.html, https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/index.html
- Methods (12): allocate, free, generate, generateWithCallback, generateWithConfig, generateWithConfigAndCallback, getOfflineTtsConfig, lang, numSpeakers, release, sampleRate, save

### apps/core/android/core/src/main/java/com/k2fsa/sherpa/onnx/Vad.kt (153 lines)

```text
Copyright (c)  2023  Xiaomi Corporation
```

- Links (2): https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx, https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/ten-vad.onnx
- Methods (11): acceptWaveform, clear, compute, empty, flush, front, getVadModelConfig, isSpeechDetected, pop, release, reset

### apps/core/android/core/src/main/java/com/meridian/core/auralis/Auralis.kt (107 lines)

- Methods (3): handle, put, state

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisAddress.kt (34 lines)

- Methods (5): addressed, alone, begins, lev, near

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisEars.kt (136 lines)

- Methods (6): attach, detach, load, reopen, stateJson, unload

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisG2P.kt (86 lines)

- Methods (5): add, stressed, stresses, syllables, ways

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisKeep.kt (61 lines)


### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisLexicon.kt (70 lines)

- Methods (9): base, has, inflect, ipaTokens, load, missingForms, ok, sayable, sounds

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisMatch.kt (112 lines)

- Methods (7): dtw, hz, logmel, mel, quality, to16k, trim

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisModels.kt (180 lines)

- Links (7): https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$ASR.tar.bz2, https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx, https://github.com/k2-fsa/sherpa-onnx/releases/download/kws-models/$KWS.tar.bz2, https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/$KOKORO.tar.bz2, https://huggingface.co/csukuangfj/$ASR/resolve/main/, https://huggingface.co/csukuangfj/$KOKORO/resolve/main/, https://huggingface.co/csukuangfj/$KWS/resolve/main/
- Methods (6): delete, dir, download, file, ready, state

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisService.kt (210 lines)

- Methods (12): applyLearned, finishSession, onBind, onCreate, onDestroy, onStartCommand, publish, releasePtt, running, stateJson, stopAll, turnLearning

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisStart.kt (28 lines)

- Methods (2): onCreate, onRequestPermissionsResult

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisStore.kt (52 lines)

- Methods (4): ledgerJson, load, profileJson, save

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisText.kt (109 lines)

- Methods (6): normalise, number, ordinal, sayable, split, year

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisVoice.kt (310 lines)

- Methods (15): changed, hush, init, interrupts, keep, learnArm, learnStop, playHeard, preview, ready, release, say, setInterrupts, soundsOf, state

### apps/core/android/core/src/main/java/com/meridian/core/auralis/AuralisWake.kt (94 lines)

- Methods (9): addressed, alone, attach, detach, high, load, on, set, unload

### apps/core/android/core/src/main/java/com/meridian/core/auralis/Dsp.kt (178 lines)

```text
Frame: one frame's measurements (20 ms at 16 kHz). pitchHz is null where the frame is not voiced

Yin: YIN (de Cheveigné and Kawahara, 2002), for speech: 65 to 450 Hz. Allocates once per estimator, not per frame

Spectrum: x holds at least window + tauMax samples; returns (Hz, confidence) or (null, 0) */
    fun estimate(x: FloatArray, from: Int = 0): Pair<Float?, Float> {
        if (x.size - from < window + tauMax) return null to 0f
        for (tau in 1..tauMax) {
            var s = 0.0
            for (i in 0 until window) { val v = x[from + i] - x[from + i + tau]; s += v * v }
            d[tau] = s
        }
        cm[0] = 1.0
        var run = 0.0
        for (tau in 1..tauMax) { run += d[tau]; cm[tau] = if (run > 1e-12) d[tau] * tau / run else 1.0 }
        var tau = tauMin
        while (tau <= tauMax && cm[tau] >= threshold) tau++
        if (tau > tauMax) {
            /* no dip below the threshold: the deepest one, if it is still clearly periodic (YIN's own fallback) */
            tau = tauMin
            for (t2 in tauMin..tauMax) if (cm[t2] < cm[tau]) tau = t2
            if (cm[tau] >= 0.35) return null to 0f
        } else while (tau + 1 <= tauMax && cm[tau + 1] < cm[tau]) tau++
        var t = tau.toDouble()
        if (tau in 2 until tauMax) {
            val a = cm[tau - 1]; val b = cm[tau]; val c = cm[tau + 1]; val den = a - 2 * b + c
            if (abs(den) > 1e-9) t = tau + 0.5 * (a - c) / den
        }
        val hz = (rate / t).toFloat()
        return if (hz in fmin..fmax) hz to (1f - cm[tau].toFloat()).coerceIn(0f, 1f) else null to 0f
    }

    val needs: Int get() = window + tauMax
}

/** radix-2 FFT magnitudes with a Hann window; one instance per size, reused

Analyzer: windowed: false when the caller already windowed the samples (Auralis's log-mel) */
    fun analyze(x: FloatArray, from: Int = 0, windowed: Boolean = true): Spectrum {
        for (i in 0 until n) { re[i] = (if (from + i < x.size) x[from + i] else 0f) * (if (windowed) hann[i] else 1.0); im[i] = 0.0 }
        var j = 0
        for (i in 1 until n) { var bit = n shr 1; while (j and bit != 0) { j = j xor bit; bit = bit shr 1 }; j = j xor bit
            if (i < j) { val t = re[i]; re[i] = re[j]; re[j] = t } }
        var len = 2
        while (len <= n) {
            val ang = -2 * PI / len; val wr = cos(ang); val wi = sin(ang)
            var i = 0
            while (i < n) {
                var cr = 1.0; var ci = 0.0
                for (k in 0 until len / 2) {
                    val ur = re[i + k]; val ui = im[i + k]
                    val vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci
                    val vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr
                    re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi
                    val nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr
                }
                i += len
            }
            len = len shl 1
        }
        for (k in 0 until n / 2) mags[k] = sqrt(re[k] * re[k] + im[k] * im[k])
        return this
    }

    fun centroid(rate: Int): Float? {
        var tot = 0.0; var w = 0.0
        for (k in 1 until n / 2) { tot += mags[k]; w += mags[k] * k * rate.toDouble() / n }
        return if (tot > 1e-9) (w / tot).toFloat() else null
    }

    /** spectral flatness (geometric over arithmetic mean): near 1 for noise, near 0 for a voice's harmonics */
    fun flatness(): Float? {
        var lg = 0.0; var ar = 0.0; var c = 0
        for (k in 1 until n / 2) { val p = mags[k] * mags[k] + 1e-12; lg += ln(p); ar += p; c++ }
        if (c == 0 || ar <= 0) return null
        return (kotlin.math.exp(lg / c) / (ar / c)).toFloat().coerceIn(0f, 1f)
    }
}

/**
The analyzer: cheap measurements on every frame, the pitch every second frame, the spectrum every fourth.
It keeps the last samples so the pitch can look back over its whole window.

InputGain: semitones relative to 100 Hz: pitch compared on the scale the ear uses, not in raw Hz */
fun semitones(hz: Float): Float = (12.0 * ln(hz / 100.0) / ln(2.0)).toFloat()

/**
3.0.10: the microphone brought to a speaking level. Android's call-quality capture (echo canceller and noise
suppressor) can hand Core speech at -50 dB and quieter on some phones, under the speech gate's floor: nothing was
heard, the wake word and the recognizer got almost silence. The gain follows the loudest recent sound: down at once
when something is loud (no clipping on a shout), back up slowly (about 1 dB a second) while it is quiet, never more
than maxGain (+20 dB) and never below 1 (a loud phone is not turned down). Speech then reaches about target.
```

- Methods (6): analyze, apply, centroid, estimate, flatness, semitones

### apps/core/android/core/src/main/java/com/meridian/core/auralis/EarsKeep.java (40 lines)

```text
EarsKeep: 3.0.15: Aurora's ears stay on across updates, reboots and Android stopping Core. Pure (no Android): EarsKeepTest checks it.

Why: before this, listening (and with it the wake word "Aurora") was on only from the moment you tapped Start listening
until Core's process ended. Every update of Core ends that process, so after each update she no longer heard her name,
and nothing turned her ears back on. Now Core remembers that you want her to listen ("wanted", until you tap Stop) and
turns the ears back on as soon as Android allows it.

What Android allows (Android 14+, also Android 17 / One UI 9): a microphone foreground service may start only while the
app has a visible screen, or from one of the documented exemptions; never from BOOT_COMPLETED or MY_PACKAGE_REPLACED.
The exemptions used here: a tap on Core's own notification, and a PendingIntent sent by another (visible) family app.
  START    Core is in front (or a family app in front sends Core's PendingIntent): start now
  NOTIFY   Core is in the background (after an update or a reboot): show a quiet notification, a tap turns them on
  NONE     you did not ask her to listen, they are already on, or the microphone is not allowed (only you can allow it)
```

- Methods (2): decide, why

### apps/core/android/core/src/main/java/com/meridian/core/auralis/Learning.kt (222 lines)

```text
TurnSummary: the measurements of one turn

class: what one turn says about how you speak; the gate decides whether it counts */
    fun summarise(t: SpeechGate.Turn, floor: Float, echo: Boolean = false, routeChanged: Boolean = false): TurnSummary {
        val fr = t.frames
        val voiced = fr.filter { it.pitchHz != null && it.pitchConf > 0.5f }
        val vr = if (fr.isEmpty()) 0f else voiced.size.toFloat() / fr.size
        val st = voiced.map { semitones(it.pitchHz!!) }
        val p10 = quantile(st, 0.1f); val p90 = quantile(st, 0.9f)
        val speech = fr.filter { it.rms > floor * 2 }
        val level = median(speech.map { db(it.rms) }) ?: db(0f)
        val snr = level - db(floor)
        val clip = if (fr.isEmpty()) 0f else fr.count { it.clipped > 0.002f }.toFloat() / fr.size
        /* syllables: peaks in the loudness of voiced stretches, at least 100 ms apart */
        var peaks = 0; var last = -10_000L
        for (i in 1 until fr.size - 1) {
            val a = fr[i - 1].rms; val b = fr[i].rms; val c = fr[i + 1].rms
            if (b > a && b >= c && b > floor * 4 && fr[i].pitchHz != null && fr[i].atMs - last >= 100) { peaks++; last = fr[i].atMs }
        }
        val voicedS = voiced.size * 0.02f
        val rate = if (voicedS > 0.4f) peaks / (t.ms / 1000f) else null
        val reasons = ArrayList<String>()
        if (t.ms < 600) reasons += "TOO_SHORT"
        if (snr < 12f) reasons += "LOW_SNR"
        if (clip > 0.01f) reasons += "CLIPPED"
        if (vr < 0.15f) reasons += "LOW_VOICED_RATIO"
        if (p10 != null && p90 != null && p90 - p10 > 14f) reasons += "PITCH_UNSTABLE"
        if (echo) reasons += "ECHO_CONTAMINATED"
        if (routeChanged) reasons += "ROUTE_CHANGED"
        val decision = when {
            "CLIPPED" in reasons || "ECHO_CONTAMINATED" in reasons || "ROUTE_CHANGED" in reasons -> Decision.REJECT   /* the sound itself is wrong */
            reasons.isNotEmpty() -> Decision.HOLD
            else -> Decision.ACCEPT
        }
        return TurnSummary(t.startMs, t.ms, vr, median(st), if (p10 != null && p90 != null) p90 - p10 else null, level, snr, clip, rate,
            median(fr.mapNotNull { it.centroidHz }), t.pausesMs, decision, reasons)
    }
}

/** the features learning keeps; each has a unit and is compared in that unit

Profile: a snapshot of what Auralis knows; a revision is one of these, kept so you can go back
```

- Methods (11): approve, finishSession, mad, median, observe, proposals, quantile, reset, restore, rollback, summarise

### apps/core/android/core/src/main/java/com/meridian/core/auralis/SpeechGate.kt (79 lines)

```text
Turn: one turn of speech: its frames, the pauses inside it
```

- Methods (2): feed, flush

### apps/core/android/core/src/main/java/com/meridian/core/bridge/ActivityLogStore.java (80 lines)

```text
ActivityLogStore: Persisted activity log shown in the UI and available to Core itself.
```

- Methods (5): ActivityLogStore, Entry, clear, load, save

### apps/core/android/core/src/main/java/com/meridian/core/bridge/CoreApp.java (16 lines)

```text
CoreApp: Application entry: loads persisted Core state and wires elevation.
```


### apps/core/android/core/src/main/java/com/meridian/core/data/FamilyDataProvider.java (277 lines)

```text
FamilyDataProvider: 2.5.0: the family's shared data, owned by Meridian Core (content://com.meridian.core.data). Only apps signed with the family key
(holding com.meridian.permission.FAMILY_PREFS) can use it; call() checks that itself, because Android does not for call().

One table of (namespace, key, value, time). Used through ContentResolver.call(uri, method, namespace, extras):
  get   {k}        -> {v}            the value, or no "v"
  put   {k, v}     -> {ok}
  del   {k}        -> {ok}
  list  -          -> {v: JSON}      {key: value} of the namespace, newest first
  add   {v}        -> {k}            a new entry with a time key (inbox entries); the namespace keeps the newest 100
  clear -          -> {ok}
  since {k: cursor} -> {v: JSON}     2026-11-16: the rows of the namespace written after the cursor ("t|key", "" for all), oldest
                                     first: {rows:[{k,v,t}], next, more}. One answer stays under SINCE_BUDGET characters (Android's
                                     Binder limit is about 1 MB a call); "more" means call again with "next".
  putif {k, v, t}  -> {ok, t} | {conflict, v, t}   2026-11-16: write only when the row's time is still t ("0": the row must not
                                     exist), so two apps never overwrite each other's change unseen; on a conflict the current
                                     row comes back to be merged.
Row times only grow (tick()), so "since" never misses a row written in the same millisecond.
Each change notifies content://com.meridian.core.data/<namespace>, so an open app sees it at once (no polling).
Ports (suite plan, Phase B): namespaces "port.<name>" are the family's typed ports, declared in docs/ports.json and checked
by PortRules before every write. Plain put/del/putif/add/clear on them is refused; they take:
  pub  {v}  -> {ok, seq} | {err}   tlm and prm ports, the owner only: replaces the value
  pub  {k,v} -> {ok, seq} | {err}  keyed ports (one entry per job id), the owner only: replaces entry k; newest 100 kept
  send {v}  -> {ok, seq} | {err}   cmd ports, any family app: one more entry (newest 100 kept)
  log  {v}  -> {ok, seq} | {err}   evr ports, any family app: one more entry (newest 100 kept)
  take {k}  -> {ok} | {err}        cmd ports, the owner only: removes entry k after reading it ("" or none: all of them)
The stored value is {seq, at, from, data}; seq only grows per port, "from" is the app Android says is calling.
Namespaces in use: brain (Chat's current model), learned (learned cards), commands (each app's published commands),
inbox.<app> (results and notes for that app).
2026-11-17: methods "lib.put", "lib.search", "lib.get", "lib.stats" are the family's fix library (LibStore, its own database);
the namespace is not used for them. They go there before any namespace rule, with the caller Android reported.
```

- Methods (8): call, handle, portData, publish, read, tick, values, write

### apps/core/android/core/src/main/java/com/meridian/core/data/LearnDups.java (82 lines)

```text
LearnDups: 2026-11-16: how many pairs of learned cards look alike but are not the same card, for Core's daily notice. The same rule as
duplicates() in shared/web/meridian-learn.js (word cover of 0.75 or more on title, intent and keywords; different fingerprints;
not a pair the owner kept apart), written again in Java so the count needs no web page. tests/learndups.js runs both on the same
cards and compares them. Plain Java: no Android classes, so the test runs on any JVM.
```

- Methods (1): count

### apps/core/android/core/src/main/java/com/meridian/core/data/LibCards.java (552 lines)

```text
LibCards: The rules of the family's fix library (Core owns it; LibStore keeps it in SQLite). Plain Java, no Android classes, so the JVM
test runs it as it is. Card shape (docs: gen-contract, window.MeridianLibrary):
  { id, kind: "fix", tier, lang, error: { signature, text }, wrong, fixed, file, line, lines, test: { cmd, hash },
    tools: { name: version }, source, app, at }   plus Core's own: count, first
Core decides here, never the app: what a valid card is (size limits per field, so one bad writer cannot fill the store or
a Binder answer), which cards are the same (lang + error signature + hash of the fixed text), and how two of them merge.
2.6.31, lessons: kind "lesson" is a change a model tried that the Sandbox ran and refused (tier "failed"):
  { kind: "lesson", tier: "failed", lang, error: { signature, text }, wrong, tried, file, line, outcome, by, view, source }
outcome: "output" (ran, printed something else), "crash", "build" (did not build or parse) or "timeout"; by: which model
line tried it; view: what the debugger saw when that attempt ran. The same lesson is lang + signature + wrong + tried.
A lesson never stands against a proven fix: one whose tried text is a fix's fixed text for the same error is refused,
and a fix that arrives later retires the lessons it contradicts (LibStore). Contradiction key: lang + signature +
the changed text (fixed for a fix, tried for a lesson), see ckey().
```

- Methods (20): check, idOf, json, keepLink, keepTitle, keepTrust, key, knowledge, knowledgeResult, libraryTarget, match, mayWrite, merge, mergeKnowledge, recoverTarget, retrievalTrust, sameLibraryCard, score, shownTrust, terms

### apps/core/android/core/src/main/java/com/meridian/core/data/LibStore.java (251 lines)

```text
LibStore: The family's fix library, kept by Core (generator plan). FamilyDataProvider hands it every method that starts with "lib.":
  lib.put    {v: card JSON}                 -> {v: {ok, id, merged, retired?}}  chat, parallel, nullcloud only
  lib.search {v: {q, lang, limit, kind}}    -> {v: {ok, cards: [...]}}    any family app; kind "fix" (default) or "lesson"
  lib.get    {v: {id}} (or {k: id})         -> {v: {ok, card}}            any family app
  lib.stats  -                              -> {v: {ok, total, byLang, bySource, byKind, byOutcome}}  (total, byLang, bySource: fixes)
A refusal is {v: {ok: false, why}}. The rules (what a card is, which cards are the same, how they merge, how hits rank) are in
LibCards; this class only stores and finds, and keeps proven fixes and lessons from contradicting each other (2.6.31):
a lesson whose tried text is a stored fix's fixed text for the same error is refused, and a fix retires such lessons.
Older apps never see a lesson: search without kind returns fixes only.
3.0.00 one library: the cards live in Core's Mind (meridian-mind.db, tables lib_cards and lib_fts, FTS5 on the SQLite
compiled into Core), next to everything else the suite knows, and the mirror shows them to every app. The rules did not
move: LibCards still decides what a card is, which cards are the same, how they merge and how hits rank. The old
family-library.db is read once (Library.migrate) and kept as a backup.
```

- Methods (1): handle

### apps/core/android/core/src/main/java/com/meridian/core/data/PortRules.java (208 lines)

```text
PortRules: The port rules Core enforces (suite plan, Phase B). Plain Java, no Android: the JVM tests run it as it is.

Every write to a port (namespace "port.<name>" in FamilyDataProvider) is checked here first:
  - the port is declared in docs/ports.json (compiled into Ports.java by tools/genports.py)
  - the calling app may write it: the owner for tlm/prm ports, any family app for cmd (send) and evr (log),
    only the owner may clear its own cmd port (take)
  - the value is JSON and matches the port's schema (type, required, properties, enum, minimum, maximum, maxLength, items)
  - it is at most the port's maxBytes long (MAX_BYTES unless the topology says otherwise)
  - a keyed port is written one entry per key (a job id): Core checks the key with checkKey
Android tells Core which package is calling (ContentProvider.getCallingPackage), so an app cannot write as another.
```

- Methods (13): appOf, check, checkKey, declared, envelope, keyed, maxBytes, ownerOf, parse, pkgOf, seqOf, topo, typeOf

### apps/core/android/core/src/main/java/com/meridian/core/data/Ports.java (54 lines)

```text
Ports: Generated by tools/genports.py from docs/ports.json. Do not edit; run the tool.
```

- Typed ports (20): cap.now, evr.adapter, evr.beat, evr.log, evr.outcome, prm.doctor, prm.engine, prm.games, prm.premium, prm.suite, prm.theme, tlm.beat, tlm.care, tlm.health, tlm.mem, tlm.mind, tlm.phone, tlm.roster, tlm.trust, tlm.watch

### apps/core/android/core/src/main/java/com/meridian/core/lang/Bergamot.java (36 lines)

```text
Bergamot: 3.0.00: the native engine of Core · Translator (libmeridian_lang.so: Mozilla's Bergamot, the engine inside Firefox
Translations; built by tools/translator/build.sh). Used only in Core's ":lang" process, by LangProvider, so a fault in
the engine ends that process and never Core itself. arm64-v8a phones only.
```


### apps/core/android/core/src/main/java/com/meridian/core/lang/Lang.java (158 lines)

```text
Lang: 3.0.00: Core · Translator, the sixth model-free helper (switch: Core › Settings › Helpers, "translator", off until the owner
turns it on). The family's models speak English only; this helper turns the owner's Croatian into English before a model
reads it and the model's English back into Croatian after, so no model has to carry Croatian.

  1. the glossary (assets/lang/glossary.tsv): fixed phrases, exact, the same every time
  2. LangText.protect: code, commands, paths, URLs, flags, card ids, OPEN_APP and LEARN_CARD never reach the engine
  3. Mozilla's Bergamot engine (Firefox Translations), on this phone, in Core's own ":lang" process (LangProvider);
     the Croatian pack (LangPack, Mozilla's MPL-2.0 models, about 30 MB) is downloaded once on the owner's tap
  4. LangText.restore: a placeholder the engine lost makes the answer ok:false with the original text (C8: nothing
     damaged is shown as translated)
No Google service and no account: the pack comes from GitHub, pinned to its checksums, and the text never leaves the phone.

Methods (FamilyDataProvider "lang.*", Data.lang(op, json) in every app, HubData.lang on Core's page); answer {ok, ...}:
  lang.status    {}                         -> {ok, on, pack:"ready|missing|downloading|failed", done?, total?, why?, glossary}
  lang.prepare   {}                         -> starts the Croatian pack download (Core's internet switches apply)
  lang.translate {text, to:"en"|"hr", from?} -> {ok, text, engine:"glossary|bergamot|same", kept} or {ok:false, why, text:original}
  lang.detect    {text}                     -> {ok, lang:"hr"|"en"}
Nothing it translates is stored; it never writes knowledge (C2, C3).
```

- Links (1): https://github.com/
- Methods (1): handle

### apps/core/android/core/src/main/java/com/meridian/core/lang/LangPack.java (207 lines)

```text
LangPack: 3.0.00: the Croatian pack of Core · Translator: Mozilla's "tiny" Croatian <-> English models from
github.com/mozilla/firefox-translations-models (MPL-2.0), pinned to one commit and to the SHA-256 of every file, so
Core takes exactly these bytes or nothing. About 30 MB to download, about 45 MB on the phone, in Core's own files.

The files are Git LFS objects: GitHub's LFS API gives the download address, media.githubusercontent.com is the second
way. Each file is checked (size and SHA-256 of the .gz) before it is unpacked; a pair is "ready" only when all its
files are, and a marker file says so. Nothing else on the phone is touched.

Progress: pair, file (.gz in the repository), SHA-256 of the .gz, its size */
    static final String[][] FILES = {
        { "hren", "model.hren.intgemm.alphas.bin", "b0c1857d701bca4c42d8daa8debf4fa93bbc1ab0fc5618330c351cb46c3636d5", "13050395" },
        { "hren", "lex.50.50.hren.s2t.bin", "2537de8fd6f27e31eda0b25d2fd426d1c69e04097ab9020f58b644af635c28a7", "1888089" },
        { "hren", "vocab.hren.spm", "a8bd79201f937ac6a9d186d851a377b436781e5ac8b7b380de548a2683164e38", "394548" },
        { "enhr", "model.enhr.intgemm.alphas.bin", "2a2df3ec36a53804751e182dd6fac77c022e3b660bb068157d2cf30d835ee6e1", "12790833" },
        { "enhr", "lex.50.50.enhr.s2t.bin", "41838505cd67e7cb3ce2d1dd7eae995b74c50af3e26a688154f95914122ccfbb", "1450314" },
        { "enhr", "vocab.enhr.spm", "f3f17acc0672043521abef28d542fe88d3bd6ee1145d7b3f0341cff92344efed", "395216" },
    };
    static final String[] PAIRS = { "hren", "enhr" };

    static File dir(Context ctx) { return new File(ctx.getFilesDir(), "lang"); }
    static File pairDir(Context ctx, String pair) { return new File(dir(ctx), pair); }
    static File marker(Context ctx, String pair) { return new File(pairDir(ctx, pair), "ok-" + COMMIT.substring(0, 12)); }

    public static boolean ready(Context ctx) {
        for (String p : PAIRS) if (!marker(ctx, p).isFile()) return false;
        return true;
    }

    public static long totalBytes() { long n = 0; for (String[] f : FILES) n += Long.parseLong(f[3]); return n; }

    /** pair "hren" (Croatian to English) or "enhr", from the text's language and the target */
    static String pair(String from, String to) { return from + to; }

    /** The engine's configuration for one pair: Firefox's own settings for these models. */
    static String config(Context ctx, String pair) { return config(pairDir(ctx, pair), pair); }

    static String config(File d, String pair) {
        String model = new File(d, "model." + pair + ".intgemm.alphas.bin").getAbsolutePath();
        String vocab = new File(d, "vocab." + pair + ".spm").getAbsolutePath();
        String lex = new File(d, "lex.50.50." + pair + ".s2t.bin").getAbsolutePath();
        return "models:\n  - " + model + "\nvocabs:\n  - " + vocab + "\n  - " + vocab + "\nshortlist:\n  - " + lex + "\n  - false\n"
            + "beam-size: 1\nnormalize: 1.0\nword-penalty: 0\nmax-length-break: 128\nmini-batch-words: 1024\nworkspace: 128\n"
            + "max-length-factor: 2.0\nskip-cost: true\ncpu-threads: 0\nquiet: true\nquiet-translation: true\n"
            + "gemm-precision: int8shiftAlphaAll\nalignment: soft\n";
    }

    /** Progress for Core's page: done bytes of all files.
```

- Links (3): https://github.com/, https://github.com/kukirin-ui/meridian-releases/releases/download/langpack-tiny-hr/, https://media.githubusercontent.com/media/
- Methods (3): download, ready, totalBytes

### apps/core/android/core/src/main/java/com/meridian/core/lang/LangProvider.java (55 lines)

```text
LangProvider: 3.0.00: Core · Translator's engine, in Core's own ":lang" process (manifest: not exported, so only Core calls it).
If the engine ever faults, Android ends this process and Lang answers "the translation failed": Core, its helper, the
family's data and every app keep running. A model stays loaded for the next call (about 20 MB per direction).

call("translate", pair, {text}) -> {ok, text} or {ok:false, why}.  pair: "hren" or "enhr".
```


### apps/core/android/core/src/main/java/com/meridian/core/lang/LangText.java (182 lines)

```text
LangText: 3.0.00: Core's Translator, the parts that need no Android (tested on any JVM).

  Glossary   fixed phrases, owner-written, exact both ways (EN <-> HR). A hit is the answer: no engine, no variation.
  protect    what must never be translated leaves the text before the engine sees it and comes back after: code blocks,
             inline code, command lines, URLs, paths, flags, card ids, OPEN_APP / LEARN_CARD blocks, NO CARD.
             Each becomes a placeholder ⟦n⟧; restore() puts the originals back and reports any placeholder the engine
             lost, so a damaged translation is never shown as a good one (Constitution C8).
  looksCroatian  a cheap guess at the language of a message (letters č ć š đ ž and common Croatian words).
  chunks     long text in parts at paragraph and sentence ends, so the engine gets pieces it handles well.
```

- Methods (7): chunks, exact, looksCroatian, parse, protect, restore, size

### apps/core/android/core/src/main/java/com/meridian/core/mem/MemRules.kt (118 lines)

```text
MemRules: 3.0.16 Memory Governor rules, without Android in them, so the JVM tests check them (MemRulesTest).

From the owner's Meridian Core Runtime v3.2.2 (MemoryGovernor): the thresholds, the hysteresis between NORMAL, LOW and
CRITICAL, the trim-signal mapping, the /proc/meminfo parser and the percent check. Changed for Core:
 - the state goes to the family on the tlm.mem port (Core's port rules), not as a broadcast with a new permission;
 - the renderer priority of Core's page follows the state (rendererPolicy), so in NORMAL Android treats the page as
   important as Core itself and does not end it first when Core is in the background.
```

- Methods (8): parseKb, percent, process, recreateDelayMs, rendererPolicy, system, trimSignal, worst

### apps/core/android/core/src/main/java/com/meridian/core/mem/MemTop.java (57 lines)

```text
MemTop: 3.0.30 who held the memory: the biggest processes from Android's own list (`dumpsys meminfo`, read through Core's helper
when the memory guard leaves normal). Its "Total PSS by process" section is used, else "Total RSS by process" (newer
Androids print RSS first). Pure, so MemTopTest checks it without a phone.
```

- Methods (1): parse

### apps/core/android/core/src/main/java/com/meridian/core/mem/MemoryGovernor.kt (310 lines)

```text
MemoryGovernor: 3.0.16 Core's Memory Governor, from the owner's Meridian Core Runtime v3.2.2 (MemoryGovernor), fitted to Core:

 - one per Core process, started by CoreApp; it reads /proc/meminfo (ActivityManager when that cannot be read) and
   Core's own PSS every 30 s, every 5 s while the state is LOW or CRITICAL, and takes Android's trim signals (they count
   for 60 s, or until two healthy samples in a row);
 - the state (MemRules: hysteresis, so it does not flap) goes to the family on the tlm.mem port through Core's own port
   rules (FamilyDataProvider.publish), only when it changes: no new broadcast and no new permission, the apps read it
   with MeridianBus like every other Core reading (shared/web/meridian-mem.js);
 - Core's page gets it as window.MeridianMem(state, meta) (values quoted with JSONObject.quote), and HubActivity sets the
   page's renderer priority from it (MemRules.rendererPolicy);
 - kept from v3.2.2: the 0..100 percent check, PSS from Debug.MemoryInfo first (no API 29+ throttling for the own
   process), failed samples counted (three in a row = readings not valid, published with -1 values), the listener synced
   on attach. Dropped: MeridianCoreActivity and MeridianWebViewGuard (Core already has HubActivity and HubNavigation with
   the bounded renderer recovery and its Trust Ledger records; the guard's 127.0.0.1:8080 page was the model server's
   port, not Core's page), the receiver for the other apps (they read tlm.mem) and clearCache (Core's page is assets).
```

- Typed ports (1): tlm.mem
- Methods (6): attachWebView, describe, forRecord, init, onTrimMemory, setListener

### apps/core/android/core/src/main/java/com/meridian/core/mind/Beat.java (128 lines)

```text
Beat: 3.0.32 The pulse (docs/plans/living-meridian.md step 2). Every node of the organism (docs/ports.json "organism",
generated into Organism.java) that runs writes one beat on its app's keyed port tlm.beat.<app>: when it ran, whether it
ended well, how long it took, a note, and its last error with its time. Core's own nodes write tlm.beat through mark();
the apps append to evr.beat through MeridianBus.beat(). judge() is pure and tested: it says what the beat means for that node's cadence, and Health
turns LATE, FAILING and NEVER into findings with the node's real repair or the manual's answer.
```

- Typed ports (1): tlm.beat
- Methods (3): all, mark, off

### apps/core/android/core/src/main/java/com/meridian/core/mind/CardRules.java (68 lines)

```text
CardRules: 3.0.1.4 Rules for an app's own knowledge record under a stable id, and for what an outcome does to a record's trust.
Pure (no Android, no database), so the JVM tests check them; Mind.put and Mind.outcome apply them.

Why: an app that keeps one problem as one card (Repro Lab: "repro-<problem id>") must be able to change that card when
the problem's status changes. Before 3.0.1.4 an app's put with an id went through the near-copy check: "failing" and
"fixed" in otherwise the same text are within SimHash distance 3, so the update came back as "dup: near" and the card in
Core kept saying "failing". And an app's id that named another app's record replaced that record (INSERT OR REPLACE).
  - A record's identity is its id. An app's put with an id it already owns updates that record in place (a ledger
    record, knowledge.update: never silent, Constitution C3); no near-copy check, the text may change by one word.
  - An id that belongs to another app's record (or to another kind) is refused, never replaced.
  - Trust on an update never falls: an app writes at most SOURCE, and what Core's evidence raised stays (the same
    keepTrust the library cards use). Trust falls only through evidence (an outcome with reward 0).
  - An app may retire its own record (retire: true): the row moves to Core's "retired" table, restorable for 90 days,
    exactly like the Caretaker's retirement; nothing is deleted.
Outcomes: reward 1 with evidence moves a record to VERIFIED (verify-pass) as before, except when the evidence says it
was measured in the Sandbox (scope "sandbox"): a Sandbox pass is OBSERVED at most, never phone-VERIFIED (the same rule
LibCards applies to proven library fixes). A failure with evidence is verify-fail whatever the scope.
```

- Methods (5): afterOutcome, decide, keptTrust, learnedTrust, validId

### apps/core/android/core/src/main/java/com/meridian/core/mind/CareAction.java (14 lines)

```text
CareAction: 3.0.00: the owner's answer to the Caretaker's file notice (Allow, Always allow, Not now). Not exported: only Core's own notice.
```


### apps/core/android/core/src/main/java/com/meridian/core/mind/Caretaker.java (461 lines)

```text
Caretaker: 3.0.00: the Caretaker, the organism looking after itself. No model, no fixed timetable: Core learns the owner's week (Rhythm),
reads the moment (heat, battery, charging, screen, a game in front) and scores every upkeep task in that moment (Kernel.Care).
Heavy upkeep waits for the rest window: Android runs the rest job only while the phone charges, is idle and has battery.

Two kinds of upkeep:
  the body's own metabolism, always on: roll old outcomes into the arms, compact the search index, give back free pages,
    merge near-duplicate cards and retire cards that kept failing (both restorable for 90 days), purge what was retired
    before that;
  files, asked first: Core's own temporary files and Parallel Console's old session scripts in Termux. Core shows a notice
    with Allow / Always allow / Not now until the owner chooses "Caretaker may clean temporary files on its own".
Never: models, the owner's files, another app's data.

Every task's result is a learner outcome (learner "core", action "care:<task>"), so the Caretaker learns which upkeep
finishes well at which moments. The plan and the last run are published on tlm.care.

Work: the owner allowed file upkeep for the run going on now ("Allow" on the notice), not for later ones */
    static final java.util.concurrent.atomic.AtomicBoolean ONCE = new java.util.concurrent.atomic.AtomicBoolean(false);
    private static final String[] DAYS = { "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" };

    /**
The rest job (charging + idle + battery not low) and a light daily look. Called when Core opens and, 3.0.32, after the
phone starts and after an update (RefreshReceiver). Both are persisted: before 3.0.32 they were not, so a restart
dropped them and no upkeep or automatic repair ran until the owner opened Core. A job an older Core left (not
persisted) is replaced once.
/
    public static void schedule(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null) { android.util.Log.w("MeridianCare", "no JobScheduler: the Caretaker cannot be scheduled"); return; }
        ComponentName me = new ComponentName(c, Caretaker.class);
        try {
            JobInfo rest = js.getPendingJob(JOB_REST);
            if (rest == null || !rest.isPersisted())
                js.schedule(new JobInfo.Builder(JOB_REST, me).setRequiresCharging(true).setRequiresDeviceIdle(true)
                    .setRequiresBatteryNotLow(true).setPeriodic(12L * 60 * 60 * 1000).setPersisted(true).build());
            JobInfo daily = js.getPendingJob(JOB_DAILY);
            if (daily == null || !daily.isPersisted())
                js.schedule(new JobInfo.Builder(JOB_DAILY, me).setRequiresBatteryNotLow(true).setPeriodic(24L * 60 * 60 * 1000).setPersisted(true).build());
        } catch (RuntimeException e) { android.util.Log.w("MeridianCare", "the Caretaker's jobs were not scheduled", e); }
    }

    @Override public boolean onStartJob(final JobParameters p) {
        final boolean rest = p.getJobId() == JOB_REST;
        new Thread(() -> {
            try { run(getApplicationContext(), rest, false); } catch (Throwable t) { }
            try { Maintenance.auto(getApplicationContext()); } catch (Throwable t) { }   /* read-write only; read does nothing */
            jobFinished(p, false);
        }, "meridian-care").start();
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return false; }

    /* ---------------------------------------------------------------- one run
```

- Typed ports (2): tlm.care, tlm.watch
- Home paths (2): $HOME/.meridian/sessions, ~/.meridian/sessions
- Methods (5): answerFromPage, frontApp, run, schedule, state

### apps/core/android/core/src/main/java/com/meridian/core/mind/Constitution.java (119 lines)

```text
Constitution: 3.0.00: the Meridian Constitution, read from Core's own APK (assets/constitution.json, copied from docs/constitution.json
at build time). Read-only at run time: the only switch here is the owner's Suspend autonomy (rule C5), which is part of the
Constitution, not a change to it.

permit(action, proof): the gate for a consequential action (rule C4). Suspended: refused. Missing proof parts: refused
(the action stays a proposal). Every refusal is a Trust Ledger record naming the rule.
```

- Methods (7): consequential, hash, permit, summary, suspend, suspended, version

### apps/core/android/core/src/main/java/com/meridian/core/mind/CoreLearnGate.java (125 lines)

```text
CoreLearnGate: Core-owned final gate for NullCloud Learn card promotion.
NullCloud is a preparatory filter; Core derives provenance itself from the card URLs.
Two hostnames that resolve to the same registrable domain count as one source.
Source agreement is evidence, never truth verification.
```


### apps/core/android/core/src/main/java/com/meridian/core/mind/Episodes.java (84 lines)

```text
Episodes: 3.0.00: the rules of an episode, Core's record of one piece of work: a task (prompt), the answer a model gave (reply), the
adapter slot it belongs to, and how it ended (reward 0..1, or unknown) with the evidence that measured it.

Every family app writes its work here (Chat's answers and runs, the teacher's fixes, Parallel's repairs and Code on
request parts), so every app and every model reads one store: the most similar verified episodes as examples before a
task, and the training export for the adapters. A Sandbox or Termux run is where the work is checked; the episode in
Core, with its evidence and its Trust Ledger record, is the proof.

Trust follows the Mind's one rule (a writer never labels itself above SOURCE; evidence raises it):
  reward 1 with evidence    VERIFIED   (a test, a check or a run passed: verify-pass)
  reward 0 with evidence    UNVERIFIED (it failed; kept, a failed answer next to a passing one is a preference pair)
  reward >= 0.5, no evidence INFERRED  (judged good, not run: a stronger model's verdict)
  anything else             UNVERIFIED (not known yet)
Plain Java (no Android, no org.json) so the rules are tested on the JVM.
```

- Methods (5): clip, invalid, key, retireWhy, trust

### apps/core/android/core/src/main/java/com/meridian/core/mind/Health.java (76 lines)

```text
Health: 3.0.00: Survival Mode. Core's state from what it can check (Kernel.Health): ONLINE, DEGRADED, STORAGE_CRITICAL, RECOVERY.
Published on tlm.health with its reasons and the Constitution's version, hash and suspension, so every app knows what
still works. The Mind and the fix library ask current() before they accept a write.

Checks, cheapest first: free storage (every publish), the mirror's last write (every publish), the ledger's new records
(incremental, every publish), the database's integrity (PRAGMA quick_check) and the whole ledger chain (the Caretaker's
rest window, or Check now on Core's page).
```

- Typed ports (1): tlm.health
- Methods (3): current, deepCheck, publish

### apps/core/android/core/src/main/java/com/meridian/core/mind/Kernel.java (513 lines)

```text
Kernel: 3.0.00: the Learning Kernel. The suite's shared learning primitives, written once, used by every learner through Core.
Pure Java (no Android), so the math is tested on any JVM.

  Trust     the five evidence labels and how a record moves between them
  Arm       Beta-Bernoulli with a forgetting factor; Thompson sampling chooses, the mean ranks
  Ranker    one Arm per (action, context bucket)
  Detector  EWMA baseline + two-sided CUSUM: "this metric has moved", not "this value is high"
  Text      tokens, PATH abstraction (numbers, hex, paths, strings become slots), BM25, TF-IDF cosine, SimHash
  Unify     anti-unification: two concrete texts that worked become one rule with holes, plus the guard that accepts it

No model anywhere: a model may add candidates to a Ranker, never decide.

Trust: Evidence labels, weakest first. A record only moves up on new evidence and moves down when a check fails.

State: evidence: "verify-pass" (a test or measurement passed), "verify-fail", "measured" (observed directly),
"source" (taken from a documented source), "inferred" (concluded from other records), "confirm" (another app
independently reached the same record). Returns the new label.
/
        public Trust after(String evidence) {
            if (evidence == null) return this;
            switch (evidence) {
                case "verify-pass": return VERIFIED;
                case "verify-fail": return this == VERIFIED || this == OBSERVED ? INFERRED : UNVERIFIED;
                case "measured": return max(this, OBSERVED);
                case "source": return max(this, SOURCE);
                case "inferred": return max(this, INFERRED);
                case "confirm": return this == UNVERIFIED ? INFERRED : this == INFERRED || this == SOURCE ? OBSERVED : this;
                default: return this;
            }
        }

        private static Trust max(Trust a, Trust b) { return a.ordinal() >= b.ordinal() ? a : b; }
    }

    /* ---------------------------------------------------------------- Arm and Ranker */

    /** Beta(alpha, beta) belief that an action succeeds. lambda in (0,1]: older outcomes weigh less (1 = never forget). */
    public static final class Arm {
        public double alpha, beta;
        public final double lambda;
        public long n;

        public Arm(double lambda) { this(1, 1, lambda); }
        public Arm(double alpha, double beta, double lambda) {
            if (!(lambda > 0 && lambda <= 1)) throw new IllegalArgumentException("lambda must be in (0,1]");
            this.alpha = alpha; this.beta = beta; this.lambda = lambda;
        }

        /** reward in [0,1]: 1 verified success, 0 verified failure, in between for a partial result. */
        public void update(double reward) {
            double r = Math.max(0, Math.min(1, reward));
            alpha = lambda * alpha + r;
            beta = lambda * beta + (1 - r);
            /* the prior Beta(1,1) is the floor: forgetting never makes the belief more certain than knowing nothing */
            if (alpha < 1e-3) alpha = 1e-3;
            if (beta < 1e-3) beta = 1e-3;
            n++;
        }

        public double mean() { return alpha / (alpha + beta); }

        public double sample(Random rnd) {
            double x = gamma(alpha, rnd), y = gamma(beta, rnd);
            return x + y == 0 ? 0.5 : x / (x + y);
        }
    }

    /** Marsaglia-Tsang gamma sampler; shape below 1 uses the boost x * U^(1/shape). */
    static double gamma(double shape, Random rnd) {
        if (shape < 1) return gamma(shape + 1, rnd) * Math.pow(rnd.nextDouble(), 1 / shape);
        double d = shape - 1.0 / 3, c = 1 / Math.sqrt(9 * d);
        while (true) {
            double x, v;
            do { x = rnd.nextGaussian(); v = 1 + c * x; } while (v <= 0);
            v = v * v * v;
            double u = rnd.nextDouble();
            if (u < 1 - 0.0331 * x * x * x * x) return d * v;
            if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
        }
    }

    /** One Arm per action and context bucket ("template-7|python:ImportError"). */
    public static final class Ranker {
        private final Map<String, Arm> arms = new HashMap<>();
        private final double lambda;

        public Ranker(double lambda) { this.lambda = lambda; }

        public Arm arm(String action, String ctx) { return arms.computeIfAbsent(key(action, ctx), k -> new Arm(lambda)); }
        public void update(String action, String ctx, double reward) { arm(action, ctx).update(reward); }

        /** Thompson sampling: the candidate whose sampled success is highest. Explores what is uncertain, exploits what works. */
        public String choose(Collection<String> candidates, String ctx, Random rnd) {
            String best = null; double top = -1;
            for (String a : candidates) {
                double s = arm(a, ctx).sample(rnd);
                if (s > top) { top = s; best = a; }
            }
            return best;
        }

        /** Candidates by believed success, best first (for showing a list; choose() is for acting). */
        public List<String> rank(Collection<String> candidates, String ctx) {
            List<String> out = new ArrayList<>(candidates);
            out.sort((a, b) -> Double.compare(arm(b, ctx).mean(), arm(a, ctx).mean()));
            return out;
        }

        public Map<String, Arm> arms() { return arms; }

        static String key(String action, String ctx) { return action + "|" + (ctx == null ? "" : ctx); }
    }

    /* ---------------------------------------------------------------- Detector */

    /**
Has a metric moved? EWMA keeps the baseline (mean and variance); CUSUM adds up standardised deviations beyond a slack k
and says "up" or "down" once the sum passes h. Ignores single spikes, catches a sustained shift (throttling onset,
a slower boot after an update). warmup: samples before it may speak.
/
    public static final class Detector {
        private final double alpha, k, h; private final int warmup;
        private double mean, var, up, down; private int n;

        public Detector(double alpha, double k, double h, int warmup) { this.alpha = alpha; this.k = k; this.h = h; this.warmup = warmup; }
        public Detector() { this(0.05, 0.5, 5, 20); }

        /** +1 the metric shifted up, -1 down, 0 no change. After a signal the sums restart, so one shift signals once. */
        public int add(double x) {
            n++;
            if (n == 1) { mean = x; var = 0; return 0; }
            double sd = Math.sqrt(var), z = sd > 1e-9 ? (x - mean) / sd : 0;
            int signal = 0;
            if (n > warmup) {
                up = Math.max(0, up + z - k);
                down = Math.max(0, down - z - k);
                if (up > h) { signal = 1; up = 0; down = 0; }
                else if (down > h) { signal = -1; up = 0; down = 0; }
            }
            double d = x - mean;
            mean += alpha * d;
            var = (1 - alpha) * (var + alpha * d * d);
            return signal;
        }

        public double mean() { return mean; }
        public double sd() { return Math.sqrt(var); }
        public int count() { return n; }
    }

    /* ---------------------------------------------------------------- Text */

    public static final class Text {
        private Text() { }

        /** Lower-case letter/digit runs (any script); underscores and dots inside identifiers split. */
        public static List<String> tokens(String s) {
            List<String> out = new ArrayList<>();
            if (s == null) return out;
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < s.length(); ) {
                int cp = s.codePointAt(i);
                if (Character.isLetterOrDigit(cp)) b.appendCodePoint(Character.toLowerCase(cp));
                else if (b.length() > 0) { out.add(b.toString()); b.setLength(0); }
                i += Character.charCount(cp);
            }
            if (b.length() > 0) out.add(b.toString());
            return out;
        }

        /**
PATH abstraction: the concrete parts of an error or a command become typed slots, so two failures that differ only in
a line number, an address or a file name look the same. Order matters: strings, then paths, then hex, then numbers.
/
        public static String abstractPath(String s) {
            if (s == null) return "";
            return s.replaceAll("\"[^\"\\n]{0,200}\"|'[^'\\n]{0,200}'", "<S>")
                    .replaceAll("(?:[A-Za-z]:)?(?:[~.]?/[\\w.@+-]+)+/?", "<P>")
                    .replaceAll("\\b0x[0-9a-fA-F]+\\b", "<H>")
                    .replaceAll("\\b\\d+(?:\\.\\d+)?\\b", "<N>");
        }

        /** BM25 of one document for a query. df: document frequency per token; n: documents; avgdl: average length. */
        public static double bm25(List<String> query, List<String> doc, Map<String, Integer> df, int n, double avgdl) {
            final double k1 = 1.2, b = 0.75;
            Map<String, Integer> tf = counts(doc);
            double s = 0, dl = doc.size();
            for (String q : query) {
                Integer f = tf.get(q);
                if (f == null) continue;
                int nq = df.getOrDefault(q, 0);
                double idf = Math.log(1 + (n - nq + 0.5) / (nq + 0.5));
                s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * dl / Math.max(1e-9, avgdl)));
            }
            return s;
        }

        /** TF-IDF cosine between two token lists; idf from df over n documents (a token never seen counts as rare). */
        public static double cosine(List<String> a, List<String> b, Map<String, Integer> df, int n) {
            Map<String, Integer> ta = counts(a), tb = counts(b);
            double dot = 0, na = 0, nb = 0;
            for (Map.Entry<String, Integer> e : ta.entrySet()) {
                double w = e.getValue() * idf(e.getKey(), df, n);
                na += w * w;
                Integer o = tb.get(e.getKey());
                if (o != null) dot += w * o * idf(e.getKey(), df, n);
            }
            for (Map.Entry<String, Integer> e : tb.entrySet()) { double w = e.getValue() * idf(e.getKey(), df, n); nb += w * w; }
            return na == 0 || nb == 0 ? 0 : dot / Math.sqrt(na * nb);
        }

        static double idf(String t, Map<String, Integer> df, int n) { return Math.log(1 + (n + 1.0) / (df.getOrDefault(t, 0) + 1.0)); }

        public static Map<String, Integer> counts(List<String> toks) {
            Map<String, Integer> m = new HashMap<>();
            for (String t : toks) m.merge(t, 1, Integer::sum);
            return m;
        }

        /** 64-bit SimHash of a token list: near-duplicate texts differ in few bits. */
        public static long simhash(List<String> toks) {
            int[] v = new int[64];
            for (String t : toks) {
                long h = fnv(t);
                for (int i = 0; i < 64; i++) v[i] += ((h >>> i) & 1) == 1 ? 1 : -1;
            }
            long out = 0;
            for (int i = 0; i < 64; i++) if (v[i] > 0) out |= 1L << i;
            return out;
        }

        public static int hamming(long a, long b) { return Long.bitCount(a ^ b); }

        /** Near duplicates: 3 bits of 64 or fewer apart (the usual threshold for SimHash dedup). */
        public static boolean nearDuplicate(String a, String b) { return hamming(simhash(tokens(a)), simhash(tokens(b))) <= 3; }

        static long fnv(String s) {
            long h = 0xcbf29ce484222325L;
            for (int i = 0; i < s.length(); i++) { h ^= s.charAt(i); h *= 0x100000001b3L; }
            return h;
        }
    }

    /* ---------------------------------------------------------------- Rhythm */

    /**
The phone's week, learned: 168 hourly bins (Monday 00:00 = bin 0) of how much the owner uses the phone and when it
charges. Each new day's observation is blended in with a weekly forgetting factor, so a changed routine takes over
within a few weeks. From it: the rest window (a stretch of hours that is usually quiet and charging, the organism's
sleep) and how sure the Rhythm is about it.
/
    public static final class Rhythm {
        public final double[] use = new double[168], charge = new double[168];
        public int weeks;
        private final double keep;

        public Rhythm(double keep) { this.keep = keep; }
        public Rhythm() { this(0.8); }

        /** One hour observed: minutes of use (0..60) and whether the phone was charging most of that hour. */
        public void observe(int bin, double minutes, boolean charging) {
            int b = ((bin % 168) + 168) % 168;
            use[b] = keep * use[b] + (1 - keep) * Math.max(0, Math.min(60, minutes)) / 60.0;
            charge[b] = keep * charge[b] + (1 - keep) * (charging ? 1 : 0);
        }

        /** How quiet an hour is for upkeep: 1 = never used and always charging, 0 = always busy. */
        public double quiet(int bin) { int b = ((bin % 168) + 168) % 168; return (1 - use[b]) * (0.4 + 0.6 * charge[b]); }

        /**
The best rest window starting within the next 24 hours from bin `now`: {start bin, length in hours, mean quiet}.
Windows are 2 to 6 hours long; a longer window wins only when it stays quiet.
/
        public double[] restWindow(int now) {
            double best = -1; int bs = now, bl = 2;
            for (int s = 0; s < 24; s++)
                for (int len = 2; len <= 6; len++) {
                    double q = 0;
                    for (int h = 0; h < len; h++) q += quiet(now + s + h);
                    q /= len;
                    double score = q * (1 + 0.04 * len);
                    if (score > best) { best = score; bs = now + s; bl = len; }
                }
            double mean = 0;
            for (int h = 0; h < bl; h++) mean += quiet(bs + h);
            return new double[] { ((bs % 168) + 168) % 168, bl, mean / bl };
        }
    }

    /* ---------------------------------------------------------------- Care */

    /**
The grey zone of upkeep: no fixed rules, a score. Each task says how urgent it is now (0..1), what it is worth (0..1)
and what it costs (0..1). The moment's load (0 idle, cool and charging .. 1 hot, busy, on battery) scales the cost.
The arm of the task (how often it finished well before) scales the benefit. Run what scores above zero, best first.
/
    public static final class Care {
        private Care() { }

        public static double score(double urgency, double benefit, double cost, double load, double armMean) {
            return urgency * benefit * (0.5 + armMean) - cost * (0.25 + 1.5 * load);
        }

        /**
The moment's load from what Core can see: thermal status (Android's 0 none .. 6 shutdown), battery level (0..100),
charging, screen on, a game in front. A game in front or a hot phone is never a moment for upkeep.
/
        public static double load(int thermal, int battery, boolean charging, boolean screenOn, boolean game) {
            if (game || thermal >= 3) return 1;
            double l = 0.12 * thermal + (screenOn ? 0.35 : 0) + (charging ? 0 : 0.25) + (battery < 30 ? 0.3 : 0);
            return Math.max(0, Math.min(1, l));
        }
    }

    /* ---------------------------------------------------------------- Env: trust has a scope */

    /**
The environment a piece of evidence was gathered in: "sdk=37;dev=SM-S942B;core=118". A record verified in one environment
is not automatically verified in another (an Android update, another phone): its trust is scoped. Unknown parts are empty.
/
    public static final class Env {
        private Env() { }

        public static String of(int sdk, String device, int core) {
            return "sdk=" + sdk + ";dev=" + (device == null ? "" : device.replace(';', ' ')) + ";core=" + core;
        }

        static String part(String env, String key) {
            if (env == null) return "";
            for (String p : env.split(";")) if (p.startsWith(key + "=")) return p.substring(key.length() + 1);
            return "";
        }

        /**
The trust a record has here and now. Evidence from the same phone and Android version counts in full. Evidence from
another Android version or another phone counts as INFERRED at most (it was true there; here it is a reasonable
guess until it is tested again). A record with no recorded environment keeps its label: its scope is unknown, and
scopeNote says so. Core's own version does not narrow trust (Core does not change how the phone behaves).
/
        public static Trust scoped(Trust t, String recordEnv, String now) {
            if (recordEnv == null || recordEnv.isEmpty() || t.ordinal() <= Trust.INFERRED.ordinal()) return t;
            boolean same = part(recordEnv, "sdk").equals(part(now, "sdk")) && part(recordEnv, "dev").equals(part(now, "dev"));
            return same ? t : Trust.INFERRED;
        }

        /** Words for the label: "" when in scope, else where the evidence came from. */
        public static String scopeNote(Trust t, String recordEnv, String now) {
            if (t.ordinal() <= Trust.INFERRED.ordinal()) return "";
            if (recordEnv == null || recordEnv.isEmpty()) return "environment not recorded";
            if (scoped(t, recordEnv, now) == t) return "";
            String sdk = part(recordEnv, "sdk"), dev = part(recordEnv, "dev");
            return t.name().toLowerCase(Locale.ROOT) + " on " + (dev.isEmpty() ? "another phone" : dev) + (sdk.isEmpty() ? "" : ", Android API " + sdk) + "; not re-tested here";
        }
    }

    /* ---------------------------------------------------------------- Proof */

    /**
The Proof Engine's contract: a consequential action is an engineering transaction with eight parts. With any part
missing it stays a proposal. A model may draft the parts; this check, not the model, decides whether they are there.
/
    public static final class Proof {
        private Proof() { }

        public static final String[] FIELDS = { "intent", "justification", "evidence", "preconditions", "expected", "verification", "rollback", "uncertainty" };

        /** The parts that are missing or empty (a list counts when it has one non-empty item; "rollback" may say "none: <why>"). */
        public static List<String> missing(Map<String, Object> p) {
            List<String> out = new ArrayList<>();
            for (String f : FIELDS) {
                Object v = p == null ? null : p.get(f);
                boolean has;
                if (v instanceof Collection) { has = false; for (Object o : (Collection<?>) v) if (o != null && !o.toString().trim().isEmpty()) has = true; }
                else has = v != null && !v.toString().trim().isEmpty();
                if (!has) out.add(f);
            }
            return out;
        }

        /** After the action: did the measured result meet the expectation? expectedMin..expectedMax, measured. */
        public static boolean verified(double measured, double expectedMin, double expectedMax) {
            return measured >= expectedMin && measured <= expectedMax;
        }
    }

    /* ---------------------------------------------------------------- Health (Survival Mode) */

    /**
Survival Mode: the state Core is in, from what it can check. Each state says what still works:
  ONLINE            everything
  DEGRADED          one service is unhealthy and isolated (e.g. the mirror): the others go on
  STORAGE_CRITICAL  free space under the floor: no large writes, no space-hungry upkeep; small cards still accepted
  RECOVERY          the knowledge database or the ledger failed its integrity check: apps' writes wait, Core checks
(Core offline is the apps' view: they run standalone.)
```

- Methods (39): Arm, Detector, Ranker, Rhythm, abstractPath, accept, add, after, arm, arms, bm25, choose, cosine, count, counts, generalize, hamming, load, match, mean, missing, nearDuplicate, observe, of, quiet, rank, restWindow, sample, scopeNote, scoped, score, sd, simhash, specificity, state, tokens, update, verified, writeAllowed

### apps/core/android/core/src/main/java/com/meridian/core/mind/LearnExport.java (194 lines)

```text
LearnExport: 3.0.00: what the family learned in use goes to the training data every day, without the owner.

The Caretaker's daily task "learn" reads the episodes Core got since the last export (every app's work: a command that ran,
a file that checked, a fix the Sandbox proved, an answer the teacher judged) and keeps only work that may train an adapter:
VERIFIED work (a result with evidence) and the teacher's judged answers. They are written as chat-format JSONL, one file per
adapter slot, to Download/meridian-train/train_slot_yyyyMMddHHmm.jsonl (the same rows Chat's Export training data writes).
Then Core asks Termux to run tools/learn_daily.sh from the owner's clone, which merges them into the training data
(tools/slot_data.py exports: no duplicates, nothing that looks like a key), commits and pushes, and tells the owner when an
adapter has gathered enough new rows to be worth training again. Nothing leaves the phone except through the owner's own
git push to the owner's private repository.
```

- Home paths (2): $HOME/300-foundation/tools/learn_daily.sh, ~/300-foundation
- Methods (1): done

### apps/core/android/core/src/main/java/com/meridian/core/mind/Library.java (272 lines)

```text
Library: 3.0.00: one library. Until 2.6.58 the suite's knowledge lived in three places in Core: the fix library (LibStore,
family-library.db), the learned cards (namespace learned.c in family-data.db) and the Mind. Now all of it lives in the Mind's
database, and one mirror shows all of it to every app.

Nothing the apps call changes: lib.* still goes to LibStore (its rules in LibCards are unchanged; only its storage moved
here), and the learned.c rows still answer get / put / del / list / since / putif / add / clear with the same row times, so
an app's sync cursor keeps working across the move. The learned cards are also indexed for the Mind's search.

The move (migrate) runs once, the first time 3.0.00 Core opens the Mind. The old files are only read, never changed or
deleted: they stay as a backup until the owner lets the Caretaker remove them.
```

- Methods (3): kv, owns, values

### apps/core/android/core/src/main/java/com/meridian/core/mind/MaintRules.java (68 lines)

```text
MaintRules: 3.0.00: the error catalogue. An error's own text (a Termux job's err, an event log line, a crash record) is matched to
the repair Core knows for it. Pure: no Android, tested in MaintRulesTest. An error no rule matches is shown as "Core does
not know this error yet" with its text, never guessed at; each new rule is added here with the real error text it matches.

Repairs (Maintenance.repair): storage, deepcheck, search, termuxagain (run Termux's part of setup again: reinstalls
missing packages and tools), setup (continue setup: downloads again a model that failed its checksum). null: only the
owner can fix it (where says how).
```

- Methods (3): gist, match, sameAs

### apps/core/android/core/src/main/java/com/meridian/core/mind/Maintenance.java (716 lines)

```text
Maintenance: 3.0.00: Maintenance, Core's one view of what is wrong (Settings › Health). It does not invent new checks: it collects what
Core already knows (Survival Mode, the deep check, the Caretaker's last run, Meridian setup, Termux's search, the apps'
crash records) and says each problem in one sentence, why it matters, and what Repair does.

Two modes, Settings › Health › Mode:
  read        (default) Core only shows problems; Repair runs when you tap it.
  read-write  Core also repairs the safe ones by itself (on Core's start and in the Caretaker's runs): at most 3 tries a
              day for each problem, never while "Suspend all autonomy" is on. After that it waits for you.
Safe repairs are only actions Core already has: start Termux's search again, continue setup, the deep check, the
Caretaker's upkeep. Things only you can do (a permission, installing Termux) say where to tap and are never automatic.
Every repair, by you or by Core, is written to the Trust Ledger with its result, checked again afterwards.
State for the pages: Core data health/maint.
```

- Typed ports (2): prm.suite, tlm.roster
- Home paths (1): ~/models
- Links (1): http://127.0.0.1
- Methods (10): auto, autoAllowed, keepSearch, leave, mode, repair, roster, setMode, state, summary

### apps/core/android/core/src/main/java/com/meridian/core/mind/Mind.java (1359 lines)

```text
Mind: 3.0.00: Core's Mind, the suite's one Knowledge Tree. Every family app writes knowledge and learner outcomes here and reads
it back through the read-only mirror (Mirror, MindService) or a full-text query. No app keeps a second database of record.

Its own database file (meridian-mind.db) on SQLite compiled into Core (androidx.sqlite bundled), because the platform SQLite
has no FTS5. One connection, used under one lock: Core's own writes are rare and small, and every read that must be fast goes
through the mirror instead of here.

FamilyDataProvider hands it every method that starts with "mind." (JSON in "v", JSON answer in "v"):
  mind.put     {kind:"doc", url, title, text, trust?}         -> {ok, id, chunks, dup}   a source, split into passages
               {kind:"card"|"skill"|"ctx", id?, title, body, trust?, tags?}  -> {ok, id, dup}
  mind.query   {q, limit?, kinds?}                           -> {ok, hits:[{kind,id,title,text,trust,score,why}]}
  mind.outcome {learner, action, ctx?, reward, evidence?, card?} -> {ok, mean, trust?}
  mind.trust   {limit?}                                     -> {ok, verify:{ok,checked,records,head}, recent:[...]}
  mind.stats   -                                            -> {ok, docs, passages, cards, outcomes, trust, episodes, mirror}
  mind.episode {slot, prompt, reply, model?, teacher?, reward?, evidence?} -> {ok, id, trust, dup?}   one piece of work
               {id, reward, evidence}                                     -> {ok, id, trust}         its result, later
  mind.episodes {q, slot?, minTrust?, limit?} the most similar work, verified first; or {since?, slot?, minReward?,
               minTrust?, limit?} in stored order for the training export -> {ok, rows, next?, more?}   (Episodes.java)
A refusal is {ok:false, why}. Writers must be family apps (Android names the caller); the trust label a writer asks for is
capped at SOURCE: only Core's own evidence (outcomes, cross-app confirmation) raises a record to OBSERVED or VERIFIED.
```

- Typed ports (3): prm.suite, tlm.mind, tlm.trust
- Methods (14): changed, coreCall, coreProof, coreRecord, coreVerify, envNow, handle, mirrorIndex, netAllowed, q, refreshMirror, sql, suiteState, tx

### apps/core/android/core/src/main/java/com/meridian/core/mind/MindService.java (45 lines)

```text
MindService: 3.0.00: hands the mirror (Mirror's read-only shared memory) to a family app. Bound, not started: it runs only while an app
holds the binding, and does no work of its own. Protected by the CORE signature permission (manifest).

transact(1): reply = int status (1 ok, 0 not ready) + the SharedMemory parcelable + the current version.
Binder carries the region's file descriptor; the app maps it read-only (the region's protection allows nothing else).
```


### apps/core/android/core/src/main/java/com/meridian/core/mind/Mirror.java (123 lines)

```text
Mirror: 3.0.00: the hall of mirrors. One shared memory region holds the one library's hot knowledge in sections; every family app
maps the same region read-only (MindService hands it out), so all of them see the same knowledge at the same moment and
nothing is copied into them. Each section has its own version: when a fix arrives, only "fixes" changes, and an app
re-reads only that section.

Layout (little-endian ints):
  0   magic    0x4D524433 ("MRD3")
  4   seq      even = stable, odd = Core is writing (a sequence lock)
  8   version  the mirror's version (what tlm.mind publishes)
  12  count    sections in the table
  16  table    16 entries of 32 bytes: {section number, offset, length, section version, CRC32 of the section's bytes}
  528 data     each section's UTF-8 JSON, one after the other
A reader reads seq, what it needs, then seq again: the same even number means it read one whole version. Two more guards,
because ARM cores may reorder plain memory writes and another app reads this memory from another core: a full memory
barrier between the writer's steps and between the reader's steps (a monitor enter/exit, which ART turns into a barrier),
and the CRC32 of each section, which the reader checks before it trusts the bytes.

Core keeps its one read-write mapping; the region's own protection is then set to read-only, so every copy handed to an app
can only be mapped for reading (only Core writes: the kernel enforces it).
```

- Methods (5): arms, bytes, index, section, version

### apps/core/android/core/src/main/java/com/meridian/core/mind/Organism.java (91 lines)

```text
Organism: Generated by tools/genports.py from docs/ports.json "organism". Do not edit; run the tool.
```


### apps/core/android/core/src/main/java/com/meridian/core/mind/Reasoner.java (283 lines)

```text
Reasoner: 3.0.00: the Core Reasoner. Reasoning without a model, for every family app, on the Learning Kernel.

An app hands it a case (a failure family, what it observed, what it tried, which checks it could run) and gets back the
three most likely explanations, each with its probability, plus the one check that best tells them apart. Never a bare
"not fixed": the last answer is always "these three, and this is how to find out which".

Four strategies, each a Kernel arm per failure family (Thompson sampling orders them, the Sandbox's verdict rewards them):
  analogy    similar VERIFIED or OBSERVED records from the Mind (the adapter finds them with BM25), weighted by similarity
  diagnose   consistency-based diagnosis (Reiter 1987): each conflict is a set of components one failing observation could
             blame; a diagnosis is a minimal hitting set of the conflicts, ranked with priors learned from past faults
  recombine  two attempts that each got partway and changed different things, tried together
  probe      when nothing is sure, the check with the most information per cost (de Kleer & Williams 1987: the
             measurement that minimises the expected entropy of the candidate diagnoses)
Loop guard: every hypothesis has a key (SHA-256 of family, kind and what); a key the caller already tried in this trace is
never offered again, and every round spends one hop. At zero hops the answer says so and hands over to the owner.

Pure Java (no Android): the adapter (Mind.reason) reads the arms and the Mind, this class only reasons.
```

- Methods (4): Analog, Attempt, Check, solve

### apps/core/android/core/src/main/java/com/meridian/core/mind/Recovery.java (68 lines)

```text
Recovery: 3.0.15: the outcome words and the bounds of Core's own recovery, in one place. Pure (no Android): RecoveryTest.

Core has two recovery paths and keeps them (no second engine): Maintenance.repair (the catalogue's safe repairs, by the
owner's tap or by Core in read-write mode, at most 3 a day each) and HubNavigation (a dead WebView renderer: a fresh
Activity twice, then the native Safe Mode). This class gives both the same vocabulary and makes their limits testable:

  PASS                  the action ran and the recheck no longer sees the problem
  FAIL                  the action ran and the recheck still sees it
  UNRESOLVED            the action was started but nothing has rechecked it yet (a restart alone is not proof)
  CANCELLED             stopped before it finished
  BLOCKED               not allowed: policy (mode, suspension, the daily bound) or an owner-only step
  INFRASTRUCTURE_ERROR  the action could not run (an exception, no answer)
```

- Methods (6): Window, count, failed, of, record, reset

### apps/core/android/core/src/main/java/com/meridian/core/mind/Refresh.java (248 lines)

```text
Refresh: 3.0.15: what is new reaches Aurora and the maintenance helpers by itself, on every update and every start of Core.

Before: Aurora read the phone's state (screen, setup, Health, running work) fresh at each question, and the knowledge pack
came with each new Core, but what Meridian itself can do she knew only from five fixed sentences and what the screen
shows; Health's published state (health/maint) was refreshed only when Core's screen opened or the Caretaker ran, so
after an update the pages could show the state from before it.

Now, when Core's versionCode differs from the one it last refreshed for (checked at every start of Core's process and
on MY_PACKAGE_REPLACED), Core:
  1. puts Meridian's release history (docs/history/releases.json, shipped in Core as the asset
     meridian-docs/releases.json) into Core's Mind as context cards ("ctx"), one per release under a stable id
     (meridian-rel-<version>), plus one "what's new" card (the newest three). Owner "aurora", trust SOURCE (it is the
     project's own documentation; never VERIFIED: Mind.put caps an app's trust at SOURCE). A card whose text did not
     change is not written again; a release no longer in the history is retired (restorable, never deleted). A text
     in which Core's secret scan finds anything is refused, not stored.
  2. runs Maintenance (its look, and the repairs read-write allows) and the roster, so health/maint and tlm.roster
     describe the new release at once;
  3. writes its small index to Core data aurora/know {version, code, at, cards, written, retired, refused, why} and one
     Trust Ledger record (refresh.version).
Nothing new is stored anywhere else: Core's Mind (cards, FTS, mirror, ledger) and Core data are the one connected system.
The pure parts (cards from the history, what to retire) are checked by RefreshTest.

3.0.31: Aurora's manual comes the same way. docs/manual/*.md (every part and function of the five apps, and an answer for
every problem Health can show) and docs/SUITE-INVENTORY.txt (every page and control) become docs/manual/manual.json
(tools/manual.py), shipped as meridian-docs/manual.json; each entry is one context card meridian-man-*, written, kept or
retired exactly like the release cards. tests/manualtest.js fails the build when a problem Core can show has no answer in it.
```

- Methods (9): cards, due, gone, manual, onStart, plain, print, releaseId, run

### apps/core/android/core/src/main/java/com/meridian/core/mind/RefreshReceiver.java (30 lines)

```text
RefreshReceiver: 3.0.15: Core was updated (MY_PACKAGE_REPLACED) or the phone started (BOOT_COMPLETED). The release's knowledge and the
maintenance look are refreshed (Refresh), and when you had Aurora listening, a quiet notification offers her ears back
(Android does not let a microphone start from here; AuralisKeep). Only the system sends these (exported="false").
```


### apps/core/android/core/src/main/java/com/meridian/core/mind/Roster.java (125 lines)

```text
Roster: 3.0.15: the family roster, Core's truthful view of each app's Basic Maintainer. Pure (no Android): RosterTest checks it.

Before 3.0.15 the check-in port (tlm.app.<app>) was written only by mshell.js, which no app ships (shared.json gave it
to none), so no app ever checked in, and a check-in that did exist was read as "connected" forever. Now each app's
meridian-mind.js checks in (on open, when it comes to the front, when the owner's settings change) and Core judges the
check-in against facts it reads itself, never against what the app says about itself:

  declared  what Android says is installed: the package, its versionCode/versionName, when it was last updated
  live      the app's own check-in: when, the port topology it was built with, whether it applies its helper switch,
            whether it is in front
  evidence  Core's crash records for that app

Status, in the order it is decided (the first that holds):
  MISSING     not installed
  REGISTERED  installed, but no check-in since it was installed or last updated
  STALE       checked in, but: on another release than Core (a partial update), built with another port topology than
              Core's, or not applying the helper switch the owner set (prm.suite). It must open once with the new code.
  DEGRADED    it stopped (a crash record) after its last check-in, or (3.0.30) part of its page did not start: a
              script was not found or stopped with an error while the page was starting (check-in "miss")
  ACTIVE      synchronized and in front, checked in within ACTIVE_MS
  IDLE        synchronized, not in front (or its last check-in is older than ACTIVE_MS)
synced is true only for ACTIVE and IDLE. A check-in alone is never "healthy": that is why REGISTERED and STALE exist.
DISCONNECTED is the app's own view (its link to Core is down: it cannot check in at all); Core cannot see it and does
not claim it.
```

- Methods (4): judge, missing, modules, synced

### apps/core/android/core/src/main/java/com/meridian/core/mind/Secrets.java (74 lines)

```text
Secrets: 3.0.15: Core's copy of the family's one secret sanitizer's rules (shared/web/meridian-secrets.js), so Core can refuse a
write that carries a secret even when the app that sent it did not mask it (an older pinned copy, a bug, a hostile app).
Pure (no Android). The rules are the same ids and the same sources as the JavaScript file (adapted there from gitleaks'
default config, MIT licence); SecretsTest reads meridian-secrets.js and fails when the two lists differ, so they cannot
drift apart. Core only scans (which kinds, how many); it never logs or returns a secret's value.
```

- Methods (2): scan, scanValues

### apps/core/android/core/src/main/java/com/meridian/core/mind/Suite.java (112 lines)

```text
Suite: 3.0.00: the owner's family settings, one record for all five apps (Core publishes it on prm.suite; Mind.suite stores it).

  helpers  one switch per app's model-free helper (Core's Reasoner, Chat's Concierge, Parallel's Technician, Gaming's Tuner,
           NullCloud's Librarian). Off means that helper does not act or advise; the app, its ports, its link to Core and the
           family's data keep working, and every workflow skips the step and says so instead of stopping.
  heat     Heat Guard: the owner's limits (battery, CPU, GPU, AP in °C). A model pauses when a reading reaches its limit.
  safe     Safeguard: the readings a paused model waits for before it resumes. Always at least 2 °C under Heat Guard.
The limits are safety guards, not a helper: switching a helper off never switches them off.
  net      the internet: master (the whole family), core (Core's own requests), hard (Android's VPN routes the family's and
           Termux's traffic to nowhere, so nothing reaches the internet whatever asks). Each app also has its own switch,
           kept in that app so it works alone; an app goes online only when its own switch and master are both on.

Pure Java (no Android), so the rules are tested on any JVM.
```

- Methods (7): State, guard, helper, helperOn, limit, local, net

### apps/core/android/core/src/main/java/com/meridian/core/peer/PeerMesh.java (337 lines)

```text
PeerMesh: Core-owned LAN peer channel. All messages are bounded, TLS 1.3 only, and pin-authenticated.
```

- Methods (17): PeerMesh, approveFingerprint, approvedFingerprints, checkClientTrusted, checkServerTrusted, fingerprint, getAcceptedIssuers, leaderId, localFingerprint, peerId, request, revokeFingerprint, setListener, setRequestHandler, start, status, stop

### apps/core/android/core/src/main/java/com/meridian/core/peer/PeerMeshProtocol.java (65 lines)

```text
PeerMeshProtocol: Pure protocol helpers shared by the Android transport and JVM tests.
```

- Methods (13): electLeader, encodeFrame, readFrame, sameFingerprint, slotBusy, validAckSequence, validFingerprint, validHeartbeatSequence, validRpcId, validRpcMethod, validRpcRequest, validRpcResponse, writeFrame

### apps/core/android/core/src/main/java/com/meridian/core/peer/PeerModelTaskPolicy.java (23 lines)

```text
PeerModelTaskPolicy: Conservative eligibility rules for automatic local-to-paired-model failover.
```

- Methods (1): eligible

### apps/core/android/core/src/main/java/com/meridian/core/peer/PeerModelTasks.java (138 lines)

```text
PeerModelTasks: Bounded, cancellable remote inference jobs hosted by the paired Core.
```

- Typed ports (1): prm.engine
- Methods (4): PeerModelTasks, cancel, poll, start

### apps/core/android/core/src/main/java/com/meridian/core/settings/FamilyPrefs.java (118 lines)

```text
FamilyPrefs: Single source of shared settings for the Meridian family.
Accent colour is per-app and is NOT stored here.

Shared keys consumed by family apps: theme, lang, motion, haptics, notices, refresh.
```

- Methods (5): FamilyPrefs, filter, json, put, ts

### apps/core/android/core/src/main/java/com/meridian/core/settings/FamilyPrefsProvider.java (81 lines)

```text
FamilyPrefsProvider: ContentProvider for {@link FamilyPrefs}.
Protected by signature permission {@code com.meridian.permission.FAMILY_PREFS}
(also defined by family apps) so install order never breaks reads/writes.
{@code com.meridian.permission.CORE} is defined by Core for models / elevation;
family apps that hold CORE can also hold FAMILY_PREFS via the same signing cert.
```

- Methods (2): query, update

### apps/core/android/core/src/main/java/com/meridian/core/setup/MeridianSetup.kt (261 lines)

- Home paths (3): $HOME/.meridian, $HOME/models/, ~/models
- Links (1): https://github.com/
- Methods (6): answer, manifest, redoTermux, stateJson, tick, wantTranslator

### apps/core/android/core/src/main/java/com/meridian/core/work/CoreVpn.java (103 lines)

```text
CoreVpn: 3.0.00: hard offline. Android's own VPN, with no server behind it: the internet traffic of the Meridian apps and Termux is
routed into this service and dropped, so nothing they run reaches the internet, whatever asks (a page, a library, a
model download in Termux). Enforced by Android, without root.

What still works: loopback (127.0.0.1: the local model servers, Core's ADB helper) never enters a VPN, and the local network
(10/8, 172.16/12, 192.168/16, link-local) is left out of the routes on Android 13 and newer, so phone-to-phone and wireless
debugging keep working. Other apps on the phone are not touched (only the listed packages are routed here).
Android allows one VPN at a time: starting this one ends another VPN, and starting another ends this one (onRevoke).
```

- Methods (4): probe, running, start, stop

### apps/core/android/core/src/main/java/com/meridian/core/work/Elev.java (56 lines)

```text
Elev: Core's own elevation helper (IElevationService.runCommand), bound inside Core: the one path for every elevated command.
```

- Methods (3): onServiceConnected, onServiceDisconnected, output

### apps/core/android/core/src/main/java/com/meridian/core/work/GamePosture.java (196 lines)

```text
GamePosture: 3.0.00: Gaming's helper, the part Core runs while a game is in front (Gaming's page is in the background then, and Android
slows its timers, so it cannot measure or restore anything). Plain Java, no Android: the JVM test runs it as it is.

A posture is what the helper (with the owner's yes) changes for one game, on top of the profile Core already applied:
  dnd        "" (untouched), "priority", "alarms" or "none" (total silence)
  gameMode   0 untouched, 1 standard, 2 performance, 3 battery   (Android's GameManager, cmd game)
  fps        0 untouched, else the FPS cap for that game          (Game Mode intervention, Android 13+, next game start)
  downscale  0 untouched, else 0.3..1.0 render resolution         (same)
  refresh    0 untouched, else peak screen refresh in Hz          (takes effect at once; a game cannot draw faster than it)
  models     "keep", "efficient" (Chat's llama-servers on the efficiency cores), "pause" (the helper and judge stopped,
             the main model on the efficiency cores), "full" (all three stopped). NullCloud's own model (8083) and the old standalone port 8087 are never touched.
  effMask    the efficiency cores as a hex mask, measured by Gaming's Silicon Fingerprint
  guard      battery temperature in °C: past it, Core caps the screen at 60 Hz until the game closes (0: no guard)
  record     the flight recorder: frame times, load and clocks per core, GPU, temperatures, battery power, the CPU time of
             the game and of the models, apps that came back after being stopped; one file per session

Everything changed is restored exactly when the game leaves: saved values go back (or the setting is deleted when it had
none), affinity masks go back to the ones saved, stopped models continue. Without root a process's priority can be raised but
never lowered back, so the helper never renices: it could not be restored.
```

- Home paths (1): $HOME/.meridian
- Methods (11): applyCmd, guardCmd, mode, pausePorts, pkg, recorderScript, recorderStart, restoreCmd, termuxEnter, termuxLeave, zenArg

### apps/core/android/core/src/main/java/com/meridian/core/work/GateAction.java (16 lines)

```text
GateAction: 2.6.58: the owner's answer to "NullCloud is waiting for the model" (Allow now / Deny), from Core's own notification.
```

- Methods (1): onReceive

### apps/core/android/core/src/main/java/com/meridian/core/work/ModelGate.java (254 lines)

```text
ModelGate: 2.6.58: Chat's model servers are shared through Core. Plain Java, no Android: the JVM tests run it as it is.

3.0.30 Core routes every model job (docs/ports.json "models", generated into ModelRoles): an app sends a job ("fix", "judge",
"read", "aurora" ...) and resolve() picks the server. A seat job has one server; a chain job takes the first server of its
order that is up and free. 8080 is Chat's main model, 8081 helper, 8082 judge (any size), 8083 NullCloud's own. Any other family app may use
Chat's servers, but only through Core's WorkService "http" job, and only when the server is free. When Chat (or another job)
is using it, Core holds the job and asks the owner on the phone: Allow (send now) or Deny. A job also goes on its own as soon
as the server is free again. Chat's own jobs are never held.

Busy means: llama-server's /slots shows a slot with is_processing true, or /health answers 503 ("no slot available" in older
builds), or another Core job is streaming from that server right now.

Step: Chat's model ports: the servers ModelRoles gives to Chat (docs/ports.json models). */
    public static final int[] CHAT_PORTS = chatServers();
    private static int[] chatServers() {
        java.util.List<Integer> l = new java.util.ArrayList<Integer>();
        for (String[] s : ModelRoles.SERVERS) if ("chat".equals(s[1])) l.add(Integer.parseInt(s[0]));
        int[] out = new int[l.size()]; for (int i = 0; i < out.length; i++) out[i] = l.get(i);
        return out;
    }
    /** How long a held job waits for a free server or an answer before it ends with an error. */
    public static final long MAX_WAIT_MS = 10 * 60 * 1000L;
    /** How often Core looks again while a job is held. Loopback answers in about a millisecond. */
    public static final long POLL_MS = 700L;

    /** The port of a loopback http URL (http://127.0.0.1:P/... or http://localhost:P/...), 0 for anything else. */
    public static int loopbackPort(String url) {
        if (!WorkUrls.isLoopbackHttp(url)) return 0;
        try { return new URI(url).getPort(); } catch (Exception e) { return 0; }
    }

    /** The Chat port a job from app goes to, or 0 when Core does not hold it (not a Chat port, or Chat's own job). */
    public static int heldPort(String app, String url, int[] chatPorts) {
        if ("chat".equals(app)) return 0;
        int p = loopbackPort(url);
        if (p == 0) return 0;
        for (int c : chatPorts == null ? CHAT_PORTS : chatPorts) if (c == p) return p;
        return 0;
    }

    /** Chat's ports: the fixed three plus every port named in Chat's prm.engine record (url, helper.url, judge.url, reader.url). */
    @SuppressWarnings("unchecked")
    public static int[] chatPorts(String engineJson) {
        java.util.LinkedHashSet<Integer> s = new java.util.LinkedHashSet<Integer>();
        for (int p : CHAT_PORTS) s.add(p);
        try {
            Object o = engineJson == null ? null : PortRules.parse(engineJson);
            if (o instanceof Map && ((Map<String, Object>) o).get("data") instanceof Map) o = ((Map<String, Object>) o).get("data");   // a stored envelope
            if (o instanceof Map) {
                Map<String, Object> m = (Map<String, Object>) o;
                add(s, m.get("url"));
                for (String k : new String[] { "helper", "judge", "reader" }) if (m.get(k) instanceof Map) add(s, ((Map<String, Object>) m.get(k)).get("url"));
            }
        } catch (IllegalArgumentException ignored) { }
        int[] out = new int[s.size()]; int i = 0;
        for (Integer p : s) out[i++] = p;
        return out;
    }
    private static void add(java.util.Set<Integer> s, Object url) { int p = url instanceof String ? loopbackPort(((String) url).replaceAll("/+$", "")) : 0; if (p > 0 && p != 8083 && p != 8087) s.add(p); }

    /**
Busy from llama-server's answers: slotsCode/slotsBody from GET /slots, healthCode from GET /health (0 = no answer).
/slots (on by default in llama-server) is a JSON array of slots with "is_processing". When /slots is off (501) or gives
no array, /health 503 means busy. No server at all is not "busy": the job then fails on its own, as before.
/
    public static boolean busy(int slotsCode, String slotsBody, int healthCode) {
        /* read as text, not parsed: a long /slots answer may be cut at the read limit, and a cut array still says enough */
        if (slotsCode == 200 && slotsBody != null && slotsBody.contains("\"is_processing\"")) return IS_PROCESSING.matcher(slotsBody).find();
        return healthCode == 503;
    }
    private static final java.util.regex.Pattern IS_PROCESSING = java.util.regex.Pattern.compile("\"is_processing\"\\s*:\\s*true");

    /** What a held job does next.

Health: 3.0.00: paused = the model is stopped while a game is in front (Gaming's helper). A paused model cannot answer at all, so
 a job waits for it without the 10-minute limit: until the game closes, the owner resumes it, or the job is cancelled.
 Allow on a paused model means "resume now" (WorkService resumes it first). */
    public static Step next(boolean busy, boolean paused, boolean allowed, boolean denied, boolean cancelled, long waitedMs) {
        if (cancelled) return Step.CANCELLED;
        if (denied) return Step.DENIED;
        if (paused) return Step.WAIT;
        if (allowed || !busy) return Step.GO;
        if (waitedMs >= MAX_WAIT_MS) return Step.TIMEOUT;
        return Step.WAIT;
    }

    /** The role of a model port, for the question on the phone (ModelRoles: docs/ports.json "models"). */
    public static String role(int port) {
        for (String[] s : ModelRoles.SERVERS) if (String.valueOf(port).equals(s[0])) return s[2] + " model";
        return "model";
    }

    /* ---------------------------------------------------------------- 3.0.30 routing: one table, seats and chains */

    /** What a quick look at a server says: UP (answers, a slot is free), BUSY (every slot works, or /slots is too slow to
 answer), LOADING (/health 503 while the model loads), DOWN (/health does not answer, or answers with a server error).

Probe: Reads a server's state; WorkService passes one that asks llama-server (/health, /slots) with short timeouts.
```

- Links (2): http://127.0.0.1:P/, http://localhost:P/
- Methods (18): after, blocked, busy, chain, chatPorts, fail, failover, health, heldPort, job, loopbackPort, next, none, ok, release, resolve, role, safePath

### apps/core/android/core/src/main/java/com/meridian/core/work/ModelRoles.java (26 lines)

```text
ModelRoles: Generated by tools/genports.py from docs/ports.json "models". Do not edit; run the tool.
```


### apps/core/android/core/src/main/java/com/meridian/core/work/PhoneTlm.java (57 lines)

```text
PhoneTlm: 2.6.58: Core's reading of the phone for the tlm.phone port (docs/ports.json). Plain Java: the JVM tests run it.
```

- Methods (1): json

### apps/core/android/core/src/main/java/com/meridian/core/work/TermuxDone.java (25 lines)

```text
TermuxDone: 2.5.0: Termux's answer to a job WorkService started (RUN_COMMAND_PENDING_INTENT): stdout, stderr and exit code into work.<app>.
```

- Methods (1): onReceive

### apps/core/android/core/src/main/java/com/meridian/core/work/Wake.java (96 lines)

```text
Wake: 3.0.00: Core opens the family app a piece of work was sent to. Only Core runs all the time; the other apps stay closed to
keep memory free and open when there is work for them. A message on an app's cmd port with wake: true (sent through Core,
the only way apps talk) makes Core open that app, unless it is already on screen; the app takes the message itself. The
answer goes back the same way, and with release: true Core closes the app that did the work again, once the asking app is
back, but only an app Core opened for it (WakeCmd.mayClose): an app the owner opened stays open.

How it opens: Core's helper runs "am start" as the shell (Android does not let apps start screens from the background);
without the helper, Android's own start (works while Core may start screens); when the app is still not in front after
that, a notice the owner taps opens it. Every open and close is in Core's activity log.
```

- Methods (2): open, release

### apps/core/android/core/src/main/java/com/meridian/core/work/WakeCmd.java (56 lines)

```text
WakeCmd: 3.0.00 the rules behind Wake (plain Java, tested on the JVM): the shell command that opens a family app, the values it may
carry, and when Core may close an app again.
```

- Methods (5): close, mayClose, open, safe, started

### apps/core/android/core/src/main/java/com/meridian/core/work/WorkService.java (859 lines)

```text
WorkService: 2.5.0: Meridian Core runs the family's long work, so closing an app never kills it. An app that is on screen starts this service
(startForegroundService, action com.meridian.core.WORK; only apps with the family key: permission com.meridian.permission.CORE).
Progress and results go to Core's shared data, namespace work.<app>, key = the job id:
  {"state": "running" | "done" | "error" | "cancelled", "kind", "text", "code", "err", "ms", "at"}
so the app sees them at once when open (change notice) or when opened again.

Kinds (extra "kind"):
  http    POST "body" to "url" (local model servers and https), "headers" JSON; "stream": text grows while it streams;
          an empty "body" is a GET
  shell   "cmd" through Core's elevation helper (the same runCommand every app uses)
  termux  "script" in Termux (RUN_COMMAND, background); the result comes back to Core (TermuxDone). With "stream" the output
          comes to Core while it runs (Termux pipes it to a one-time local socket that only accepts the job's own random token),
          text grows and ends with "exit N", like Parallel's own runner; cancel stops the job in Termux
  watch   "on" true/false: Gaming's game profiles (shared data gaming/profiles): when a game with a profile comes to the front,
          Core saves the current settings and applies the profile; when it leaves, Core puts them back
  cancel  stops job "id"

2.6.58 shared model servers (ModelGate): an http job of another app to one of Chat's model servers (8080, 8081, 8082) waits
while that server is busy. The job stays "running" with a "gate" field ({port, state: "waiting"}), so every app that waits
for "running" to end keeps working unchanged; Core asks on the phone (Allow / Deny) and sends it at once when allowed or as
soon as the server is free. Chat's own jobs are never held.
The service runs in the foreground (one notification) while any job or the watch runs, and stops itself when none is left.
```

- Typed ports (4): prm.engine, prm.games, tlm.phone, tlm.watch
- Links (1): http://127.0.0.1
- Methods (6): look, onCreate, onDestroy, onServiceConnected, onServiceDisconnected, onStartCommand

### apps/core/android/core/src/main/java/com/meridian/core/work/WorkUrls.java (28 lines)

```text
WorkUrls: URL rule for WorkService "http" jobs: a model on this phone (http to 127.0.0.1/localhost with a port) or any https address.
```

- Links (4): http://127.0.0.1, http://127.0.0.1:PORT/, http://localhost, http://localhost:PORT/

### apps/core/android/core/src/main/java/com/meridian/hub/HubActivity.java (529 lines)

```text
HubActivity: Launcher screen: the 3D menu. Module screens are the original apps' own activities.
```

- Typed ports (1): cap.now
- Links (3): http://127.0.0.1, https://f-droid.org/packages/com.termux.api/, https://f-droid.org/packages/com.termux/
- Methods (25): appVersion, auralis, copy, coreAction, coreInfo, coreInstalled, coreStatus, haptic, hardOffline, hardOfflineOn, invoke, launch, netProbe, onBackPressed, onReceiveValue, onServiceConnected, onServiceDisconnected, onTrimMemory, onWindowFocusChanged, pairNotify, releaseRam, run, selfTest, setup, takeOpen

### apps/core/android/core/src/main/java/com/meridian/hub/HubData.java (148 lines)

```text
HubData: 2026-11-16: window.MeridianData on Core's own page (the 3D menu and its Settings), with the same methods the four apps have
(com.meridian.port.Data), so the same meridian-learn.js runs here for the Merge review. Core owns the data, so this calls
FamilyDataProvider.handle() directly instead of going through the provider and its permission check.
```

- Methods (1): watch

### apps/core/android/core/src/main/java/com/meridian/hub/HubNavigation.java (52 lines)

```text
HubNavigation: Core uses the family's canonical URL policy; a dead renderer goes to HubRecovery.
```

- Methods (3): onRenderProcessGone, shouldInterceptRequest, shouldOverrideUrlLoading

### apps/core/android/core/src/main/java/com/meridian/hub/HubRecovery.java (126 lines)

```text
HubRecovery: Core's page lost its renderer: what HubNavigation.onRenderProcessGone does (3.0.30: moved here unchanged, so
 HubNavigation is only the URL policy).
```


### apps/core/android/core/src/main/java/com/meridian/hub/HubWork.java (46 lines)

```text
HubWork: 3.0.00: window.MeridianWork on Core's own page, the same as in the four apps (shared/java/port Work): it hands work to
Core's WorkService as app "core", and the result comes back in Core's tlm.work.core port. With it Core's page has
Meridian's voice (the Voice studio in Settings, Aurora) like the other apps.
```

- Methods (2): cancel, start

### apps/core/android/core/src/main/java/com/meridian/hub/LearnDaily.java (120 lines)

```text
LearnDaily: 2026-11-16: once a day Core looks at the shared learned cards and, when pairs look alike, shows one quiet notice: how many,
and that the owner decides in Core (Settings > Knowledge > Merge). It only counts; it never joins or changes a card. Off when
the family's Notices setting is off. 3.0.00: nothing new since the last look, nothing happens; the job is persisted and
comes back after a reboot. Pairs that are clearly the same are merged in the apps (the Deck's daily pass, with Undo), and
what only looks alike waits there under "Waiting for you".
```

- Methods (1): onStartJob

### apps/core/android/core/src/main/java/com/meridian/hub/PairNotify.java (110 lines)

```text
PairNotify: Pairing code from the notification shade. Android closes the "Pair with device" window as soon as another app takes
focus, so typing the code inside Meridian cannot work. The code is typed into this notification instead: Settings
stays in front and its pairing window stays open.
```

- Methods (2): invoke, onReceive

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/BinderState.java (20 lines)

```text
BinderState: Value {@code elevationState()} returns to family apps.
Gaming treats {@code 1} as the helper being up. Internal {@link Elevation#STATE_RUNNING}
is {@code 2}, so the binder must not pass that number through.
```

- Methods (1): forClient

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/DebugPortPolicy.java (51 lines)

```text
DebugPortPolicy: What Core does with the phone's debugging ports once its helper runs (plain Java: the JVM tests run it as it is).

Why: the helper (ElevationServer, started with setsid) keeps running on 127.0.0.1 with its own one-time token, so
the debugging port that was needed to start it is no longer needed and should not stay reachable from the Wi-Fi.
 - Wireless debugging (Android 11+, TLS, random port, pairing key): left alone. Switching it off from the helper
   ("settings put global adb_wifi_enabled 0") was tried in 2.5.9 and stopped the helper on a Galaxy S26, so Core
   lost its link. It is encrypted and needs the pairing key, so it is not the open door 5555 is.
 - adb in TCP mode ("adb tcpip 5555"): adbd listens on every interface, unencrypted, until the phone restarts.
   The shell user cannot close it. With root Core blocks port 5555 for everything but the phone itself
   (iptables/ip6tables INPUT DROP for tcp 5555 not on lo). It does NOT restart adbd: init kills the processes
   of a stopped service's process group, which may include the helper, so "stop adbd" could cut Core off.
   Without root Core only warns: "adb usb" from the computer closes it.
```

- Methods (3): decide, needsRootCheck, rootAnswer

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/Elevation.java (753 lines)

```text
Elevation: Public façade of the elevation engine. Family apps bind to
{@link ElevationService}; Core's own UI talks to this class directly.

<p>States: {@link #STATE_UNSUPPORTED}, {@link #STATE_IDLE},
{@link #STATE_PAIRED}, {@link #STATE_CONNECTED}, {@link #STATE_RUNNING}.

<p>Once the helper answers on this phone, Wi-Fi can be off. The helper is a
local process. It does not use the internet. Wireless debugging is needed
once to start it, and again after a reboot. A remote host cannot start the
phone's debugging daemon.

<p>The shell uid can set standby, the Doze whitelist, game mode, and
background app ops. It cannot set CPU or GPU clocks.

PairCallback: Never set since minSdk 30. Kept so binder clients that compare against it still compile. */
    public static final int STATE_UNSUPPORTED = -2;
    public static final int STATE_IDLE = -1;
    public static final int STATE_PAIRED = 0;
    public static final int STATE_CONNECTED = 1;
    public static final int STATE_RUNNING = 2;

    public interface Listener {
        @MainThread void onStateChanged(int state, @Nullable String detail);
    }

    /** Called on a background thread when {@link #pair(String, PairCallback)} finishes.

CommandHook: Fired after every privileged command (any thread).
```

- Methods (22): closePortsAfterConnect, connectUsb, disconnect, dumpsys, endpoint, ensureAttached, forceStop, forget, get, liveState, pair, paired, probe, reconnect, runCommand, setClosePortsAfterConnect, setCommandHook, setGameMode, setListener, setPriority, settingsPut, state

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/ElevationResult.java (43 lines)

```text
ElevationResult: Result of a privileged command: exit code, stdout and stderr.
```

- Methods (2): ElevationResult, isOk

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/ElevationService.java (77 lines)

```text
ElevationService: Binder service exposed to Meridian family apps. Protected by the signature
permission {@code com.meridian.permission.ELEVATION}. The calling package is
recorded in the local command log for every request.
```


### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/LinkFailure.java (58 lines)

```text
LinkFailure: Turns a failed reconnect into a sentence the home screen can show.
A closed stream means the debugging socket dropped. Wireless debugging
can still be on.
```

- Methods (2): hint, kind

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/LinkTokens.java (13 lines)

```text
LinkTokens: Stable details the Core home card maps to its own sentences.
```


### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/crypto/Spake2Context.java (62 lines)

```text
Spake2Context: One-shot SPAKE2 exchange backed by BoringSSL (native {@code libmeridian_spake2.so}).
API mirrors what libadb's PairingAuthCtx expects.
```

- Methods (5): Spake2Context, destroy, generateMessage, isDestroyed, processMessage

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/crypto/Spake2Role.java (6 lines)

```text
Spake2Role: SPAKE2 roles. ADB pairing clients are always {@link #Alice}.
```


### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/net/HelperClient.java (121 lines)

```text
HelperClient: Client half of the loopback TCP protocol spoken with {@code ElevationServer}.
```

- Methods (3): HelperClient, abandon, call

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/net/Protocol.java (55 lines)

```text
Protocol: Length-prefixed JSON frames exchanged between the app (client) and the shell-uid
helper (server) over a TCP socket bound to 127.0.0.1 only.
Frame = 4-byte big-endian length + UTF-8 JSON. First client frame must carry the
shared {@code token} the app passed to the helper on its command line.
```

- Methods (2): readFrame, writeFrame

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/pair/AdbConnectionManager.java (39 lines)

```text
AdbConnectionManager: Concrete AbsAdbConnectionManager that stores the ADB identity in
{@link AdbKeyStore} (Android Keystore–wrapped).
```

- Methods (1): AdbConnectionManager

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/pair/PairingSession.java (91 lines)

```text
PairingSession: Discovers {@code _adb-tls-pairing._tcp} via NsdManager and pairs with the
six-digit code the user typed. No IP/port typing required.
```

- Methods (3): PairingSession, cancel, pairWithCode

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/AppPriority.java (149 lines)

```text
AppPriority: Shell-uid priority changes. These are the commands {@code shell} can actually run.
CPU and GPU clocks are not in this list.
```

- Methods (7): Outcome, Report, Step, combine, parse, steps, validPackage

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/ElevationServer.java (246 lines)

```text
ElevationServer: Privileged helper that runs as the shell uid. Started by Meridian Core over ADB
via {@code app_process} with this class as the entry point. It listens on an
TCP port on 127.0.0.1 (loopback only; SELinux blocks apps from shell-owned
unix sockets on newer Android builds), accepts only clients that present the one-shot token that
was passed on the command line, and executes a small allowlist of commands.

<p>This class must stay free of Android framework calls that are unavailable to
a bare {@code app_process} process (no Context, no Binder ServiceManager).
```

- Methods (2): ElevationServer, main

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/HelperStarter.java (179 lines)

```text
HelperStarter: Pushes a small starter script and launches {@link ElevationServer} as the shell
uid via {@code app_process}, the same technique Shizuku uses. The helper's DEX
is our own APK (which already contains ElevationServer).
```

- Methods (3): HelperStarter, Started, start

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/ShellStreams.java (17 lines)

```text
ShellStreams: ADB shell streams report a finished command and a dead socket with almost
the same words. Only the finished-command form ends with a period.
```

- Methods (1): commandFinished

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/server/TokenCheck.java (15 lines)

```text
TokenCheck: The helper's one-time token, compared in constant time (no early exit that a timing probe could read).
```


### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/store/AdbKeyStore.java (162 lines)

```text
AdbKeyStore: Holds the app's ADB identity (RSA-2048 key + self-signed cert that adbd trusts after
pairing). The key material is encrypted at rest with an AES-256-GCM key that never
leaves Android Keystore, and lives in no-backup storage so it is not copied off-device.
```

- Methods (3): AdbKeyStore, ensure, forget

### apps/core/android/elevation/src/main/java/com/meridian/core/elevation/util/CommandLog.java (62 lines)

```text
CommandLog: Append-only local log of every privileged command. Never leaves the device.
```

- Methods (3): CommandLog, append, clear

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AbsAdbConnectionManager.java (525 lines)

- Methods (20): autoConnect, close, connect, connectTcp, connectTls, disconnect, getAdbConnection, getApi, getHostAddress, getPort, getTimeout, getTimeoutUnit, isConnected, isThrowOnUnauthorised, openStream, pair, setApi, setHostAddress, setThrowOnUnauthorised, setTimeout

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbAuthenticationFailedException.java (15 lines)

- Methods (1): AdbAuthenticationFailedException

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbConnection.java (756 lines)

- Methods (16): Builder, build, close, connect, create, getMaxData, getProtocolVersion, isConnected, isConnectionEstablished, open, setApi, setCertificate, setDeviceName, setHost, setPort, setPrivateKey

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbInputStream.java (44 lines)

- Methods (4): AdbInputStream, available, close, read

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbOutputStream.java (40 lines)

- Methods (4): AdbOutputStream, close, flush, write

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbPairingRequiredException.java (8 lines)

- Methods (1): AdbPairingRequiredException

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbProtocol.java (498 lines)

- Links (1): https://github.com/aosp-mirror/platform_system_core/blob/6072de17cd812daf238092695f26a552d3122f8c/adb/protocol.txt
- Methods (12): generateAuth, generateClose, generateConnect, generateMessage, generateOpen, generateReady, generateStls, generateWrite, getMaxData, getProtocolVersion, parse, toString

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AdbStream.java (303 lines)

- Methods (8): available, close, flush, isClosed, openInputStream, openOutputStream, read, write

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/AndroidPubkey.java (245 lines)

- Links (1): https://android.googlesource.com/platform/system/core/+/e797a5c75afc17024d0f0f488c130128fcd704e2/libcrypto_utils/android_pubkey.cpp
- Methods (4): adbAuthSign, decode, encode, encodeWithName

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/ByteArrayNoThrowOutputStream.java (25 lines)

- Methods (3): ByteArrayNoThrowOutputStream, close, write

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/KeyPair.java (39 lines)

- Methods (5): KeyPair, destroy, getCertificate, getPrivateKey, getPublicKey

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/LocalServices.java (272 lines)

```text
LocalServices: Local services extracted from the <a href="https://cs.android.com/android/platform/superproject/+/master:packages/modules/adb/client/commandline.cpp">ADB client</a>
for easy access.
```

- Links (1): https://cs.android.com/android/platform/superproject/+/master:packages/modules/adb/client/commandline.cpp

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/PRNGFixes.java (319 lines)

- Methods (2): LinuxPRNGSecureRandomProvider, apply

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/PairingAuthCtx.java (134 lines)

```text
Used by Meridian under Apache-2.0. Modified: SPAKE2 is provided by Meridian's
BoringSSL JNI binding (com.meridian.core.elevation.crypto) instead of spake2-java.
```

- Links (2): https://github.com/aosp-mirror/platform_system_core/blob/android-11.0.0_r1/adb/pairing_auth/aes_128_gcm.cpp, https://github.com/aosp-mirror/platform_system_core/blob/android-11.0.0_r1/adb/pairing_auth/pairing_auth.cpp
- Methods (8): createAlice, createBob, decrypt, destroy, encrypt, getMsg, initCipher, isDestroyed

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/PairingConnectionCtx.java (385 lines)

- Links (1): https://github.com/aosp-mirror/platform_system_core/blob/android-11.0.0_r1/adb/pairing_connection/pairing_connection.cpp
- Methods (8): PairingConnectionCtx, PairingPacketHeader, PeerInfo, close, readFrom, start, toString, writeTo

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/SslUtils.java (125 lines)

- Methods (11): checkClientTrusted, checkServerTrusted, chooseClientAlias, chooseServerAlias, getAcceptedIssuers, getCertificateChain, getClientAliases, getPrivateKey, getServerAliases, getSslContext, isCustomConscrypt

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/StringCompat.java (27 lines)

- Methods (1): getBytes

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/android/AdbMdns.java (186 lines)

- Links (1): https://android.googlesource.com/platform/packages/modules/adb/+/eddd2d3a386a83f5d1e14f87a318adef4c2f1a9d/adb_mdns.cpp
- Methods (12): AdbMdns, isRunning, onDiscoveryStarted, onDiscoveryStopped, onResolveFailed, onServiceFound, onServiceLost, onServiceResolved, onStartDiscoveryFailed, onStopDiscoveryFailed, start, stop

### apps/core/android/elevation/src/main/java/io/github/muntashirakon/adb/android/AndroidUtils.java (59 lines)

- Links (1): https://github.com/firebase/firebase-android-sdk/blob/7d86138304a6573cbe2c61b66b247e930fa05767/firebase-crashlytics/src/main/java/com/google/firebase/crashlytics/internal/common/CommonUtils.java#L402
- Methods (2): getHostIpAddress, isEmulator

## Online model and cluster

### shared/web/meridian-net.js, shared (83 lines)

```text
MERIDIAN_NET  meridian-net.js: this app's internet switch, for the page (3.0.00, every app, loaded before anything else).

   The app goes online only while its own switch (MeridianNet, kept in the app, works without Core) AND the family's master
   switch in Meridian Core are on. Loopback (127.0.0.1: the local model servers) and the app's own files are never the
   internet and are always allowed. In Core's own page the same two switches come from Core's settings (master and Core's).
   Every request the page makes goes through here: fetch, XMLHttpRequest, WebSocket, EventSource and window.open; the native
   calls that go online (web search, model downloads, online models) ask MeridianOffline(url) first.
   Nothing here can stop a program run in Termux: that is Core's hard offline (Android's VPN).

   MeridianOffline(url)      "" when url may load now, else the reason (one sentence for the owner)
   MeridianNetState()        {app, master, online, hard}
   MeridianNetSet(on)        this app's own switch
   MeridianNetProbe()        one real connection attempt to the internet, not through this gate: {reached, ms, why}
```

- Exports (4): MeridianNetProbe, MeridianNetSet, MeridianNetState, MeridianOffline
- Uses (1): MeridianData
- Typed ports (1): prm.suite
- Functions (4): local, offline, state, suite

## Knowledge and memory

### apps/core/web/hub-knowledge.js (92 lines)

```text
2026-11-16: Settings > Knowledge on Core's own page. The learned cards the apps share through Core (shared/web/meridian-learn.js,
   window.MeridianData = HubData.java). Cards with the same fingerprint are joined by themselves in every app; cards that only look
   alike are listed here, and only the owner joins them (Merge) or keeps them apart (Keep both; not asked again). Core's daily notice
   (LearnDaily.java) counts the same pairs and opens this review when tapped. Nothing here scrolls or moves the page by itself.
```

- Exports (1): MeridianData
- Uses (1): MeridianLearn
- Buttons (2): Keep both, Merge
- Functions (8): ML, cardHtml, confirms, from, join, libLine, order, paint
- Settings (2): LANG = { python: "Python", c: "C", cpp: "C++", javascript: "JavaScript", typescript: "TypeScript"; SRC = { generator: "the generator", diagnose: "Diagnose", code: "Code on request", user: "you" }

### apps/core/web/meridian-card-outcomes.js (118 lines)

```text
Meridian Core — Knowledge Outcome overview.
   Read-only aggregation. No polling, no writes to learned cards, no Fixer/Sandbox execution.
   Render once when Settings is opened, or when the owner presses Refresh.
   Card outcomes and Sandbox evidence remain separate metrics.
```

- Exports (1): MeridianKnowledgeOutcome
- Uses (2): MeridianData, MeridianLearn
- Buttons (2): Open Health, Refresh
- Functions (12): ML, aggregate, appStats, cards, count, ensure, esc, opened, readSandbox, render, style, summarizeSandbox

### shared/web/meridian-cards.js, shared (299 lines)

```text
MERIDIAN_CARDS  meridian-cards.js 3.0.00: the owner's edits of the knowledge pack, live in every app that has the pack.

   The built-in pack (meridian-knowledge.js) is read-only. The owner changes a card from the Deck's tree, and the change counts
   at once, in this app and in every other one, with no new pack build:
     correct(id, text, link)       what is wrong / what is right, with an optional source link
     addQA(id, q, a, link)         one more question and answer for the card (the tree's "3 questions, 3 answers")
     move(id, branch)              the card belongs on another branch of the One Knowledge Tree
     hide(id) / unhide(id)         the card stops being offered; undone at any time
     tested(id)                    "I tested it, it works": the card is PROVEN (the owner's own test)
     add(branch, title, answer, link)  a new card on a branch
   Each edit is an ICM card in the shared learned library (MeridianLearn: Intent = the card's question, Context = the card and
   its branch, Method = the owner's words, Sources = the link) with a fingerprint per card and edit, so the same edit twice is
   one card, and Core syncs it to every app (namespace learned.c). Nothing is deleted: a correction keeps the old answer as
   "Was", and hide is undone by unhide.
   apply() rewrites the loaded cards in memory from those edits (from the original each time, so it can be run again) and
   tells the knowledge engine to build its index again: the next search, the next answer and the Deck see the change.

   Trust, by itself, from what really happened on this phone; a link alone never makes a card PROVEN:
     PROVEN    the owner's tested(), or a Sandbox-proven fix that used the card (MeridianLibrary.put sends Core one outcome per
               card it used under the app's own name; the Mind's arms "<app>:card-proven:<id>" carry them)
     VERIFIED  checkSource(id): the correction's link is opened (MeridianPhone.webGet, through the internet switch) and a passage
               that says what the owner wrote is found there; the passage is kept as the quote
     SOURCE    a correction with a link not checked yet (or the page did not say it: the reason is kept)
     OWNER     a correction with no link

   window.MeridianCards: find(q, n), card(id), cards(), branches(), edits(id), correct, addQA, move, hide, unhide, tested, add,
   apply(), trustOf(id), on(fn)
```

- Exports (1): MeridianCards
- Uses (7): MeridianJobs, MeridianKnowledge, MeridianLearn, MeridianLibrary, MeridianMind, MeridianOffline, MeridianRouter
- Functions (39): K, L, add, addQA, all, apply, branchOf, branches, card, check, checkSource, clean, correct, cwords, edits, field, find, hash, hide, judge, keep, line, move, now, okLink, on, pageText, passage, provenRuns, question, quoteOf, refuse, restore, save, setField, start, tested, trustOf, unhide
- Settings (3): ORIG = {}, HIDDEN = {}, subs = [], lastSig = ""; MAX_TEXT = 4000, MAX_LINE = 600; STOPW = /^(the|and|for|with|that|this|from|what|when|then|than|into|your|have|will|must|should|unt

### shared/web/meridian-knowledge.js, shared (644 lines)

```text
Meridian Family knowledge engine 2026-11-18: the search and the model context over the knowledge pack (3559 cards: 99 proven, 2927 verified, 394 inbox, 139 method). The pack itself is in Meridian Core only (knowledge-pack.json); this engine reads it from Core's mirror. Built by knowledge/pack/build_knowledge.py. Do not edit.
```

- Exports (2): MERIDIAN_KNOWLEDGE_DATA, MeridianKnowledge
- Uses (2): MeridianData, MeridianLearn
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Functions (51): add, agent, boost, browse, card, chip, close, commands, compact, decodeVectors, encodeVectors, endList, ensure, esc, famOf, fill, fold, forModel, forModelAsync, fromCore, groups, helperOf, icmText, idRef, inl, isTask, label, learnedCards, list, look, mdHtml, openCard, paintChips, paintHome, paintList, prefixFor, qaFor, reindex, route, scriptApp, search, setRemoteVectorSearch, setVectors, sizeFor, splitQuery, stats, stem, toks, turn, vectorSearch, words
- Settings (12): STOP = {}; PHRASES = [; HAS_EN = {}; TRUST = { proven: 1.25, verified: 1.15, inbox: 1.0, method: 0.8 }; APPS = {; HELPERS = [; APP = scriptApp(); CARD_CHARS = 3600; FAMILY = [; VECTOR_INDEX = null, VECTOR_REMOTE = null; CSS = "#mkb{position:fixed; CMD0 = /^(pkg|apt|apt-get|dpkg|pip|pip3|python3?|npm|node|git|curl|wget|ls|cat|head|grep|echo|mkd

### shared/web/meridian-learn.js, shared (552 lines)

```text
Meridian Family: what the models learned by themselves, kept in ICM layout (Jake Van Clief's Interpretable Context Methodology).
   Each card: Intent, Context, Method, sources, date, evidence grade. Tier "learned" sits between proven and method.
   Kept in the app (m-learned; Chat, Gaming, Parallel and NullCloud share it through Meridian Core) and, when Termux is linked, written as
   ~/meridian-library/learned/<category>/<slug>.md with one line per card in ~/meridian-library/learned/INDEX.md.
   Before saving, a close card is searched first: if one exists it is improved instead of adding a duplicate.
   2026-11-12: fromReply() reads a model's answer in any of the four model apps: a LEARN_CARD block becomes a learned card (ICM
   policy, fail closed: never proven, no secrets / personal data / prices, no copy of a card it was given, a source counts only
   when it was really in the conversation), and OPEN_APP: <app> (or "open Parallel" / "otvori Gaming") becomes a one-tap Open
   button for that Meridian app. Nothing opens without a tap.
   2026-11-12 (honesty pass): a block needs Title, Intent and Method and must be finished (END_CARD or Category); the template
   placeholders are refused; a source is evidence only for the exact URL the app used; "don't open X" gives no button; learned
   cards go to a model marked unreviewed with their evidence grade. The model can still ignore LEARN_CARD or OPEN_APP: then
   nothing is saved and no button appears (a save or a button only comes from a block or line really in the reply).
```

- Exports (1): MeridianLearn
- Uses (3): MeridianData, MeridianKnowledge, MeridianSecrets
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Home paths (3): $HOME/meridian-library/learned, ~/meridian-library/learned/, ~/meridian-library/learned/INDEX.md
- Functions (69): D, absorb, accepts, all, all_, app, bag, body, bury, byFp, canon, category, check, chipsHtml, clean, cnt, commit, coreMode, cover, duplicates, esc, fail, fam, fileOf, forModel, fpOf, fromReply, hash, index, indexMd, joinCounts, joinSameFp, keepBoth, keySentences, legacyCards, local, merge, newer, note, now, openApp, parse, personal, pick, q, qWords, qaCard, question, remove, restore, same, save, saveSyncState, scrub, search, slug, sourcesOf, strip, sync, syncState, textFp, toMd, touch, union, words, words4, working, writeLocal, writeOut
- Settings (14): KEY = "m-learned", MAX = 3000, SYNC_KEY = "m-learned-sync", NS = "learned.c", TOMB_DAYS = 120; STOP = /^(the|and|for|with|that|this|from|what|how|why|when|where|which|your|you|are|was|can|does; APPS = { gaming: function (c) { return c.category === "gaming" || c.from === "gaming" || c.from =; QSTOP = /^(the|a|an|and|or|but|of|to|in|on|at|for|with|by|from|as|is|are|was|were|be|been|it|its|t; FAMILY = [; KEY_RX = /^\s*[-*>]*\s*[*_]*(title|naslov|intent|namjera|context|kontekst|method|metoda|steps|korac; KEYS = { title: "title", naslov: "title", intent: "intent", namjera: "intent", context: "context"; START = /^[ \t>*_`#-]*LEARN_CARD\b[*_`: \t]*$/i, END = /^[ \t>*_`#-]*END_CARD\b[*_` \t]*$/i, FENCE; OPEN_RX = /^[ \t>*_`-]*OPEN_APP[*_`]*\s*:\s*[*_`]*\s*(?:meridian\s+)?([a-z.]+)[*_`]*\s*$/i; SAY_RX = /\b(?:open|otvori|go to|switch to|continue in|nastavi u|idi u|prebaci se u)\s+(?:the\s+)?(; NEG_RX = /(?:\b(?:don'?t|do not|never|no need to|not|nemoj|ne|nemojte)\s+(?:\w+\s+)?)$/i; SECRET_RX = [; CATS = { termux: 1, "local-ai": 1, android: 1, meridian: 1, gaming: 1, reading: 1, windows: 1, ge; TEMPLATE_RX = /^(short title|what it is for|the steps, one per line|phone, app, versions, when it applie

### shared/web/meridian-mem.js, shared (103 lines)

```text
meridian-mem.js (3.0.16): what a page does when the phone runs short of memory, before Android has to end it.

   From the owner's Meridian Core Runtime v3.2.2 (meridian-mem.js). The state comes from Core's Memory Governor
   (MemoryGovernor.kt): in Core's own page as window.MeridianMem(state, meta) from Core, in the family apps from the
   tlm.mem port (MeridianBus). NORMAL, LOW or CRITICAL; meta = { availPct, availMB, totalMB, pssMB, valid, source, reason }.

   LOW:      registered caches are cleared (registerCache), pictures with data-src that are off screen let go of their
             pixels (they come back when scrolled to).
   CRITICAL: also everything marked data-meridian-discardable="true" is emptied, canvases marked the same way are cleared
             (and redrawn on recovery through registerCanvasRecovery), and the living background (MfxGL) holds its last
             still frame instead of drawing.
   back to LOW or NORMAL: pictures in view come back, canvas recovery runs, the background draws again.

   Changed from v3.2.2: canvases are cleared only when they are marked discardable (v3.2.2 cleared every canvas without a
   keep-alive mark, which would blank the apps' charts and tools that never registered a redraw); the state also comes from
   the tlm.mem port, so the four apps need no receiver of their own. Nothing here lowers quality while memory is NORMAL.

   window.MeridianMemory = { currentState, lastMeta, onStateChange(fn) -> off, registerCache(name, fn),
                             registerCanvasRecovery(name, fn) -> off, handleState(state, meta) }
```

- Exports (2): MeridianMem, MeridianMemory
- Typed ports (1): tlm.mem
- Functions (1): subscribe

## Assistant (Aurora) and voice

### shared/web/meridian-aurora.js, shared (830 lines)

```text
MERIDIAN_AURORA  meridian-aurora.js 3.0.10: Aurora, the assistant, in all five apps (the Deck loads this file).

   She is not a script that reads out steps. She works from what is true on this phone, now:
     memory      Core data "aurora/state": met, your name (auralis/name, shared with her voice), what she has shown and
                 what was done, what she already told you (so nothing is said twice). Kept in Core, so all five apps share it.
     the screen  which app and page you are on, the page's own title and words, the controls on it (the Deck's discover)
     the state   setup, Health, look-alike cards, running work, the phone: read from Core each time, never assumed
   What she does:
     first meeting   she introduces herself, asks your name, offers to show you around or to let you explore alone
     the tour        goals with a real check each: what is done is said and skipped; a goal shows its control on the
                     screen (a ring that follows it) and is done when you did it, not when she finished talking
     conversation    what she understands by herself (guide me, next, repeat, what is this, where am I, what now, I will
                     go on alone, small talk, the Deck's commands, cards that answer a question); anything else goes to
                     Chat's model when it runs on this phone, with the screen and the cards as its context. No model
                     running: she says so plainly and says what she can do.
     she speaks up   rarely, once per thing: look-alike cards to merge, something in Health that needs you, work you
                     are benchmarking; never while you type, never twice in three minutes
   Her words are shown on a short card beside the orb (her button above it); she also speaks them when her voice is on the phone.
   3.0.12: she runs only when you tap her button or say "Aurora" (and once at start: the first meeting, a tour going on);
   a conversation that ended closes 3 s after her last word. The first meeting can be turned off in the Voice studio.
   You move her card by holding it anywhere (its buttons, words and field too) and moving past a few px; a tap stays a tap.
   Where you put it is yours: kept for all five apps, never moved for you; a double tap on her header puts her back. Her own
   place (nothing put) is left of the orb, off the deck; while her card shows she lifts the orb above it.
   MeridianAurora: open, close, hear(text) -> handled, say(text, chips), tour(), state()
```

- Exports (1): MeridianAurora
- Uses (7): MeridianData, MeridianDeck, MeridianKnowledge, MeridianLearn, MeridianPulse, MeridianVoice, MeridianWork
- Functions (74): C, J, afterPaint, ago, alone, answer, appTour, aside, benching, button, cardsFor, close, control, core, covers, data, docked, dodge, esc, explain, facts, finish, firstWords, fold, health, hear, idle, inside, intro, isManual, jobs, keep, layout, leaveDeck, load, manualFor, mark, meet, meridianDocs, meridianHits, mine, missingSetup, model, move, name, notice, openApp, openSettings, panel, partFor, pause, place, placed, put, raise, save, say, screen, setName, setup, show, showHealth, shown, speak, spot, start, step, still, style, suggest, typing, waitingCards, watchHeat, you
- Settings (10): NAMES = { core: "Core", chat: "Chat", gaming: "Gaming", parallel: "Parallel", nullcloud: "NullClou; PKG = { core: "com.meridian.core", chat: "com.meridian.chat", gaming: "com.meridian.shell.gaming; ABOUT = {; KEY = "meridian-aurora"; CSS = "html.mau-open *:not(#mau):not(#mau *){-webkit-backdrop-filter:none!important; LOTUS = "<svg viewBox=\"0 0 40 40\"><defs><linearGradient id=\"maulg\" x1=\"0\" y1=\"0\" x2=\"0\"; CHIPICON = { "What should I do?": '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>', "W; POS = "meridian-aurora-pos"; GOALS = [; COMMON = { phone: 1, page: 1, data: 1, work: 1, search: 1, library: 1, client: 1, shell: 1, learn:

### shared/web/meridian-voice-studio.js, shared (384 lines)

```text
Aurora's Voice studio (3.0.00): her voice, made the way the Theme Studio makes the look. Opens from Core's Settings and
   from the Command deck in every app (MeridianVoiceStudio.open()). One engine does it all: Aurora's, inside Meridian Core
   (Auralis: Kokoro through sherpa-onnx); nothing leaves the phone, nothing runs in Termux.
     Voice   her voice from shares of Kokoro's voices (Aurora is Aoede 60 % with Isabella 40 %) and her speed; a test
             sentence; Save makes it hers in every app
     Better  A or B: two versions of her, you pick the one you like; the next pair starts from your choice and the steps
             get smaller, so she settles where you like her. The model does not change: her sound does, by your choices
     Words   how she says words: say the word and she finds how you say it (her closest versions, played; you pick, and move
             the stress by ear), or write how it sounds; play, keep, remove
```

- Exports (1): MeridianVoiceStudio
- Uses (1): MeridianData
- Buttons (22): A is better, Another B, Aurora as she was made, B is better, Close, Download, Download her voice, Hear her, Hold to talk, Keep, Keep: ' + esc(L.ipa || L.options[L.pick].ipa) + ', Revision ' + r + ', Save, Save as Aurora, Start listening, Stop, Stop listening, This one, Undo, ▶ Play, ▶ Play A, ▶ Play B
- Functions (38): afterMic, body, changes, changesHtml, click, clone, close, core, coreSync, ears, earsBody, earsDo, earsRead, earsTick, get, hello, input, introOn, json, keepWord, line, load, logChange, mixer, myName, newPair, norm, open, paint, play, save, setWord, slider, stresses, style, toast, undo, voiceReady
- Settings (8): AURORA = { blend: { af_aoede: 0.6, bf_isabella: 0.4 }, speed: 1 }; FEMALE = ["af_aoede", "af_bella", "af_heart", "af_kore", "af_sarah", "af_nicole", "af_nova", "af_sk; MORE = ["am_adam", "am_michael", "am_eric", "am_liam", "am_onyx", "bm_george", "bm_lewis", "bm_da; NAME = function (k) { var p = k.split("_"); PRESETS = [["Aurora", AURORA.blend], ["Bella", { af_bella: 1 }], ["Aoede", { af_aoede: 1 }], ["Kore"; REASON = { TOO_SHORT: "too short", LOW_SNR: "too quiet for the room", CLIPPED: "too loud (distorted; FEAT = { PITCH_ST: ["Pitch", " st"], PITCH_RANGE_ST: ["Pitch range", " st"], LEVEL_DB: ["Loudness; VOW = "ɑæaʌɛeəɪiɔoʊuɜɚᵻɐ"

### shared/web/meridian-voice.js, shared (119 lines)

```text
Meridian's voice and ears in every app (3.0.00).
   One voice, one engine: Aurora lives in Meridian Core (Auralis: Kokoro, speech recognition and the wake word through
   sherpa-onnx, on the phone). Every app asks Core; nothing runs in Termux, nothing leaves the phone, no port is used.
   The one setting, "speak answers", is kept in Core (voice/prefs), so it is the same in all five apps.
     MeridianVoice.ready()          true when she can speak (her voice is on the phone, in Core)
     MeridianVoice.say(text)        speak (always, when asked directly); stop()
     MeridianVoice.listen(cb)       first call: she listens (as while holding to talk) until you pause or call again; cb(text, err)
     MeridianVoice.resume()         3.0.15: her ears back on in an app when you had them on (Core's PendingIntent)
     MeridianVoice.why()            3.0.15: why her ears are off, in Core's words ("" when nothing is missing)
     MeridianVoice.speaks() / setSpeaks(on)   speak answers by themselves (Chat's answers, the morning brief)
```

- Exports (1): MeridianVoice
- Uses (1): MeridianData
- Functions (19): core, emit, finish, heard, listen, plain, poll, prefs, ready, release, resume, say, setSpeaks, soon, speaks, startEars, state, stop, why

## Health, care and maintenance

### apps/core/web/hub-care.js (58 lines)

```text
3.0.00: Settings > Mind & Caretaker on Core's own page (window.MeridianData = HubData.java).
   Core's Mind: what the suite knows (cards, sources, outcomes) and the Trust Ledger's integrity.
   The Caretaker: the moment's focus and load, the learned rest window, the last upkeep, file upkeep waiting for your answer,
   the switch "may clean temporary files on its own", and the records it retired (restorable for 90 days).
```

- Exports (1): MeridianData
- Buttons (3): Allow, Always allow, Restore
- Functions (7): J, after, ago, api, paint, paintConst, setSwitch
- Settings (2): TASK = { rollup: "Folded old outcomes", optimize: "Compacted the index", merge: "Merged near-dupl; STATE = { ONLINE: "Online: everything works.", DEGRADED: "Degraded: one service is isolated

### apps/core/web/hub-health.js (102 lines)

```text
3.0.00: Settings > Health on Core's page (window.MeridianData.maint = HubData.java > core.mind.Maintenance).
   One line at the top (all good, or how many things need you), the mode (Read: Core only shows; Read-write: Core also
   repairs the safe ones by itself, at most 3 tries a day each, never while autonomy is suspended), and one row per problem:
   what happened, why it matters, Repair (what it does is written under it) and Leave it (hidden for a day).
   A problem only you can fix says where to tap instead of Repair.
```

- Exports (1): MeridianHealth
- Uses (1): MeridianData
- Buttons (1): Leave it
- Functions (7): J, ago, api, follow, outcome, paint, row
- Settings (1): WORD = { PASS: "worked", FAIL: "did not help", UNRESOLVED: "not sure yet", BLOCKED: "not allowed

### apps/core/web/hub-setup.js (83 lines)

```text
Meridian's setup on Core's page (3.0.00). Core sets up everything the suite needs by itself (MeridianSetup): Aurora,
   the translator, Termux's part with the 0.6B embedding model. Until it is done, a card over the 3D menu shows what is
   happening and why, with one button when something needs you (download on mobile data, install Termux, the one line in
   Termux). Then the one question about presets (Qwen3.5-4B with Meridian's 14 adapters); No is never asked again.
   Settings › Meridian setup and › Presets show the same, and keep a Download for every preset not on the phone.
```

- Exports (1): MeridianSetupUI
- Buttons (8): Add it, Download (' + p.gb + ' GB), Hide, Later, No, Not now, Try again, Yes, download it
- Functions (10): call, done, esc, overall, paint, pct, presetsHtml, question, stepsHtml, tick
- Settings (1): NEEDS = {

### apps/core/web/hub-startup.js (16 lines)

- Functions (2): end, skip

### shared/web/meridian-pulse.js, shared (236 lines)

```text
MERIDIAN_PULSE  meridian-pulse.js 3.0.00: the suite watching itself and the world, in every app (pinned per app).

   One record, in Meridian Core (shared data, the same for every app; nothing is copied into an app):
     pulse.know    one snapshot of the knowledge per day: cards by status, questions answered, learned cards, the owner's
                   corrections, sources checked, cards proven by work on this phone
     pulse.adapt   each adapter's day (uses, passed, failed), folded from Core's evr.adapter, which keeps only its newest 100:
                   the history stays after the events are gone (pulse.adseen marks how far it was folded)
     radar.item    the Morning Radar's items (NullCloud collects them, NcRadar); ranked here against the One Knowledge Tree
   Read where they already are, never a second reader: the models' scores from the Mind's arms (Model Lab writes
   chat:model:<test>|<model>), the phone from Core's telemetry (tlm.phone), the trust from MeridianCards.

   MeridianPulse.knowledge()    the knowledge right now          snapshot()  today's snapshot into Core (once in 6 h)
   MeridianPulse.history(n)     the snapshots, oldest first      growth()    what changed in 1 and 7 days
   MeridianPulse.models()       {test: [{name, score, n}]}, best first, from the arms
   MeridianPulse.fold() / adapters()   the adapters' days; per slot: 7-day uses and pass rate, a 14-day series
   MeridianPulse.radar(n)       the Radar's items, ranked: closeness to the tree, newness, the phone's own stack
   MeridianPulse.phone()        {hot, temp, ram, battery, at} from Core's telemetry, or null
   MeridianPulse.advice()       the upgrade advisor: what to do next, each with the evidence it rests on
   MeridianPulse.morning()      one screen's worth: growth, the Radar's top, the advice, the phone
   Without Core everything answers empty: the apps keep working on their own. No model anywhere here.
```

- Exports (1): MeridianPulse
- Uses (6): MeridianCards, MeridianData, MeridianKnowledge, MeridianLearn, MeridianMind, MeridianTelemetry
- Typed ports (2): evr.adapter, tlm.phone
- Functions (26): adapters, advice, arms, before, brief, briefSeen, core, d, day, delta, fold, get, growth, history, knowledge, list, models, morning, phone, put, radar, radarSeen, radarState, s, snapshot, start
- Settings (3): DAY = 864e5, SNAP_EVERY = 6 * 3600e3; TEST = { speed: "Speed", tools: "Tool calling", code: "Code", json: "Structured output", reason:; STACK = /\b(llama\.?cpp|gguf|ggml|termux|android|qwen|gemma|llama|mistral|phi|lora|quantiz|vulkan|

### shared/web/meridian-report.js, shared (145 lines)

```text
Report a problem: the same form in all five apps (Settings).
   The app writes the report; the person reads all of it, then posts it on GitHub with their own account
   (kukirin-ui/meridian-releases, public) or sends it by email. Nothing leaves the phone by itself: both
   buttons are plain links, opened only by the person's tap (NavGuard: https and mailto, main frame, gesture).
   No token, no account data, no email address of the person is read.
   MeridianReport.button()  the Settings row        MeridianReport.open()  the form
```

- Exports (1): MeridianReport
- Links (1): https://github.com/kukirin-ui/meridian-releases
- Buttons (3): Close, Copy the report, Report a problem
- Functions (12): appName, appVersion, close, esc, ghUrl, keep, mailUrl, onKey, open, phone, report, sync
- Settings (5): REPO = 'https://github.com/kukirin-ui/meridian-releases'; MAIL = 'kalyx.solutions@proton.me'; MAX_URL = 7000; APPS = { www: 'Chat', www_gaming: 'Gaming', www_parallel: 'Parallel', www_nullcloud: 'NullCloud',; CSS = '' +

### shared/web/meridian-watch.js, shared (237 lines)

```text
MERIDIAN_WATCH  meridian-watch.js (3.0.32): the family's eyes, in every app.

   1. The Termux window. Every command an app sends to Termux or to Core's helper opens a small black window with the
      command and, when it ends, what it printed; it closes as soon as the command ends (no fade, no effect). A command that
      never opens a window never reached Termux. Secrets (keys, tokens, passwords) are masked; long base64 is shortened.
      It watches the routes themselves, so no caller has to remember it:
        MeridianPhone.startJob / jobStatus / cancelJob   (Chat, Parallel without Core: one Termux job at a time)
        MeridianWork.start("termux", ...)                (Parallel through Core; the end is read from tlm.work.<app>)
        MeridianExec.run                                 (Core's helper: Gaming's tweaks, Release RAM)
        NC.termuxJob / NC.termux + window.ncJob          (NullCloud)
      A caller can keep one command quiet (the live window's own reads): MeridianWatch.quiet() right before it starts
      (it covers a command started in the same moment, not a later retry).
      Family setting m-prefs.termwin: "off" turns the windows off in every app (Core › Settings).
   2. The status. What started, stopped or failed anywhere in the family, as it happens: MeridianWatch.say(what, level)
      writes the family's event log (evr.log); every app shows a new warning or error from any app for a few seconds at the
      top, and a tab on the left edge opens the list (newest first, which app, when) with the memory state from Core.
```

- Exports (1): MeridianWatch
- Uses (1): MeridianWork
- Typed ports (2): evr.log, tlm.mem
- Functions (30): add, begin, chunk, close, css, dock, end, esc, head, lines, mask, memState, mount, ncHook, open, paintPanel, paintTab, prefs, pull, say, setWin, show, startStatus, unwrap, winOn, wrapAll, wrapExec, wrapNC, wrapPhone, wrapWork
- Settings (3): APP = String(W.MERIDIAN_APP || "") || "app"; NAMES = { chat: "Chat", core: "Core", gaming: "Gaming", parallel: "Parallel", nullcloud: "NullClou; SECRET = /(gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,}|hf_[A-Za-z0-9]{16,}|sk-[A-Za-z0-

## Links to Core and jobs

### shared/web/meridian-schema-runtime.js, shared (44 lines)

```text
Shared, fail-closed JSON Schema subset for Meridian capability boundaries.
```

- Exports (1): MeridianSchemaRuntime
- Functions (6): contractCheck, equal, kind, register, validate, walk

## Security and identity

### apps/core/web/hub-identity.js (2 lines)

- Exports (1): MERIDIAN_APP

### shared/web/meridian-secrets.js, shared (99 lines)

```text
MERIDIAN_SECRETS  meridian-secrets.js (3.0.1.4, shared, pinned per app): the family's one secret sanitizer.

   Why one: Repro Lab, the training traces and Android Lab each had their own list, and the lists disagreed (one missed
   "sk-" keys, one missed "hf_" tokens, none masked a password inside a URL). A secret that one path masks and another
   keeps is a leak. Every path that keeps, shows, logs or sends text asks this file, in the browser and in Termux:
     mask(text)        the text with every secret replaced by <SECRET> (a private key block by <SECRET private key>)
     count(text)       { text, masked }: the same, with how many were replaced
     scan(text)        [{ rule, n }]: which kinds of secret a text holds and how many, never the values (for a warning)
     deep(value)       a copy of a JSON value: strings masked, and a key that names a secret (password, token...) masked whole
     secretName(name)  does an environment variable's or field's name say it holds a secret
     sed()             the same rules as a GNU sed -E script (one rule a line), so Termux masks output before it reaches a
                       disk log, a tee or the runner's answer: the raw text never lands anywhere
   The rules are prefix and shape rules adapted from gitleaks' default config (github.com/gitleaks/gitleaks,
   config/gitleaks.toml, MIT licence): GitHub, OpenAI/Anthropic style sk-, Hugging Face, AWS, Google, Slack, Groq,
   GitLab, npm, Stripe, Telegram, JWT, private keys, Bearer/Basic headers, cookies, user:password@ in URLs, and
   name = value assignments whose name says secret. Like gitleaks without entropy, it prefers masking too much to too
   little. Every rule's source is written in the part of regex syntax JavaScript and POSIX ERE share (\s is turned into
   [[:space:]] for sed), so the browser and Termux run the same rules.
```

- Exports (1): MeridianSecrets
- Functions (7): count, deep, ere, mask, scan, secretName, sed
- Settings (5): RULES = [; KEY_BEGIN = "-----BEGIN [A-Z ]*PRIVATE KEY-----", KEY_END = "-----END [A-Z ]*PRIVATE KEY-----"; KEY_RE = new RegExp(KEY_BEGIN + "[\\s\\S]*?(" + KEY_END + "|$)", "g"); COMPILED = RULES.map(function (r) { return { id: r[0], re: new RegExp(r[1], "g" + r[2]), rep: r[3] }; NAME = /(KEY|TOKEN|SECRET|PASS|AUTH|COOKIE|CRED|SESSION|PRIVATE)/i

## Core hub

### apps/core/web/core.js (297 lines)

```text
Meridian Core's page. Behind it, Core's picture alive (the shared living background, mfx-gl.js: the sphere in its
   gyroscope rings); in front, black-and-white blocks that do Core's real jobs (Core's own code, in the same app):
   helper connect / disconnect, pairing, priority, family, activity log, settings, update check. Blocks tilt with the
   phone and catch a white glint.
```

- Exports (1): MeridianCorePage
- Uses (1): MeridianData
- Typed ports (1): prm.premium
- Buttons (10): &#8249; MENU, Clear log, Close, Connect, Connect over USB, High priority, Normal, Pair, Start pairing, Wireless debugging
- Functions (19): act, blk, close, closeSheet, gb, gpuClock, layoutFamilyLabels, loop, lowLevel, openPage, openSheet, paintSheet, premiumOn, premiumSet, refresh, seg, tilt, toast, usbLive

### apps/core/web/hub-helpers.js (106 lines)

```text
3.0.00: Settings > Helpers & heat limits on Core's own page (window.MeridianData = HubData.java, Core's Mind.suite).
   One switch per app's model-free helper, and the owner's Heat Guard / Safeguard limits that every app follows.
   The same settings are on prm.suite, so a change here reaches all five apps at once (Chat's Phone page shows the limits too).
```

- Exports (1): MeridianData
- Uses (1): MeridianNetProbe
- Typed ports (1): prm.suite
- Buttons (2): Check the connection, Download the Croatian pack
- Functions (8): J, api, btn, get, langRow, langStatus, paint, set
- Settings (2): HELPERS = [; SENS = [["batt", "Battery"], ["cpu", "CPU"], ["gpu", "GPU"], ["ap", "AP"]]

### apps/core/web/hub-playbooks.js (69 lines)

```text
3.0.15: the first card on Core's page while the engineering playbooks wait for the owner's check.
   Parallel puts thirteen playbooks into Core's Mind as SOURCE (apps/parallel/web/meridian-playbooks.js). This card is the
   pending task: Run sends {kind: "playbook-check"} to Parallel's cmd port with wake (Core opens Parallel; its Sandbox
   runs the drills). Core then shows what it holds: a playbook whose drill passed is OBSERVED (a Sandbox pass, never
   phone-VERIFIED), the rest stay SOURCE. The card reads Core's Mind only (MeridianData.mind query); it stores nothing but
   "asked" and "closed" in this page's own storage.
```

- Exports (1): MeridianPlaybooksCard
- Uses (1): MeridianData
- Buttons (5): Close, Later, Open the Lab, Run again and watch, Run and watch in Parallel
- Functions (7): J, api, esc, held, ls, paint, state

### apps/core/web/hub.js (533 lines)

```text
Meridian Hub shell: raw WebGL2, no dependencies.
   Store -> menu scene (core + fibres + 4 portals) -> dive into the tapped portal -> the app opens.
```

- Exports (3): MeridianBack, MeridianHub, MeridianStore
- Uses (1): MeridianCorePage
- Home paths (2): ~/.termux, ~/.termux/termux.properties
- Buttons (1): Close
- Functions (32): bindTex, blurPass, buildFibres, composite, drawMenu, drawQuad, ease, enter, esc, frameLoop, layoutLabels, leave, licOpen, lowLevel, makeTarget, mountModule, paintPrefs, portalScreen, prefs, prog, readMotion, readState, resize, rnd, runSelfTest, setDive, setPref, sh, startAnim, toTarget, updateTilt, wake
- Settings (17): MODULES = {; PORTALS = [; PORTAL_R = 0.25; LOWQ = /[?&]low/.test(location.search); DPR = Math.min(window.devicePixelRatio || 1, LOWQ ? 1 : 1080 / Math.max(1, Math.min(window.inner; QUAD_VS = '#version 300 es\nin vec2 a; FIB_VS = '#version 300 es\n' +; FIB_FS = '#version 300 es\nprecision highp float; BG_FS = '#version 300 es\nprecision highp float; BLUR_FS = '#version 300 es\nprecision highp float; COMP_FS = '#version 300 es\nprecision highp float; DIVE = [0, 0, 1], ACC = [1, 0.7, 0.3, -1]; LOOK = { idle: [1, ''], thinking: [2.2, 'rgba(255,225,170,.16)'], loading: [1.5, 'rgba(70,140,255; PAL = { meridian: '#48d8ff', mint: '#34d399', amber: '#c4a46a', violet: '#a78bfa', rose: '#fb718; SWATCH = { meridian: 'conic-gradient(from 210deg,#48d8ff,#b45cff,#48d8ff)' }; MOTION_OFF = false, MOTION_GYRO = false; TX_LINE = "mkdir -p ~/.termux && grep -q '^allow-external-apps' ~/.termux/termux.properties 2>/dev/n

## App shell and look

### apps/core/web/hub-theme.js (243 lines)

```text
3.0.00: Settings > Theme Studio on Core's own page. One theme for the whole suite, made here and published on prm.theme;
   every app applies it live (shared/web/meridian-theme.js).
   Meridian is the default and Meridian's own look: each app's living scene with the gyroscope. Everything else is a choice:
   a look from the Looks folder (Meridian's own, Meridian's scene with effects, or a palette from an open project, credited
   with its licence), then any part changed on its own: colours (or all of them from one colour), shape, type, spacing,
   glass, effects (lens glass, tilt, depth, shadows), icons, background, and changes for one app only. Contrast is checked as you go
   (WCAG AA), with a one-tap fix. A theme can be copied out and pasted back as text.
```

- Uses (1): MeridianTheme
- Typed ports (1): prm.theme
- Buttons (7): Back to Meridian, Close, Copy, Fix, Make the palette, Use in all apps, Use the pasted theme
- Functions (19): body, card, close, col, contrastHtml, credited, current, draft, fxWords, get, hexOk, html, iconRow, open, paint, preview, rng, seg, set
- Settings (5): OWN = [; SCENE = [; ICONS6 = ["home", "hardware", "battery", "security", "tools", "library"]; KIND_TEXT = { meridian: "Meridian (default): each app's scene", aurora: "Aurora", nebula: "Nebula", me; TABS = [["looks", "Looks"], ["colors", "Colours"], ["fx", "Effects"], ["shape", "Shape"], ["type"

### apps/core/web/theme-presets.js (382 lines)

```text
Built by tools/themepresets.py from each project's own files (see each preset's credit). Do not edit.
```

- Exports (1): MERIDIAN_THEME_PRESETS
- Links (10): https://github.com/altercation/solarized, https://github.com/atom/one-dark-syntax, https://github.com/catppuccin/palette, https://github.com/dracula/dracula-theme, https://github.com/folke/tokyonight.nvim, https://github.com/morhetz/gruvbox, https://github.com/nordtheme/nord, https://github.com/rebelot/kanagawa.nvim, https://github.com/rose-pine/palette, https://github.com/sainnhe/everforest

### shared/web/mclock.js, shared (121 lines)

```text
mclock.js 2.5.0: GPU and CPU clocks as measured facts with the file each came from. The one reader for every screen.
   Now = the clock right now; Limit = the current cap (gpu_max_clock, devfreq max_freq, scaling_max_freq);
   Min = the current floor (scaling_min_freq, CPU only); Hardware max = the highest step the hardware lists
   (gpu_freq_table, available_frequencies, cpuinfo_max_freq).
   CPU: one group per kernel policy, exactly as each policy's related_cpus says; never merged, never named by guess. A group is
   "Cluster 0-2"; the kernel's own facts (CPU part from /proc/cpuinfo, cpu_capacity) are shown as they are.
   No reasons are guessed. One copy: kit/hubweb/mclock.js, copied to hub/ and inlined verbatim in Chat, Gaming, Parallel.
   MClock.SH  shell lines for Core or root (prints GN|GL|GT|C rows)   MClock.parse(out)  the rows as an object
   MClock.fromRead(read)  the same through MeridianPhone.sysRead (no Core)   MClock.text(c) / MClock.src(c)  display
```

- Functions (15): blank, cpuOf, cpus, facts, fromRead, ids, label, mhz, parse, parts, pct, setParts, src, text, top
- Settings (1): GPU_SETS = [

### shared/web/meridian-deck.js, shared (1801 lines)

```text
MERIDIAN_DECK  meridian-deck.js 3.0.00: one orb, the same in all five apps (pinned per app), holding what that app has.

   The orb (bottom right, drag it up or down; while Aurora's card shows she lifts it above the card, lift(px)):
     tap         the Command deck: search this screen's actions, your pinned shortcuts, the other apps; tiles for what this
                 app offers (below); "Waiting for you" when something waits for the owner
     long press  Running tasks: every job Core runs for any app (model calls, Termux, shell), live, tap to go there
     Ctrl+K      the Command deck from a keyboard; Esc and Android Back close the top layer first
   The orb's ring turns while work runs anywhere in the family, and its badge counts it (gold: something waits for you).

   Tiles, by what the app really has (checked when the deck opens, not assumed):
     an app with the knowledge (Core, Chat, Parallel, NullCloud: meridian-cards.js and the pack from Core's mirror)
       Find a card       describe it in your own words, tap it to read and change it
       Knowledge tree    the One Knowledge Tree in 3D with its own search: a branch for its cards, a card for what it says,
                         its trust and Correct, + Q&A, I tested it, Move, Evidence, Hide; + a new card on a branch
       Apps and pages · Running tasks · Flight recorder
     an app without it (Gaming)
       Apps and pages · Running tasks
     every app: Flight recorder, what the family did, in order (Core's event log, its jobs, the results of work)
   Every change to a card goes through MeridianCards and counts at once in every app with the knowledge. The daily merge
   (once a day, nothing new means nothing) runs where the learned library is. Motion off keeps everything still.

   MeridianDeck: open, tray, close, back, card, branch, tree, find, pages, evidence, daily, waiting, review, merged, graph, view
```

- Exports (1): MeridianDeck
- Uses (11): MeridianAurora, MeridianAutoFeed, MeridianCards, MeridianData, MeridianLearn, MeridianMind, MeridianPulse, MeridianTelemetry, MeridianVoice, MeridianVoiceStudio, MeridianWork
- Typed ports (3): evr.log, tlm.mem, tlm.phone
- Termux packages (5): com.meridian.chat, com.meridian.core, com.meridian.nullcloud, com.meridian.parallel, com.meridian.shell.gaming
- Headings (5): Radar this morning, Status, This week, What to do next, Where questions are missing
- Buttons (20): Check the source now, Close, Every detail in Chat · Adapters ›, Keep both, Merge, Open Chat · Model Lab ›, Open Core, Save, What happened, Why did it fail?, ↺ Undo, ⇄ Move, ▶ Read it to me, ◎ Evidence, ✎ Correct, ✎ Correct a card, ✓ I tested it, ✦ Make a card, ＋ New card on this branch, ＋ Q&amp;A
- Functions (143): actions, adopt, adviceCard, afterPaint, ago, ago2, askChat, back, best, branchList, branchOf, branchSheet, briefDue, byApp, byIdL, caption, cardFromText, cardSheet, cards, checkNow, close, closePulse, command, coreData, correctFromText, covered, crashSeen, crashSeenNow, crashSheet, crashText, crashes, daily, data, dayOf, discover, dockOpen, draw, dsave, dstate, el, endedSheet, esc, evidence, fields, findCard, firstWhy, form, fromDeck, goAttr, goPage, goTo, graph, guardWhy, hasKnowledge, heardWatch, hookBack, hue, jobRow, jobs, k2, k3, keys, kick, knowledgeMap, label, learnSig, leaseWatch, lift, makeDock, makeOrb, makeSky, match, mergedSheet, micLive, mixes, motion, num, onRadar, open, openApp, ownerName, pagesSheet, paint, paintFound, paintTab, pairs, phoneChips, phoneNow, phonePaint, phoneWatch, press, proj, pulse, pulseView, radarRow, reasonAsk, recorder, reply, request, resized, review, ring, row, running, save, score, select, selectionWatch, set, setField, sheet, show, shown, shut, signed, size, smallTalk, space, spark, spokenNum, sprite, srcLine, st, start, step, still, style, systemEnded, takeGo, tick, toast, topList, tray, up, vibe, view, voiceOk, waiting, when, whyFailed, withCore, word, words
- Settings (14): APPS = [; RISKY = /\b(delete|remove|wipe|erase|reset|uninstall|revoke|flash|format|clear all|forget|send|run; CSS = ''; MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-; GONE = /^(family map|knowledge graph|knowledge tree|flight recorder|running tasks|port map.*)$/i; TILES = [["Pulse", "◉", function () { pulseView(); SPR = {}, sky = null, skyW = 0, skyH = 0, q = 1, ft = 16, tLast = 0, pickAt = 0; TOPNAME = { 1: "Foundations of Knowledge", 2: "Natural and Formal Sciences", 3: "Life and Health Sci; WORD = { proven: "Tested, works", verified: "Checked against a source", inbox: "Not reviewed yet"; NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9; KIND = { job: "work", event: "event", episode: "result", crash: "stopped" }, filt = "all"; DAILY = "meridian-daily", DAY = 24 * 3600 * 1000, AUTO = 0.92, LOOK = 0.75, waitCache = null, wait; PTABS = [["morning", "Morning"], ["knowledge", "Knowledge"], ["models", "Models"], ["adapters", "A; PAGES = {

### shared/web/meridian-icons.js, shared (3 lines)

```text
Built by tools/themepresets.py from each project's own files (see each preset's credit). Do not edit.
```

- Exports (1): MERIDIAN_ICONS
- Links (3): https://github.com/lucide-icons/lucide, https://github.com/phosphor-icons/core, https://github.com/tabler/tabler-icons

### shared/web/meridian-theme.js, shared (451 lines)

```text
MERIDIAN_THEME  meridian-theme.js: the suite's theme, live in all five apps (3.0.00, pinned per app).

   One theme, made in Core's Theme Studio and published on Core's prm.theme port. Every app applies it at once and again on
   every change; the last one is kept here too (localStorage), so an app opens already in it, also when Core is away.
   No theme = the Meridian default: each app's own living scene with the gyroscope, untouched. That is Meridian's own look and
   it stays the default; everything else is a choice.

   A theme, part by part (any part may be left out: it then stays as Meridian draws it):
     colors   bg, surface, text, muted, accent, accent2, ok, warn, bad          (hex)
     shape    radius 0..32 px, buttons "pill" | "rounded" | "sharp" | "cut", cards "glass" | "solid" | "outline", border 0..3 px,
              rim true|false (the light that travels round windows)
     type     family "system" | "condensed" | "serif" | "mono", weight 400..800 (headings)
     space    "compact" | "regular" | "roomy"
     glass    blur 0..40 px, alpha 0..1
     icons    pack "meridian" | "lucide" | "tabler" | "phosphor" (navigation icons), stroke 1..3, duo true|false
     bg       kind "meridian" | "aurora" | "nebula" | "mesh" | "waves" | "grid" | "stars" | "gradient" | "solid",
              c1 c2 c3 (hex, default bg/accent/accent2), intensity 0..1, speed 0..2, gyro 0..1, grain true|false
     fx       glass 0..1 (a lens at the card's edges that bends whatever lies behind, Meridian's own scene too),
              tilt 0..1 (cards lean with the gyroscope and toward the finger), depth 0..1 (cards and the tab bar float above
              the page and move against it), shadow 0..1 (shadows fall away from one light, so they move as the phone tilts)
     seed     the one colour a theme was made from (MeridianTheme.fromSeed): kept so the Studio can show it again
     apps     { chat|gaming|parallel|nullcloud|core: a partial theme for that app only }
   Every background is driven by the same motion engine as the Meridian scenes (MfxMotion: tilt and twist), runs only while
   the app is on screen, at 30 frames a second (60 on Motion level High), and is one still frame with Motion off.

   MeridianTheme.current()  the theme in force (null = Meridian)
   MeridianTheme.apply(t)   show t in this app now (Core's Studio previews with it)
   MeridianTheme.publish(t) Core's page only: the theme for the whole suite (null = back to Meridian)
   MeridianTheme.contrast(a, b), MeridianTheme.readable(t)  WCAG contrast; the fixes a theme needs to stay readable
```

- Exports (1): MeridianTheme
- Uses (1): MeridianData
- Typed ports (1): prm.theme
- Links (1): http://www.w3.org/2000/svg
- Functions (46): apply, background, bgFrame, bgInit, bgLoop, bgSchedule, bgSize, cached, clean, contrast, css, effects, frame, fromCore, fromSeed, fxCss, fxPrefs, fxPress, fxTick, gam, gyroOn, hex, hexA, icons, ink, lensMap, lensSvg, lightMode, lin, lum, merged, mix, motionOn, num, oklch, one, prefs, preview, readable, rgb, start, style, sync, toOklch, v3, watchIcons
- Settings (9): NAME = W.MERIDIAN_APP || (/www_gaming/.test(path) ? "gaming" : /www_parallel/.test(path) ? "paral; ENUM = { buttons: ["pill", "rounded", "sharp", "cut"], cards: ["glass", "solid", "outline"], fami; CARDS = ".win,.plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.accordion,details; BTNS = "button:not(nav button):not(.ghcore),.btn,.ghost,.chip,.pill,.ghbtn,.ghgo,.ghpill,.x-btn,.; FONTS = { system: 'system-ui,-apple-system,"Roboto","Segoe UI",sans-serif', condensed: '"sans-seri; LIFT = ".plate,.hero,.card,.g4card,.ghcard,.ico,.tile,.nmtile,.pmst,.nmst,.studio-card,.sugitem,.; LENS_URL = ""; VIEW_ICON = { home: "home", hardware: "hardware", system: "system", battery: "battery", security: "sec; KINDS = { aurora: 0, nebula: 1, mesh: 2, waves: 3, grid: 4, stars: 5, gradient: 6 }

### shared/web/mfx-gl.js, shared (437 lines)

```text
Meridian existing living backgrounds (2.5.1): one WebGL2 engine for all five apps. Chat, Gaming, Parallel and NullCloud draw it
   behind their pages; Core draws it inside Core's page in the 3D menu (MfxGL.mount(host), MfxGL.show()).
   Each app's picture (img/bg/<app>.js, the v2.5.1 Meridian picture: the picture, a data map and the picture's own lines)
   comes alive in layers, back to front: room -> particles -> orbits -> motif -> light pillar -> lake.
   - the motif (Chat's face, the dragon, the infinity sign, the cloud, the sphere) stays still and sharp; the layers
     around it move with depth (the room slowly the other way, the orbits a middle amount, the lake the most)
   - light pulses run along the picture's lines, glow spots breathe, light strands with comets race along the lines
   - each app has its own orbit engine (ORBITS) and lake (FS_PHOTO): Gaming crystal shards in opposite directions with
     boost pulses from the CPU load and shock waves; Parallel three streams braided along the infinity sign and lake
     rings crossing in its shape; NullCloud holographic arcs and shards at different tilts and bit streams rising into
     the cloud; Core three gyroscope rings (outer slow, middle the other way, inner precessing) and calm rings with pulses
     from the core; Chat concentric orbits (inner faster) and particles rising from the lake into the portal
   - at start the entrance plays once: the lines rise from the bottom, particles energise, the picture rises into 3D,
     the orbits form, then it settles (a tap skips it)
   Motion: Off = the picture, centred and still. System = no gyroscope. On = the gyroscope in every direction (tilt both
   ways and twist). Level (m-prefs.level, 3.0.16): High = every effect at 60 frames a second, Mid = fewer particles and
   strands, softer glow, at 60, Low = the same picture as Mid at 30 frames a second. System follows Android's
   "Remove animations" (then it is still). Nothing is drawn while the app is hidden.
```

- Functions (26): accTick, accent, busyNow, cover, drop, frame, freeLines, isLight, lines, loadPhoto, loop, mount, orbitBuffer, photoTex, prefsNow, prog, quad, readLoad, schedule, sh, size, stableH, strandBuffer, target, tex, use
- Settings (16): NAME = window.MERIDIAN_APP || (/www_gaming/.test(path) ? 'gaming' : /www_parallel/.test(path) ? '; LIB = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); FS_PHOTO = '#version 300 es\nprecision highp float; VS_STR = '#version 300 es\nin vec4 a; FS_STR = '#version 300 es\nprecision highp float; VS_ORB = '#version 300 es\nin vec4 a; FS_ORB = '#version 300 es\nprecision highp float; VS_PT = '#version 300 es\nuniform vec3 tone; FS_PT = '#version 300 es\nprecision highp float; FS_DOWN = '#version 300 es\nprecision highp float; FS_BLUR = '#version 300 es\nprecision highp float; FS_COMP = '#version 300 es\nprecision highp float; STYLE = { concentric: 0, crystal: 1, braid: 2, shards: 3, gyro: 4 }; ORBITS = {; LVL = { low: 1, mid: 1, high: 2 }, FPS = { low: 30, mid: 60, high: 60 }; ACC = accent(), accDirty = false

### shared/web/mfx-sound.js, shared (192 lines)

```text
Meridian sound (2.5.1): one sound engine for all five apps, made live with Web Audio (no sound files).
   The same copy is in Chat, Gaming, Parallel, NullCloud (www, www_gaming, www_parallel, www_nullcloud: mfx-sound.js) and Core's menu (hub/mfx-sound.js);
   tests/soundtest.js keeps them equal to kit/fx/mfx-sound.js.
   Each app has its own world chord: Core warm and low (G), Chat airy (A), Gaming deep (E), Parallel rhythmic (B),
   NullCloud high and glassy (C).
   Three layers:
     Ambient  a very quiet bed that lives with the living background (Sound Full only; none when Motion is Off or Level is
              Low; it fades out while the app is hidden). Chat's brightens while the model answers; Gaming's hum follows
              the CPU load, so it drops when the clocks are held low.
     Taps     an optional short soft click on a tap (a separate switch, off by default).
     Events   Chat: a rising tone when the model starts, a resolve when it ends.
              Gaming: a shockwave on a tap on the scene. Parallel: an Approve tick, a chime when Doctor says Fixed, a low
              tone when a fix or a command fails. NullCloud: a glassy rise when the result is ready.
   Settings (the family store m-prefs, so one change sets all five apps): sound = off | events | full (default events;
   events = the app's moments only, full = events and the ambient bed), taps = off | on (default off),
   vol = low | mid | high (default mid). Android plays it at the media volume. Nothing starts before the first tap
   (Android's rule), nothing plays while the app is hidden, no sound but the ambient bed lasts longer than about a second.
```

- Functions (21): ambientBuild, ambientWanted, arm, bell, bus, busyNow, env, graph, levelLow, load, mode, motionOff, noise, play, prefs, seg, setPref, taps, tick, tone, vol
- Settings (3): NAME = window.MERIDIAN_APP || (/www_gaming/.test(path) ? 'gaming' : /www_parallel/.test(path) ? '; ROOT = { core: 98, chat: 110, gaming: 82.41, parallel: 123.47, nullcloud: 130.81 }[NAME]; VOL = { low: .35, mid: .65, high: 1 }

### shared/web/motion.js, shared (78 lines)

```text
Meridian motion engine (2.3.3): one way every scene reads the phone's movement.
   - Your position when a screen opens (or comes back, or Motion turns on) is zero. Everything after is the difference.
   - Uses the phone's full 3D orientation (quaternion), not the two tilt angles, so lying down, on your side, upside down
     or flat overhead all behave the same (no sudden flips).
   - Dead zone of about 1 degree, low-pass filter on the sensor, step limit against jerks, clamp at about 25 degrees.
   - Hold a new position for about 2 s and the zero slowly moves there. Double tap the background to recentre at once.
   window.MfxMotion.get() -> { x, y, z } in -1..1 (x = left/right, y = forward/back, z = twist). 0 when Motion is off.
```

- Functions (11): clamp, conj, delta, motionOn, mul, norm, onEvent, quat, recenter, setEnabled, slerp
- Settings (1): D2R = Math.PI / 180, RANGE = 25 * D2R

## The app's page (index.html)

### apps/core/web/index.html (206 lines)

- Links (2): https://kukirin-ui.github.io/meridian-site/, https://kukirin-ui.github.io/meridian-site/docs.html
- Headings (1): SETTINGS
- Buttons (24): &#8249; HOME, Check now, Close, Connect Termux, Copy report, Dark, High, Licenses, Light, Low, Merge, Merge all, Mid, OLED, Off, On, Open Theme Studio, Open Voice studio, Read, Read-write, Report a problem, Run now, Run self-test, System

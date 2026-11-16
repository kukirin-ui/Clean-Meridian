package app.meridian.core.bridge

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import app.meridian.core.state.CoreState
import app.meridian.core.state.ElevatedAction
import app.meridian.core.state.Language
import app.meridian.core.state.LinkMachine
import app.meridian.core.state.LinkSnapshot
import app.meridian.core.state.LogEntry
import app.meridian.core.state.Pairing
import app.meridian.core.state.TextSizeLevel
import app.meridian.core.state.ThemeMode
import com.meridian.core.bridge.ActivityLogStore
import com.meridian.core.elevation.Elevation
import com.meridian.core.elevation.server.AppPriority
import kotlin.concurrent.thread
import com.meridian.core.settings.FamilyPrefs
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Bridges Abc's Compose UI ([CoreState]) to the elevation engine, family prefs
 * provider and persisted activity log. Core has no models (2.5.0).
 */
object CoreRuntime {
    @Volatile private var app: Context? = null
    private lateinit var prefs: FamilyPrefs
    private lateinit var logStore: ActivityLogStore
    private val main = Handler(Looper.getMainLooper())

    @JvmStatic
    fun init(context: Context) {
        val c = context.applicationContext
        app = c
        prefs = FamilyPrefs(c)
        logStore = ActivityLogStore(c)

        loadPrefsIntoState()
        reloadLog()
        refreshConnectedApps()
        wirePairing()
        wireElevationListener()
        FamilyCenter.init(c)
        Elevation.get(c).setCommandHook { caller, _, _ ->
            appendLog(caller, ElevatedAction.GRANT_ACCESS)
        }
        val elev = Elevation.get(c)
        publish(LinkMachine.initial(elev.paired()))
        if (elev.paired()) {
            publish(LinkMachine.onProbeStarted(CoreState.link))
            elev.probe()
        }
    }

    /** Resume refresh. Probes only when a paired phone is not already connecting or live. */
    fun onForeground() {
        refreshConnectedApps()
        FamilyCenter.refreshInstalled()
        val phase = CoreState.link.phase
        val idle = phase == LinkSnapshot.Phase.DISCONNECTED || phase == LinkSnapshot.Phase.ERROR
        if (CoreState.link.everPaired && idle) {
            publish(LinkMachine.onProbeStarted(CoreState.link))
            Elevation.get(requireNotNull(app)).probe()
        } else if (idle) {
            // 2026-11-16: never paired (no Wi-Fi): probe() only checks adb in TCP mode on port 5555, quietly.
            Elevation.get(requireNotNull(app)).probe()
        }
    }

    fun applyStart(): LinkMachine.Action {
        val decision = LinkMachine.onStart(CoreState.link)
        publish(decision.snapshot)
        if (decision.action == LinkMachine.Action.RECONNECT) {
            Elevation.get(requireNotNull(app)).reconnect()
        }
        return decision.action
    }

    fun prefs(): FamilyPrefs = prefs

    fun persistSettings() {
        val o = JSONObject()
            .put("theme", if (CoreState.theme == ThemeMode.DARK) "dark" else "light")
            .put("lang", CoreState.language.tag)
            .put("motion", CoreState.reduceMotion)
            .put("haptics", CoreState.haptics)
            .put("notices", true)
            .put("refresh", "auto")
            .put("textSize", CoreState.textSize.name)
            .put("highContrast", CoreState.highContrast)
        prefs.put(o.toString(), System.currentTimeMillis())
    }

    fun appendLog(appName: String, action: ElevatedAction) {
        val time = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
        val entry = LogEntry(time, appName, action)
        main.post {
            CoreState.log.add(entry)
            persistLog()
        }
    }

    fun clearLog() {
        logStore.clear()
        main.post { CoreState.log.clear() }
    }

    fun persistLog() {
        val entries = CoreState.log.map {
            ActivityLogStore.Entry(it.time, it.app, it.action.name)
        }
        logStore.save(entries)
    }

    fun startCore() {
        applyStart()
    }

    fun stopCore() {
        publish(LinkMachine.onDisconnect(CoreState.link))
        Elevation.get(requireNotNull(app)).disconnect()
    }

    /**
     * Opens Developer options at Wireless debugging. Returns "" when a settings screen was opened as asked,
     * otherwise a sentence for the user. Samsung closes Developer options at once, with no error, while they
     * are switched off, which made this button look dead: that case is checked first and said out loud.
     */
    fun openWirelessDebugging(): String {
        val ctx = app ?: return "Core is still starting. Try again in a moment."
        val devOn = try {
            Settings.Global.getInt(ctx.contentResolver, Settings.Global.DEVELOPMENT_SETTINGS_ENABLED, 0) == 1
        } catch (_: Exception) { true }
        if (!devOn) {
            val msg = "Developer options are off. Open About phone > Software information, tap Build number 7 times, then tap this button again."
            if (!openSettings(ctx, Intent(Settings.ACTION_DEVICE_INFO_SETTINGS))) openSettings(ctx, Intent(Settings.ACTION_SETTINGS))
            say(ctx, msg)
            return msg
        }
        val dev = Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS)
            .putExtra(":settings:fragment_args_key", "toggle_adb_wireless")
        if (openSettings(ctx, dev)) return ""
        if (openSettings(ctx, Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))) return ""
        val msg = "This phone did not open Developer options. Open Settings > Developer options > Wireless debugging by hand."
        openSettings(ctx, Intent(Settings.ACTION_SETTINGS))
        say(ctx, msg)
        return msg
    }

    private fun openSettings(ctx: Context, intent: Intent): Boolean = try {
        ctx.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        true
    } catch (_: Exception) { false }

    private fun say(ctx: Context, text: String) {
        main.post { try { android.widget.Toast.makeText(ctx, text, android.widget.Toast.LENGTH_LONG).show() } catch (_: Exception) {} }
    }

    fun refreshConnectedApps() {
        if (app == null) return
        val found = FamilyCenter.linkedNames()
        main.post {
            CoreState.connectedApps.clear()
            CoreState.connectedApps.addAll(found)
        }
    }

    private fun loadPrefsIntoState() {
        try {
            val o = JSONObject(prefs.json())
            CoreState.theme = if (o.optString("theme") == "light") ThemeMode.LIGHT else ThemeMode.DARK
            CoreState.language = if (o.optString("lang") == "hr") Language.HR else Language.EN
            CoreState.reduceMotion = o.optBoolean("motion", false)
            CoreState.haptics = o.optBoolean("haptics", true)
            CoreState.highContrast = o.optBoolean("highContrast", false)
            CoreState.textSize = try {
                TextSizeLevel.valueOf(o.optString("textSize", "DEFAULT"))
            } catch (_: Exception) {
                TextSizeLevel.DEFAULT
            }
        } catch (_: Exception) { }
    }

    private fun reloadLog() {
        val entries = logStore.load().map {
            val action = try {
                ElevatedAction.valueOf(it.action)
            } catch (_: Exception) {
                ElevatedAction.GRANT_ACCESS
            }
            LogEntry(it.time, it.app, action)
        }
        CoreState.log.clear()
        CoreState.log.addAll(entries)
    }

    private fun publish(snap: LinkSnapshot) {
        CoreState.link = snap
        CoreState.running = snap.phase == LinkSnapshot.Phase.CONNECTED
    }

    private fun wirePairing() {
        Pairing.tryPair = label@{ code, done ->
            val ctx = app
            if (ctx == null) {
                main.post { done(false) }
                return@label
            }
            publish(LinkMachine.onPairStarted(CoreState.link))
            val elev = Elevation.get(ctx)
            elev.pair(code, Elevation.PairCallback { ok, _ ->
                main.post { done(ok) }
            })
        }
    }

    private fun wireElevationListener() {
        val ctx = app ?: return
        Elevation.get(ctx).setListener { state, detail ->
            main.post {
                CoreState.helperUp = state == Elevation.STATE_RUNNING
                publish(LinkMachine.onElevation(CoreState.link, state, detail, Elevation.get(ctx).endpoint()))
            }
        }
    }

    fun contentUri(uriString: String): Uri = Uri.parse(uriString)

    /** Ask the on-phone helper to set standby, Doze, and game mode for one app. */
    fun setAppPriority(packageName: String, level: String) {
        val ctx = app ?: return
        if (CoreState.priorityBusy != null) return
        if (!AppPriority.validPackage(packageName) || AppPriority.parse(level) == null) {
            CoreState.priorityNotes[packageName] = "bad package or level"
            return
        }
        CoreState.priorityBusy = packageName
        thread(name = "meridian-priority", isDaemon = true) {
            val result = Elevation.get(ctx).setPriority(ctx.packageName, packageName, level)
            val raw = (result.stdout + "\n" + result.stderr).trim()
            val text = when {
                raw.isEmpty() -> "no output"
                raw.length <= 900 -> raw
                else -> raw.substring(0, 900) + "…"
            }
            main.post {
                CoreState.priorityNotes[packageName] = text
                if (CoreState.priorityBusy == packageName) CoreState.priorityBusy = null
            }
        }
    }
}

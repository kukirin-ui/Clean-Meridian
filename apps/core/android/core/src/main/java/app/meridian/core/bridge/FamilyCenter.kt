package app.meridian.core.bridge

import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import app.meridian.core.BuildConfig
import app.meridian.core.R
import app.meridian.core.family.FamilyLink
import app.meridian.core.install.InstallStatusReceiver
import app.meridian.core.update.ReleasePolicy
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Installs the other Meridian apps as their own packages, then links them on request.
 * A link shares settings. It does not pull that app's screens into this one.
 * Nothing here runs until the user taps Download, Connect, Open, or Check for updates.
 */
object FamilyCenter {
    /** Branch that carries site/apk until those files are on main. */
    private const val BRANCH_REF = "cursor/suite-debug-fixes-4ed7"
    const val CATALOG_URL =
        "https://raw.githubusercontent.com/kukirin-ui/Meridian-Family/main/site/family.json"
    private val CATALOG_URLS = listOf(
        CATALOG_URL,
        "https://raw.githubusercontent.com/kukirin-ui/Meridian-Family/$BRANCH_REF/site/family.json"
    )
    const val EXTRA_PACKAGE = "app.meridian.core.extra.PACKAGE"
    private const val ACTION_STATUS = "app.meridian.core.INSTALL_STATUS"

    enum class Phase { DOWNLOAD, DOWNLOADING, VERIFYING, INSTALLING, INSTALLED, CONNECTED, ERROR }

    data class Entry(
        val id: String,
        val packageName: String,
        val name: String,
        val purpose: String,
        val accent: Long,
        val versionName: String,
        val versionCode: Int,
        val size: Long,
        val sha256: String,
        val url: String,
        val changelog: String
    )

    data class Row(
        val entry: Entry,
        val phase: Phase,
        val progress: Float,
        val detail: String
    )

    data class UpdateOffer(
        val entry: Entry,
        val phase: Phase,
        val progress: Float,
        val detail: String
    )

    private val io = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private val busy = AtomicBoolean(false)
    private var app: Context? = null
    private var catalog: List<Entry> = emptyList()

    var rows by mutableStateOf<List<Row>>(emptyList())
        private set
    var checking by mutableStateOf(false)
        private set
    /** Non-null while the update sheet the user opened should stay visible. */
    var updateOffer by mutableStateOf<UpdateOffer?>(null)
        private set
    var updateNote by mutableStateOf<String?>(null)
        private set

    fun init(context: Context) {
        app = context.applicationContext
        catalog = readAssetCatalog(context)
        publishRows()
    }

    fun refreshInstalled() {
        publishRows()
    }

    /** Loads the catalog when the family section is on screen. No dialog. */
    fun prefetchCatalog() {
        io.execute {
            val fresh = fetchCatalog()
            if (fresh.isNotEmpty()) {
                catalog = fresh
                main.post { publishRows() }
            }
        }
    }

    /** Records a link to another installed app and turns shared settings on for it. */
    fun connect(packageName: String) {
        val ctx = app ?: return
        if (FamilyLink.prefKey(packageName) == null) return
        if (!isInstalled(ctx, packageName)) return
        if (ctx.packageManager.getLaunchIntentForPackage(packageName) == null) {
            setRow(packageName, Phase.ERROR, 0f, text(R.string.fam_no_screen))
            return
        }
        writeLink(packageName, true)
        publishRows()
        CoreRuntime.refreshConnectedApps()
    }

    /** Drops the link. The other app stays installed. */
    fun disconnectLink(packageName: String) {
        writeLink(packageName, false)
        publishRows()
        CoreRuntime.refreshConnectedApps()
    }

    /** Names of other family apps that are installed and explicitly linked. */
    fun linkedNames(): List<String> {
        val ctx = app ?: return emptyList()
        return catalog.mapNotNull { entry ->
            if (entry.packageName == BuildConfig.APPLICATION_ID) return@mapNotNull null
            if (!FamilyLink.sharedStateActive(isInstalled(ctx, entry.packageName), isLinked(entry.packageName))) {
                return@mapNotNull null
            }
            entry.name
        }
    }

    fun open(packageName: String) {
        val ctx = app ?: return
        val launch = ctx.packageManager.getLaunchIntentForPackage(packageName)
        if (launch == null) {
            setRow(packageName, Phase.ERROR, 0f, text(R.string.fam_no_screen))
            return
        }
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        ctx.startActivity(launch)
    }

    fun download(packageName: String) {
        val entry = catalog.find { it.packageName == packageName }
        if (entry == null || entry.url.isBlank() || entry.sha256.isBlank()) {
            setRow(packageName, Phase.ERROR, 0f, text(R.string.fam_no_file))
            return
        }
        if (!busy.compareAndSet(false, true)) {
            setRow(packageName, Phase.ERROR, 0f, text(R.string.fam_busy))
            return
        }
        setRow(packageName, Phase.DOWNLOADING, 0f, "")
        io.execute {
            try {
                val file = fetchVerified(entry) { fraction ->
                    setRow(packageName, Phase.DOWNLOADING, fraction, "")
                }
                setRow(packageName, Phase.VERIFYING, 1f, "")
                if (!ReleasePolicy.sha256FileMatches(file, entry.sha256)) {
                    file.delete()
                    setRow(packageName, Phase.ERROR, 0f, text(R.string.fam_hash_mismatch))
                    return@execute
                }
                setRow(packageName, Phase.INSTALLING, 1f, "")
                commitInstall(file, entry.packageName)
            } catch (e: Exception) {
                setRow(packageName, Phase.ERROR, 0f, e.message ?: text(R.string.fam_failed))
            } finally {
                busy.set(false)
            }
        }
    }

    /** Manual check. Opens a sheet only after the user taps the button. */
    fun checkForUpdate() {
        if (checking) return
        checking = true
        updateNote = null
        updateOffer = null
        io.execute {
            try {
                val fresh = fetchCatalog()
                if (fresh.isNotEmpty()) catalog = fresh
                val self = catalog.find { it.packageName == BuildConfig.APPLICATION_ID }
                main.post {
                    checking = false
                    publishRows()
                    if (self == null) {
                        updateNote = text(R.string.update_missing)
                        return@post
                    }
                    if (ReleasePolicy.isNewer(self.versionCode, BuildConfig.VERSION_CODE)) {
                        updateOffer = UpdateOffer(self, Phase.DOWNLOAD, 0f, "")
                    } else {
                        updateNote = text(R.string.update_current, BuildConfig.VERSION_NAME)
                    }
                }
            } catch (e: Exception) {
                main.post {
                    checking = false
                    updateNote = e.message ?: text(R.string.update_failed)
                }
            }
        }
    }

    fun startUpdateDownload() {
        val offer = updateOffer ?: return
        if (!busy.compareAndSet(false, true)) return
        updateOffer = offer.copy(phase = Phase.DOWNLOADING, progress = 0f, detail = "")
        io.execute {
            try {
                val file = fetchVerified(offer.entry) { fraction ->
                    main.post {
                        updateOffer = updateOffer?.copy(phase = Phase.DOWNLOADING, progress = fraction)
                    }
                }
                main.post { updateOffer = updateOffer?.copy(phase = Phase.VERIFYING, progress = 1f) }
                if (!ReleasePolicy.sha256FileMatches(file, offer.entry.sha256)) {
                    file.delete()
                    main.post {
                        updateOffer = updateOffer?.copy(
                            phase = Phase.ERROR,
                            detail = text(R.string.fam_hash_mismatch)
                        )
                    }
                    return@execute
                }
                main.post { updateOffer = updateOffer?.copy(phase = Phase.INSTALLING, progress = 1f) }
                commitInstall(file, offer.entry.packageName)
            } catch (e: Exception) {
                main.post {
                    updateOffer = updateOffer?.copy(phase = Phase.ERROR, detail = e.message ?: text(R.string.fam_failed))
                }
            } finally {
                busy.set(false)
            }
        }
    }

    fun dismissUpdate() {
        updateOffer = null
        updateNote = null
    }

    fun onInstallStatus(pkg: String?, status: Int, message: String?, confirm: Intent?) {
        val ctx = app
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION && confirm != null && ctx != null) {
            confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            ctx.startActivity(confirm)
            return
        }
        if (status == PackageInstaller.STATUS_SUCCESS) {
            main.post {
                publishRows()
                if (updateOffer?.entry?.packageName == pkg) {
                    updateOffer = updateOffer?.copy(phase = Phase.INSTALLED, detail = text(R.string.fam_installed_done))
                }
            }
            return
        }
        val why = message ?: text(R.string.fam_install_failed)
        main.post {
            if (pkg != null) setRow(pkg, Phase.ERROR, 0f, why)
            if (updateOffer?.entry?.packageName == pkg) {
                updateOffer = updateOffer?.copy(phase = Phase.ERROR, detail = why)
            }
        }
    }

    private fun commitInstall(file: File, packageName: String) {
        val ctx = app ?: throw IllegalStateException("Core is not ready")
        val pm = ctx.packageManager
        if (!pm.canRequestPackageInstalls()) {
            val settings = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES)
                .setData(Uri.parse("package:" + ctx.packageName))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            ctx.startActivity(settings)
            throw IllegalStateException(text(R.string.fam_allow_install))
        }
        val installer = pm.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        params.setSize(file.length())
        params.setAppPackageName(packageName)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED)
        }
        val sessionId = installer.createSession(params)
        installer.openSession(sessionId).use { session ->
            file.inputStream().use { input ->
                session.openWrite("family.apk", 0, file.length()).use { out ->
                    input.copyTo(out)
                    session.fsync(out)
                }
            }
            val intent = Intent(ctx, InstallStatusReceiver::class.java).apply {
                action = ACTION_STATUS
                putExtra(EXTRA_PACKAGE, packageName)
                setPackage(ctx.packageName)
            }
            val flags = android.app.PendingIntent.FLAG_UPDATE_CURRENT or
                android.app.PendingIntent.FLAG_MUTABLE
            val pending = android.app.PendingIntent.getBroadcast(ctx, sessionId, intent, flags)
            session.commit(pending.intentSender)
        }
    }

    private fun fetchVerified(entry: Entry, onProgress: (Float) -> Unit): File {
        val ctx = app ?: throw IllegalStateException("Core is not ready")
        val dir = File(ctx.cacheDir, "family-apk").apply { mkdirs() }
        val file = File(dir, entry.packageName + ".apk")
        if (file.isFile && entry.sha256.isNotBlank() && ReleasePolicy.sha256FileMatches(file, entry.sha256)) {
            onProgress(1f)
            return file
        }
        if (file.exists()) file.delete()
        val tmp = File(dir, entry.packageName + ".partial")
        var lastCode = 0
        for (url in mirrorUrls(entry.url)) {
            if (tmp.exists()) tmp.delete()
            val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = true
                connectTimeout = 20_000
                readTimeout = 60_000
                setRequestProperty("Accept", "application/vnd.android.package-archive, */*")
            }
            try {
                conn.connect()
                lastCode = conn.responseCode
                if (lastCode !in 200..299) continue
                val total = conn.contentLengthLong.let { if (it > 0) it else entry.size }
                conn.inputStream.use { input ->
                    FileOutputStream(tmp).use { out ->
                        val buf = ByteArray(64 * 1024)
                        var got = 0L
                        while (true) {
                            val n = input.read(buf)
                            if (n < 0) break
                            out.write(buf, 0, n)
                            got += n
                            if (total > 0) onProgress((got.toFloat() / total.toFloat()).coerceIn(0f, 1f))
                        }
                        out.getFD().sync()
                    }
                }
                if (file.exists()) file.delete()
                if (!tmp.renameTo(file)) throw IllegalStateException(text(R.string.fam_store_failed))
                if (entry.sha256.isNotBlank() && !ReleasePolicy.sha256FileMatches(file, entry.sha256)) {
                    file.delete()
                    continue
                }
                return file
            } finally {
                conn.disconnect()
            }
        }
        throw IllegalStateException(
            if (lastCode in 200..299) text(R.string.fam_hash_mismatch) else text(R.string.fam_http, lastCode)
        )
    }

    /** main 404s until the catalog is merged. The same file on the fix branch is the fallback. */
    private fun mirrorUrls(url: String): List<String> {
        val out = LinkedHashSet<String>()
        out.add(url)
        val main = "/main/"
        val branch = "/$BRANCH_REF/"
        if (url.contains(main)) out.add(url.replace(main, branch))
        if (url.contains(branch)) out.add(url.replace(branch, main))
        return out.toList()
    }

    private fun text(id: Int, vararg args: Any): String {
        val ctx = app ?: return ""
        return if (args.isEmpty()) ctx.getString(id) else ctx.getString(id, *args)
    }

    private fun setRow(packageName: String, phase: Phase, progress: Float, detail: String) {
        main.post {
            rows = rows.map { row ->
                if (row.entry.packageName == packageName) row.copy(phase = phase, progress = progress, detail = detail)
                else row
            }
        }
    }

    private fun publishRows() {
        val ctx = app
        val others = catalog.filter { it.packageName != BuildConfig.APPLICATION_ID }
        rows = others.map { entry ->
            val existing = rows.find { it.entry.packageName == entry.packageName }
            val onDevice = ctx != null && isInstalled(ctx, entry.packageName)
            if (!onDevice && isLinked(entry.packageName)) writeLink(entry.packageName, false)
            val linked = onDevice && isLinked(entry.packageName)
            val busy = existing != null &&
                existing.phase != Phase.INSTALLED &&
                existing.phase != Phase.CONNECTED &&
                existing.phase != Phase.DOWNLOAD &&
                existing.phase != Phase.ERROR
            val phase = when {
                busy -> existing!!.phase
                !onDevice -> Phase.DOWNLOAD
                FamilyLink.sharedStateActive(true, linked) -> Phase.CONNECTED
                else -> Phase.INSTALLED
            }
            Row(
                entry = entry,
                phase = phase,
                progress = if (busy) existing?.progress ?: 0f else 0f,
                detail = if (phase == Phase.ERROR) existing?.detail.orEmpty() else ""
            )
        }
    }

    private fun isLinked(packageName: String): Boolean {
        val key = FamilyLink.prefKey(packageName) ?: return false
        return try {
            JSONObject(CoreRuntime.prefs().json()).optBoolean(key, false)
        } catch (_: Exception) {
            false
        }
    }

    private fun writeLink(packageName: String, on: Boolean) {
        val key = FamilyLink.prefKey(packageName) ?: return
        val prefs = CoreRuntime.prefs()
        val o = JSONObject(prefs.json())
        o.put(key, on)
        prefs.put(o.toString(), System.currentTimeMillis())
    }

    private fun isInstalled(ctx: Context, packageName: String): Boolean {
        return try {
            ctx.packageManager.getPackageInfo(packageName, 0)
            true
        } catch (_: PackageManager.NameNotFoundException) {
            false
        }
    }

    private fun fetchCatalog(): List<Entry> {
        for (url in CATALOG_URLS) {
            val conn = (URL(url).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = true
                connectTimeout = 12_000
                readTimeout = 12_000
            }
            try {
                conn.connect()
                if (conn.responseCode in 200..299) {
                    return parseCatalog(conn.inputStream.bufferedReader().readText())
                }
            } catch (_: Exception) {
                // try the next mirror
            } finally {
                conn.disconnect()
            }
        }
        return emptyList()
    }

    private fun readAssetCatalog(ctx: Context): List<Entry> {
        return try {
            parseCatalog(ctx.assets.open("family.json").bufferedReader().readText())
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun parseCatalog(json: String): List<Entry> {
        val root = JSONObject(json)
        val apps = root.getJSONArray("apps")
        val out = ArrayList<Entry>(apps.length())
        for (i in 0 until apps.length()) {
            val o = apps.getJSONObject(i)
            val accent = o.optString("accent", "#C5CAD3").removePrefix("#")
            val color = accent.toLongOrNull(16) ?: 0xC5CAD3L
            out.add(
                Entry(
                    id = o.optString("id"),
                    packageName = o.getString("package"),
                    name = o.getString("name"),
                    purpose = o.optString("purpose"),
                    accent = color,
                    versionName = o.optString("versionName"),
                    versionCode = o.optInt("versionCode"),
                    size = o.optLong("size"),
                    sha256 = o.optString("sha256"),
                    url = o.optString("url"),
                    changelog = o.optString("changelog")
                )
            )
        }
        return out
    }
}

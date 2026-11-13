package app.meridian.core

import android.content.Context
import android.content.res.Configuration
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import app.meridian.core.bridge.CoreRuntime
import app.meridian.core.bridge.FamilyCenter
import app.meridian.core.state.CoreState
import app.meridian.core.state.ElevatedAction
import app.meridian.core.state.LinkMachine
import app.meridian.core.state.LinkSnapshot
import app.meridian.core.state.Screen
import app.meridian.core.state.ThemeMode
import app.meridian.core.ui.components.CoreNav
import app.meridian.core.ui.components.GlowBackground
import app.meridian.core.ui.screens.AboutScreen
import app.meridian.core.ui.screens.HomeScreen
import app.meridian.core.ui.screens.LogScreen
import app.meridian.core.ui.screens.SettingsScreen
import app.meridian.core.ui.screens.SetupScreen
import app.meridian.core.ui.screens.UpdateSheet
import app.meridian.core.ui.theme.MeridianCoreTheme
import java.util.Locale

class MainActivity : ComponentActivity() {

    override fun attachBaseContext(newBase: Context) {
        val locale = Locale.forLanguageTag(CoreState.language.tag)
        val config = Configuration(newBase.resources.configuration).apply { setLocale(locale) }
        super.attachBaseContext(newBase.createConfigurationContext(config))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
        )
        hideSystemBars()
        CoreRuntime.refreshConnectedApps()
        takePairingIntent(intent)
        setContent {
            MeridianCoreTheme { CoreApp() }
        }
    }

    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent)
        takePairingIntent(intent)
    }

    private fun takePairingIntent(i: android.content.Intent?) {
        if (i?.action != ACTION_OPEN_PAIRING) return
        if (CoreState.link.phase == LinkSnapshot.Phase.CONNECTED) return
        if (CoreState.link.everPaired) {
            CoreRuntime.applyStart()
            return
        }
        CoreState.openPairing = true
    }

    companion object { const val ACTION_OPEN_PAIRING = "com.meridian.core.ACTION_OPEN_PAIRING" }

    override fun onResume() {
        super.onResume()
        hideSystemBars()
        CoreRuntime.onForeground()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    private fun hideSystemBars() {
        window.addFlags(
            WindowManager.LayoutParams.FLAG_FULLSCREEN or
                WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS
        )
        WindowCompat.setDecorFitsSystemWindows(window, false)
        window.decorView.systemUiVisibility = (
            android.view.View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or android.view.View.SYSTEM_UI_FLAG_FULLSCREEN
                or android.view.View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or android.view.View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                or android.view.View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or android.view.View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            )
        WindowInsetsControllerCompat(window, window.decorView).apply {
            hide(WindowInsetsCompat.Type.systemBars())
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
    }
}

@Composable
fun CoreApp() {
    var screen by rememberSaveable { mutableStateOf(Screen.HOME) }
    var previous by rememberSaveable { mutableStateOf(Screen.HOME) }
    fun go(to: Screen) {
        previous = screen
        screen = to
    }

    androidx.compose.runtime.LaunchedEffect(CoreState.openPairing) {
        if (CoreState.openPairing) {
            CoreState.openPairing = false
            if (screen != Screen.SETUP) go(Screen.SETUP)
        }
    }

    val isTab = screen == Screen.HOME || screen == Screen.SETTINGS
    BackHandler(enabled = !isTab) { screen = previous }

    val view = LocalView.current
    val dark = CoreState.theme == ThemeMode.DARK
    SideEffect {
        val activity = view.context as? android.app.Activity ?: return@SideEffect
        val controller = WindowCompat.getInsetsController(activity.window, view)
        controller.isAppearanceLightStatusBars = !dark
        controller.isAppearanceLightNavigationBars = !dark
        controller.hide(WindowInsetsCompat.Type.systemBars())
        controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }

    Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        GlowBackground(Modifier.fillMaxSize())
        Scaffold(
            containerColor = Color.Transparent,
            contentWindowInsets = WindowInsets.displayCutout,
            bottomBar = { if (isTab) CoreNav(selected = screen, onSelect = { go(it) }) }
        ) { pad ->
            Box(Modifier.padding(pad).fillMaxSize()) {
                when (screen) {
                    Screen.HOME -> HomeScreen(
                        onOpenSetup = { go(Screen.SETUP) },
                        onReconnect = {
                            if (CoreRuntime.applyStart() == LinkMachine.Action.OPEN_SETUP) go(Screen.SETUP)
                        },
                        onDisconnect = {
                            CoreRuntime.stopCore()
                            CoreRuntime.appendLog("Meridian Core", ElevatedAction.STOP_SERVER)
                        },
                        onCheckUpdate = { FamilyCenter.checkForUpdate() }
                    )
                    Screen.SETUP -> SetupScreen(
                        onDone = {
                            CoreRuntime.appendLog("Meridian Core", ElevatedAction.START_SERVER)
                            screen = Screen.HOME
                        },
                        onExit = { screen = Screen.HOME }
                    )
                    Screen.SETTINGS -> SettingsScreen(
                        onOpenLog = { go(Screen.LOG) },
                        onOpenAbout = { go(Screen.ABOUT) },
                        onCheckUpdate = { FamilyCenter.checkForUpdate() }
                    )
                    Screen.LOG -> LogScreen(onBack = { screen = previous })
                    Screen.ABOUT -> AboutScreen(onBack = { screen = previous })
                }
            }
        }
        UpdateSheet(onDismiss = {})
    }
}

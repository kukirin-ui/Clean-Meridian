package app.meridian.core.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import app.meridian.core.state.CoreState
import app.meridian.core.state.ThemeMode

/* Meridian Glass (kit/fx/mfx-design.js): the same colours as the windows of the four web apps.
   Core's native screens have no living scene behind them, so the glass is drawn as its tint on the night background. */
val Accent = Color(0xFF48D8FF)                   // Meridian blue; the family default colour
private val DarkBg = Color(0xFF05060C)
private val DarkSurface = Color(0xFF12142A)
private val OnDark = Color(0xFFEEF1F8)
private val OnDarkMuted = Color(0xA8E2E8F5)      // text at 66 %
private val LightBg = Color(0xFFEEF0F8)
private val LightSurface = Color(0xFFFCFCFF)
private val Ink = Color(0xFF141826)
private val CardFill = Color(0xFF12142A)         // glass tint (20, 22, 42) on the night
private val CardSoft = Color(0xFF1A1C34)
private val CardMuted = Color(0xA8E2E8F5)
private val CardInk = Color(0xFFEEF1F8)
private val CardLine = Color(0x21FFFFFF)         // the lit edge: white at 13 %

/** Glass panels on the night, white type, the Meridian accent. */
@Immutable
data class CoreColors(
    val card: Color,
    val onCard: Color,
    val onCardMuted: Color,
    val cardLine: Color,
    val glow: Color,
    val cardSoft: Color
)

val LocalCoreColors = staticCompositionLocalOf {
    CoreColors(CardFill, CardInk, CardMuted, CardLine, Accent, CardSoft)
}

@Composable
fun MeridianCoreTheme(content: @Composable () -> Unit) {
    val hc = CoreState.highContrast
    val scheme = if (CoreState.theme == ThemeMode.DARK) {
        darkColorScheme(
            primary = Accent,
            onPrimary = Ink,
            background = DarkBg,
            onBackground = OnDark,
            surface = DarkSurface,
            onSurface = OnDark,
            onSurfaceVariant = OnDarkMuted,
            outline = if (hc) Color.White else Accent,
            error = Color(0xFFFF8A80)
        )
    } else {
        lightColorScheme(
            primary = Ink,
            onPrimary = Color.White,
            background = LightBg,
            onBackground = Ink,
            surface = LightSurface,
            onSurface = Ink,
            onSurfaceVariant = Color(0xFF1E2430),
            outline = if (hc) Ink else Color(0x40141826),
            error = Color(0xFFB3261E)
        )
    }
    val cards = if (CoreState.theme == ThemeMode.DARK) {
        CoreColors(
            card = CardFill,
            onCard = CardInk,
            onCardMuted = if (hc) CardInk else CardMuted,
            cardLine = CardLine,
            glow = Accent,
            cardSoft = CardSoft
        )
    } else {
        CoreColors(
            card = Color(0xFFF7F5F1),
            onCard = Ink,
            onCardMuted = if (hc) Ink else Color(0xA81E2438),
            cardLine = Color(0x1F141828),
            glow = Color(0xFF6D28D9),
            cardSoft = Color(0xFFE8EAF4)
        )
    }
    CompositionLocalProvider(LocalCoreColors provides cards) {
        MaterialTheme(
            colorScheme = scheme,
            typography = scaledTypography(CoreState.textSize.scale),
            content = content
        )
    }
}

private fun scaledTypography(s: Float): Typography {
    val d = Typography()
    fun TextStyle.sc() = copy(fontSize = fontSize * s)
    return Typography(
        headlineSmall = d.headlineSmall.sc(),
        titleLarge = d.titleLarge.sc(),
        titleMedium = d.titleMedium.sc(),
        titleSmall = d.titleSmall.sc(),
        bodyLarge = d.bodyLarge.sc(),
        bodyMedium = d.bodyMedium.sc(),
        bodySmall = d.bodySmall.sc(),
        labelLarge = d.labelLarge.sc()
    )
}

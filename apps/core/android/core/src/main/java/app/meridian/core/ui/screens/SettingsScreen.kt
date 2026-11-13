package app.meridian.core.ui.screens

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import app.meridian.core.R
import app.meridian.core.state.CoreState
import app.meridian.core.state.Language
import app.meridian.core.state.TextSizeLevel
import app.meridian.core.state.ThemeMode
import app.meridian.core.bridge.CoreRuntime
import app.meridian.core.ui.components.ChoiceRow
import app.meridian.core.ui.components.MButton
import app.meridian.core.ui.components.MCard
import app.meridian.core.ui.components.ToggleRow

@Composable
fun SettingsScreen(onOpenLog: () -> Unit, onOpenAbout: () -> Unit, onCheckUpdate: () -> Unit) {
    val context = LocalContext.current

    Column(
        Modifier.fillMaxSize().padding(16.dp).verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(stringResource(R.string.settings_title), style = MaterialTheme.typography.titleLarge)
        Text(
            stringResource(R.string.set_shared_note),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurface
        )

        MCard {
            val muted = MaterialTheme.colorScheme.onSurfaceVariant
            Text(stringResource(R.string.update_title), style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(6.dp))
            Text(stringResource(R.string.update_manual_hint), style = MaterialTheme.typography.bodyMedium, color = muted)
            Spacer(Modifier.height(12.dp))
            MButton(stringResource(R.string.btn_check_update), onClick = onCheckUpdate, primary = false)
        }

        MCard {
            Text(stringResource(R.string.set_language), style = MaterialTheme.typography.bodyLarge)
            Spacer(Modifier.height(8.dp))
            ChoiceRow(
                options = listOf(Language.EN to "English", Language.HR to "Hrvatski"),
                selected = CoreState.language,
                onSelect = { lang ->
                    CoreState.language = lang
                    CoreRuntime.persistSettings()
                    context.activity()?.recreate()
                }
            )
            Spacer(Modifier.height(16.dp))
            Text(stringResource(R.string.set_theme), style = MaterialTheme.typography.bodyLarge)
            Spacer(Modifier.height(8.dp))
            ChoiceRow(
                options = listOf(
                    ThemeMode.DARK to stringResource(R.string.theme_dark),
                    ThemeMode.LIGHT to stringResource(R.string.theme_light)
                ),
                selected = CoreState.theme,
                onSelect = { CoreState.theme = it; CoreRuntime.persistSettings() }
            )
            Spacer(Modifier.height(16.dp))
            Text(stringResource(R.string.set_text_size), style = MaterialTheme.typography.bodyLarge)
            Spacer(Modifier.height(8.dp))
            ChoiceRow(
                options = listOf(
                    TextSizeLevel.SMALL to stringResource(R.string.size_small),
                    TextSizeLevel.DEFAULT to stringResource(R.string.size_default),
                    TextSizeLevel.LARGE to stringResource(R.string.size_large)
                ),
                selected = CoreState.textSize,
                onSelect = { CoreState.textSize = it; CoreRuntime.persistSettings() }
            )
        }

        MCard {
            ToggleRow(
                title = stringResource(R.string.reduce_motion),
                desc = stringResource(R.string.reduce_motion_desc),
                checked = CoreState.reduceMotion,
                onChange = { CoreState.reduceMotion = it; CoreRuntime.persistSettings() }
            )
            Spacer(Modifier.height(16.dp))
            ToggleRow(
                title = stringResource(R.string.set_haptics),
                desc = null,
                checked = CoreState.haptics,
                onChange = { CoreState.haptics = it; CoreRuntime.persistSettings() }
            )
            Spacer(Modifier.height(16.dp))
            ToggleRow(
                title = stringResource(R.string.set_contrast),
                desc = null,
                checked = CoreState.highContrast,
                onChange = { CoreState.highContrast = it; CoreRuntime.persistSettings() }
            )
        }

        MCard {
            TextButton(onClick = onOpenLog, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.nav_log))
            }
            TextButton(onClick = onOpenAbout, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.nav_about))
            }
        }
    }
}

private tailrec fun Context.activity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.activity()
    else -> null
}

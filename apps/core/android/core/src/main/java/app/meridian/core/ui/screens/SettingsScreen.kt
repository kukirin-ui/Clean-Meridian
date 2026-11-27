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
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Button
import androidx.compose.runtime.*
import android.os.Build
import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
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
            var meshEnabled by remember { mutableStateOf(CoreRuntime.peerMeshEnabled()) }
            var pinInput by remember { mutableStateOf("") }
            var meshStatus by remember { mutableStateOf(CoreRuntime.peerMeshStatus()) }
            val permissionLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
                meshEnabled = granted
                if (granted) { CoreRuntime.setPeerMeshEnabled(true); meshStatus = CoreRuntime.peerMeshStatus() }
            }
            Text("Peer Mesh", style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(6.dp))
            Text("LAN discovery and authenticated peer connection. Pair by comparing certificate fingerprints on both devices.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(8.dp))
            ToggleRow(
                title = "Enable LAN peer mesh",
                desc = "Disabled by default. Only peers with an approved certificate fingerprint may connect.",
                checked = meshEnabled,
                onChange = { enable ->
                    if (!enable) { CoreRuntime.setPeerMeshEnabled(false); meshEnabled = false; meshStatus = CoreRuntime.peerMeshStatus() }
                    else if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(context, Manifest.permission.NEARBY_WIFI_DEVICES) != PackageManager.PERMISSION_GRANTED) {
                        permissionLauncher.launch(Manifest.permission.NEARBY_WIFI_DEVICES)
                    } else { CoreRuntime.setPeerMeshEnabled(true); meshEnabled = true; meshStatus = CoreRuntime.peerMeshStatus() }
                }
            )
            Spacer(Modifier.height(8.dp))
            var peerInference by remember { mutableStateOf(CoreRuntime.peerInferenceEnabled()) }
            ToggleRow(
                title = "Premium · remote model failover",
                desc = "Off by default. Pairing alone does not send prompts to another device. When enabled, eligible local inference failures may be sent to the approved peer. This requires Peer Mesh to be enabled.",
                checked = peerInference,
                onChange = { enable -> CoreRuntime.setPeerInferenceEnabled(enable); peerInference = CoreRuntime.peerInferenceEnabled() }
            )
            Spacer(Modifier.height(8.dp))
            Text("Status: $meshStatus · leader: ${CoreRuntime.peerMeshLeader()}", style = MaterialTheme.typography.bodySmall)
            Text("This device fingerprint: ${CoreRuntime.peerMeshFingerprint()}", style = MaterialTheme.typography.bodySmall)
            TextButton(onClick = { meshStatus = CoreRuntime.peerMeshStatus() }, modifier = Modifier.fillMaxWidth()) { Text("Refresh peer status") }
            Spacer(Modifier.height(8.dp))
            var approved by remember { mutableStateOf(CoreRuntime.approvedPeerFingerprints()) }
            OutlinedTextField(value = pinInput, onValueChange = { pinInput = it.trim() }, label = { Text("Peer SHA-256 fingerprint") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
            Button(onClick = { try { CoreRuntime.approvePeerFingerprint(pinInput); meshStatus = "pin-approved"; pinInput = ""; approved = CoreRuntime.approvedPeerFingerprints() } catch (e: Exception) { meshStatus = "invalid-fingerprint" } }, enabled = pinInput.isNotBlank(), modifier = Modifier.fillMaxWidth()) { Text("Approve fingerprint") }
            Text("Only approve after comparing the fingerprint with the other phone through a separate trusted channel.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            /* 3.0.00: every approved phone is listed, and each can be removed again */
            if (approved.isNotEmpty()) {
                Spacer(Modifier.height(8.dp))
                Text("Approved phones", style = MaterialTheme.typography.labelLarge)
                approved.forEach { fp ->
                    Text(fp, style = MaterialTheme.typography.bodySmall)
                    TextButton(onClick = { CoreRuntime.revokePeerFingerprint(fp); approved = CoreRuntime.approvedPeerFingerprints(); meshStatus = "pin-revoked" }, modifier = Modifier.fillMaxWidth()) { Text("Revoke this phone") }
                }
            }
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

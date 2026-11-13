package app.meridian.core.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.meridian.core.BuildConfig
import app.meridian.core.R
import app.meridian.core.bridge.CoreRuntime
import app.meridian.core.bridge.FamilyCenter
import com.meridian.core.elevation.LinkTokens
import app.meridian.core.state.CoreState
import app.meridian.core.state.LinkSnapshot
import app.meridian.core.ui.components.LabeledValue
import app.meridian.core.ui.components.MButton
import app.meridian.core.ui.components.MCard
import app.meridian.core.ui.components.MLogo

@Composable
fun HomeScreen(
    onOpenSetup: () -> Unit,
    onReconnect: () -> Unit,
    onDisconnect: () -> Unit,
    onCheckUpdate: () -> Unit
) {
    val link = CoreState.link
    val haptic = LocalHapticFeedback.current
    LaunchedEffect(Unit) { FamilyCenter.prefetchCatalog() }
    LaunchedEffect(link.phase) {
        if (CoreState.haptics && link.phase == LinkSnapshot.Phase.CONNECTED) {
            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
        }
    }

    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            MLogo(logoSize = 40.dp)
            Spacer(Modifier.width(12.dp))
            Text(
                stringResource(R.string.app_name),
                style = MaterialTheme.typography.titleLarge,
                modifier = Modifier.weight(1f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            TextButton(onClick = onCheckUpdate) { Text(stringResource(R.string.btn_check_update)) }
        }

        ConnectionCard(link, onOpenSetup, onReconnect, onDisconnect)

        MCard {
            LabeledValue(
                stringResource(R.string.status_apps),
                CoreState.connectedApps.joinToString().ifEmpty { "—" }
            )
        }

        FamilySection()
        Spacer(Modifier.height(8.dp))
    }
}

@Composable
private fun ConnectionCard(
    link: LinkSnapshot,
    onOpenSetup: () -> Unit,
    onReconnect: () -> Unit,
    onDisconnect: () -> Unit
) {
    val phase = link.phase
    val onPhone = phase == LinkSnapshot.Phase.CONNECTED && link.detail == LinkTokens.LOCAL_HELPER
    val title = when (phase) {
        LinkSnapshot.Phase.CONNECTED -> if (onPhone) {
            stringResource(R.string.link_helper_local)
        } else {
            stringResource(R.string.link_adb_active)
        }
        LinkSnapshot.Phase.RECONNECTING -> stringResource(R.string.link_reconnecting)
        LinkSnapshot.Phase.CONNECTING -> stringResource(R.string.link_connecting)
        LinkSnapshot.Phase.PAIRING -> stringResource(R.string.link_pairing)
        LinkSnapshot.Phase.ERROR -> stringResource(R.string.link_error)
        LinkSnapshot.Phase.DISCONNECTED -> stringResource(
            if (link.everPaired) R.string.link_disconnected else R.string.link_not_connected
        )
    }
    val body = when (phase) {
        LinkSnapshot.Phase.CONNECTED -> if (onPhone) {
            stringResource(R.string.link_helper_local_body)
        } else {
            link.endpoint ?: stringResource(R.string.link_endpoint_pending)
        }
        LinkSnapshot.Phase.DISCONNECTED -> if (link.everPaired) {
            when (link.detail) {
                LinkTokens.HELPER_STOPPED -> stringResource(R.string.link_helper_stopped)
                null, "" -> stringResource(R.string.link_disconnected_hint)
                else -> link.detail ?: stringResource(R.string.link_disconnected_hint)
            }
        } else {
            stringResource(R.string.link_setup_hint)
        }
        LinkSnapshot.Phase.ERROR -> link.detail ?: stringResource(R.string.link_error_hint)
        LinkSnapshot.Phase.PAIRING,
        LinkSnapshot.Phase.CONNECTING,
        LinkSnapshot.Phase.RECONNECTING -> stringResource(R.string.link_working)
    }
    val busy = phase == LinkSnapshot.Phase.PAIRING ||
        phase == LinkSnapshot.Phase.CONNECTING ||
        phase == LinkSnapshot.Phase.RECONNECTING

    MCard {
        Text(title, style = MaterialTheme.typography.titleMedium)
        if (phase == LinkSnapshot.Phase.CONNECTED) {
            Spacer(Modifier.height(6.dp))
            Text(
                stringResource(R.string.link_connected_label),
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Spacer(Modifier.height(4.dp))
        Text(body, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        if (busy) {
            Spacer(Modifier.height(12.dp))
            LinearProgressIndicator(Modifier.fillMaxWidth())
        }
        Spacer(Modifier.height(12.dp))
        when (phase) {
            LinkSnapshot.Phase.CONNECTED -> {
                MButton(stringResource(R.string.btn_disconnect), onClick = onDisconnect, primary = false)
                if (onPhone) {
                    Spacer(Modifier.height(8.dp))
                    Text(
                        stringResource(R.string.fam_priority_core),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    PriorityActions(BuildConfig.APPLICATION_ID)
                }
            }
            LinkSnapshot.Phase.DISCONNECTED, LinkSnapshot.Phase.ERROR -> {
                if (link.everPaired) {
                    MButton(stringResource(R.string.btn_reconnect), onClick = onReconnect)
                    TextButton(onClick = onOpenSetup, modifier = Modifier.fillMaxWidth()) {
                        Text(stringResource(R.string.btn_pair_again))
                    }
                } else {
                    MButton(stringResource(R.string.btn_start_core), onClick = onOpenSetup)
                }
            }
            LinkSnapshot.Phase.PAIRING,
            LinkSnapshot.Phase.CONNECTING,
            LinkSnapshot.Phase.RECONNECTING -> Unit
        }
    }
}

@Composable
private fun FamilySection() {
    MCard {
        Text(stringResource(R.string.family_section), style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(4.dp))
        Text(
            stringResource(R.string.family_section_hint),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        if (CoreState.helperUp) {
            Spacer(Modifier.height(8.dp))
            Text(
                stringResource(R.string.fam_priority_hint),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Spacer(Modifier.height(12.dp))
        if (FamilyCenter.rows.isEmpty()) {
            Text(
                stringResource(R.string.family_catalog_wait),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        FamilyCenter.rows.forEach { row ->
            FamilyRow(row)
            Spacer(Modifier.height(10.dp))
        }
    }
}

@Composable
private fun PriorityActions(packageName: String) {
    val busy = CoreState.priorityBusy == packageName
    val note = CoreState.priorityNotes[packageName]
    Row(verticalAlignment = Alignment.CenterVertically) {
        TextButton(
            onClick = { CoreRuntime.setAppPriority(packageName, "high") },
            enabled = CoreState.priorityBusy == null
        ) {
            Text(if (busy) stringResource(R.string.fam_priority_working) else stringResource(R.string.fam_priority_high))
        }
        TextButton(
            onClick = { CoreRuntime.setAppPriority(packageName, "normal") },
            enabled = CoreState.priorityBusy == null
        ) { Text(stringResource(R.string.fam_priority_normal)) }
    }
    if (!note.isNullOrBlank()) {
        Text(
            note,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun FamilyRow(row: FamilyCenter.Row) {
    val accent = Color((0xFF000000L or row.entry.accent).toInt())
    val action = when (row.phase) {
        FamilyCenter.Phase.DOWNLOAD -> stringResource(R.string.fam_download)
        FamilyCenter.Phase.DOWNLOADING -> stringResource(R.string.fam_downloading)
        FamilyCenter.Phase.VERIFYING -> stringResource(R.string.fam_verifying)
        FamilyCenter.Phase.INSTALLING -> stringResource(R.string.fam_installing)
        FamilyCenter.Phase.INSTALLED -> stringResource(R.string.fam_connect)
        FamilyCenter.Phase.CONNECTED -> stringResource(R.string.fam_disconnect_link)
        FamilyCenter.Phase.ERROR -> stringResource(R.string.fam_retry)
    }
    val subtitle = when (row.phase) {
        FamilyCenter.Phase.INSTALLED -> stringResource(R.string.fam_separate)
        FamilyCenter.Phase.CONNECTED -> stringResource(R.string.fam_linked)
        FamilyCenter.Phase.DOWNLOAD -> stringResource(R.string.fam_not_installed)
        FamilyCenter.Phase.DOWNLOADING -> stringResource(R.string.fam_percent, (row.progress * 100).toInt())
        FamilyCenter.Phase.VERIFYING -> stringResource(R.string.fam_checking_hash)
        FamilyCenter.Phase.INSTALLING -> stringResource(R.string.fam_opening_installer)
        FamilyCenter.Phase.ERROR -> row.detail.ifBlank { stringResource(R.string.fam_failed) }
    }
    val canOpen = row.phase == FamilyCenter.Phase.INSTALLED || row.phase == FamilyCenter.Phase.CONNECTED
    Column(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(row.entry.name, style = MaterialTheme.typography.bodyLarge, color = accent, maxLines = 1, overflow = TextOverflow.Ellipsis)
                if (row.entry.purpose.isNotBlank()) {
                    Text(
                        row.entry.purpose,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Spacer(Modifier.width(12.dp))
            Column(horizontalAlignment = Alignment.End) {
                TextButton(
                    onClick = {
                        when (row.phase) {
                            FamilyCenter.Phase.CONNECTED -> FamilyCenter.disconnectLink(row.entry.packageName)
                            FamilyCenter.Phase.INSTALLED -> FamilyCenter.connect(row.entry.packageName)
                            FamilyCenter.Phase.DOWNLOADING,
                            FamilyCenter.Phase.VERIFYING,
                            FamilyCenter.Phase.INSTALLING -> Unit
                            FamilyCenter.Phase.DOWNLOAD,
                            FamilyCenter.Phase.ERROR -> FamilyCenter.download(row.entry.packageName)
                        }
                    },
                    enabled = row.phase != FamilyCenter.Phase.DOWNLOADING &&
                        row.phase != FamilyCenter.Phase.VERIFYING &&
                        row.phase != FamilyCenter.Phase.INSTALLING
                ) { Text(action, textAlign = TextAlign.End, maxLines = 1) }
                if (canOpen) {
                    TextButton(onClick = { FamilyCenter.open(row.entry.packageName) }) {
                        Text(stringResource(R.string.fam_open), textAlign = TextAlign.End, maxLines = 1)
                    }
                }
            }
        }
        val installed = row.phase == FamilyCenter.Phase.INSTALLED || row.phase == FamilyCenter.Phase.CONNECTED
        if (installed && CoreState.helperUp) {
            PriorityActions(row.entry.packageName)
        }
        if (row.phase == FamilyCenter.Phase.DOWNLOADING) {
            LinearProgressIndicator(
                progress = { row.progress.coerceIn(0f, 1f) },
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

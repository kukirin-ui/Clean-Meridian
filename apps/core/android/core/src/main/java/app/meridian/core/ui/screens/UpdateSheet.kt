package app.meridian.core.ui.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import app.meridian.core.R
import app.meridian.core.bridge.FamilyCenter
import app.meridian.core.update.ReleasePolicy

/** Shown only after the user taps Check for updates. */
@Composable
fun UpdateSheet(onDismiss: () -> Unit) {
    val offer = FamilyCenter.updateOffer
    val note = FamilyCenter.updateNote
    val checking = FamilyCenter.checking
    if (!checking && offer == null && note == null) return

    AlertDialog(
        onDismissRequest = {
            if (!checking && offer?.phase != FamilyCenter.Phase.DOWNLOADING &&
                offer?.phase != FamilyCenter.Phase.VERIFYING &&
                offer?.phase != FamilyCenter.Phase.INSTALLING
            ) {
                FamilyCenter.dismissUpdate()
                onDismiss()
            }
        },
        title = { Text(stringResource(R.string.update_title)) },
        text = {
            Column {
                when {
                    checking -> {
                        Text(stringResource(R.string.update_checking))
                        Spacer(Modifier.height(12.dp))
                        LinearProgressIndicator(Modifier.fillMaxWidth())
                    }
                    offer != null -> {
                        Text(offer.entry.versionName, style = MaterialTheme.typography.titleMedium)
                        Spacer(Modifier.height(8.dp))
                        Text(offer.entry.changelog, style = MaterialTheme.typography.bodyMedium)
                        Spacer(Modifier.height(8.dp))
                        Text(
                            stringResource(
                                R.string.update_meta,
                                ReleasePolicy.formatSize(offer.entry.size),
                                offer.entry.sha256.take(16)
                            ),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (offer.detail.isNotBlank()) {
                            Spacer(Modifier.height(8.dp))
                            Text(offer.detail, color = MaterialTheme.colorScheme.error)
                        }
                        if (offer.phase == FamilyCenter.Phase.DOWNLOADING) {
                            Spacer(Modifier.height(12.dp))
                            LinearProgressIndicator(
                                progress = { offer.progress.coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxWidth()
                            )
                        } else if (offer.phase == FamilyCenter.Phase.VERIFYING ||
                            offer.phase == FamilyCenter.Phase.INSTALLING
                        ) {
                            Spacer(Modifier.height(12.dp))
                            Text(
                                stringResource(
                                    if (offer.phase == FamilyCenter.Phase.VERIFYING) R.string.fam_verifying
                                    else R.string.fam_installing
                                )
                            )
                            LinearProgressIndicator(Modifier.fillMaxWidth())
                        }
                    }
                    note != null -> Text(note)
                }
            }
        },
        confirmButton = {
            val canUpdate = offer != null &&
                (offer.phase == FamilyCenter.Phase.DOWNLOAD || offer.phase == FamilyCenter.Phase.ERROR)
            if (canUpdate) {
                TextButton(onClick = { FamilyCenter.startUpdateDownload() }) {
                    Text(stringResource(R.string.btn_update))
                }
            }
        },
        dismissButton = {
            val locked = checking || offer?.phase == FamilyCenter.Phase.DOWNLOADING ||
                offer?.phase == FamilyCenter.Phase.VERIFYING ||
                offer?.phase == FamilyCenter.Phase.INSTALLING
            TextButton(
                onClick = {
                    FamilyCenter.dismissUpdate()
                    onDismiss()
                },
                enabled = !locked
            ) { Text(stringResource(R.string.btn_close)) }
        }
    )
}

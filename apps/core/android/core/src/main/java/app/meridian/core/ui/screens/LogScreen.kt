package app.meridian.core.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import app.meridian.core.R
import app.meridian.core.state.CoreState
import app.meridian.core.bridge.CoreRuntime
import app.meridian.core.state.ElevatedAction
import app.meridian.core.ui.components.ConfirmDialog
import app.meridian.core.ui.components.MButton
import app.meridian.core.ui.components.MCard
import app.meridian.core.ui.components.SubHeader

/** Read-only list of elevated actions run by family apps. Only Clear is possible. */
@Composable
fun LogScreen(onBack: () -> Unit) {
    var confirmClear by remember { mutableStateOf(false) }

    Column(
        Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        SubHeader(stringResource(R.string.log_title), onBack = onBack)

        if (CoreState.log.isEmpty()) {
            Text(stringResource(R.string.log_empty), color = MaterialTheme.colorScheme.onSurfaceVariant)
        }

        LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(CoreState.log.reversed()) { entry ->
                MCard {
                    Text(
                        "${entry.time} · ${entry.app}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(stringResource(entry.action.labelRes()), style = MaterialTheme.typography.bodyLarge)
                }
            }
        }

        if (CoreState.log.isNotEmpty()) {
            MButton(stringResource(R.string.btn_clear), onClick = { confirmClear = true }, primary = false)
        }
    }

    if (confirmClear) {
        ConfirmDialog(
            title = stringResource(R.string.log_clear_title),
            body = stringResource(R.string.log_clear_body),
            confirmText = stringResource(R.string.btn_clear),
            onConfirm = {
                CoreRuntime.clearLog()
                confirmClear = false
            },
            onDismiss = { confirmClear = false }
        )
    }
}

private fun ElevatedAction.labelRes(): Int = when (this) {
    ElevatedAction.GRANT_ACCESS -> R.string.act_grant_access
    ElevatedAction.START_SERVER -> R.string.act_start_server
    ElevatedAction.STOP_SERVER -> R.string.act_stop_server
    ElevatedAction.LOAD_MODEL -> R.string.act_load_model
}

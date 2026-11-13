package app.meridian.core.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import app.meridian.core.R
import app.meridian.core.bridge.CoreRuntime
import app.meridian.core.state.CoreState
import app.meridian.core.state.Pairing
import app.meridian.core.state.PhoneFamily
import app.meridian.core.ui.components.ChoiceRow
import app.meridian.core.ui.components.MButton
import app.meridian.core.ui.components.MCard
import app.meridian.core.ui.components.ProgressDots
import app.meridian.core.ui.components.SubHeader

private data class Step(val title: Int, val body: Int)

private val steps = listOf(
    Step(R.string.step1_title, R.string.step1_body),
    Step(R.string.step2_title, R.string.step2_body),
    Step(R.string.step3_title, R.string.step3_body),
    Step(R.string.step4_title, R.string.step4_body),
    Step(R.string.step5_title, R.string.step5_body)
)

@Composable
fun SetupScreen(onDone: () -> Unit, onExit: () -> Unit) {
    var step by rememberSaveable { mutableIntStateOf(0) }
    var code by rememberSaveable { mutableStateOf("") }
    var paired by rememberSaveable { mutableStateOf(false) }
    var pairing by remember { mutableStateOf(false) }
    var failures by rememberSaveable { mutableIntStateOf(0) }
    val lastIndex = steps.lastIndex
    val canNext = step != 3 || paired

    Column(
        Modifier.fillMaxSize().padding(16.dp).verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SubHeader(stringResource(R.string.setup_title), onBack = onExit)

        Text(stringResource(R.string.family_switch_label), style = MaterialTheme.typography.bodyMedium)
        ChoiceRow(
            options = listOf(
                PhoneFamily.SAMSUNG to stringResource(R.string.family_samsung),
                PhoneFamily.HONOR to stringResource(R.string.family_honor),
                PhoneFamily.STOCK to stringResource(R.string.family_stock)
            ),
            selected = CoreState.phoneFamily,
            onSelect = { CoreState.phoneFamily = it }
        )

        ProgressDots(count = steps.size, current = step)

        MCard { StepPicture(family = CoreState.phoneFamily, step = step) }

        Text(stringResource(steps[step].title), style = MaterialTheme.typography.titleLarge)
        Text(
            stringResource(steps[step].body),
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        if (step == 1 || step == 2) {
            MButton(
                stringResource(R.string.btn_open_developer),
                onClick = { CoreRuntime.openWirelessDebugging() },
                primary = false
            )
        }

        if (step == 3) {
            PairingCodeInput(
                code = code,
                error = failures > 0 && !paired,
                enabled = !pairing && !paired,
                onChange = { value ->
                    code = value
                    if (value.length == 6 && !pairing && !paired) {
                        pairing = true
                        Pairing.tryPair(value) { ok ->
                            pairing = false
                            if (ok) {
                                paired = true
                            } else {
                                failures++
                                code = ""
                            }
                        }
                    }
                }
            )
            if (pairing) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                    Spacer(Modifier.width(8.dp))
                    Text(stringResource(R.string.pair_working), style = MaterialTheme.typography.bodyMedium)
                }
            }
            if (failures > 0 && !paired) {
                Text(stringResource(R.string.pair_wrong), color = MaterialTheme.colorScheme.error)
            }
            if (failures >= 2 && !paired) HelpCard()
        }

        if (step == lastIndex) {
            MCard { Text(stringResource(R.string.reboot_note), style = MaterialTheme.typography.bodyMedium) }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (step > 0) {
                MButton(
                    stringResource(R.string.btn_back),
                    onClick = { step-- },
                    modifier = Modifier.weight(1f),
                    primary = false
                )
            }
            MButton(
                stringResource(if (step == lastIndex) R.string.btn_finish else R.string.btn_next),
                onClick = {
                    if (step == lastIndex) {
                        CoreRuntime.startCore()
                        onDone()
                    } else step++
                },
                modifier = Modifier.weight(1f),
                enabled = canNext && !pairing
            )
        }
    }
}

/**
 * Per-family illustration slot. Drop PNGs named
 * setup_{samsung|honor|stock}_step{1-5}.png into res/drawable (see
 * docs/SETUP-SCREENSHOTS.md). Falls back to a phone-frame placeholder.
 */
@Composable
private fun StepPicture(family: PhoneFamily, step: Int) {
    val ctx = LocalContext.current
    val name = "setup_" + when (family) {
        PhoneFamily.SAMSUNG -> "samsung"
        PhoneFamily.HONOR -> "honor"
        PhoneFamily.STOCK -> "stock"
    } + "_step" + (step + 1)
    val resId = remember(name) {
        ctx.resources.getIdentifier(name, "drawable", ctx.packageName)
    }
    if (resId != 0) {
        Image(
            painter = painterResource(resId),
            contentDescription = null,
            modifier = Modifier.fillMaxWidth().aspectRatio(16f / 10f),
            contentScale = ContentScale.Fit
        )
        return
    }
    val outline = MaterialTheme.colorScheme.outline
    val familyLabel = stringResource(
        when (family) {
            PhoneFamily.SAMSUNG -> R.string.family_samsung
            PhoneFamily.HONOR -> R.string.family_honor
            PhoneFamily.STOCK -> R.string.family_stock
        }
    )
    Box(Modifier.fillMaxWidth().aspectRatio(16f / 10f), contentAlignment = Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) {
            drawRoundRect(
                color = outline,
                topLeft = Offset(size.width * 0.3f, size.height * 0.08f),
                size = Size(size.width * 0.4f, size.height * 0.84f),
                cornerRadius = CornerRadius(24.dp.toPx()),
                style = Stroke(2.dp.toPx())
            )
        }
        Text("$familyLabel · ${step + 1}/${steps.size}", style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun HelpCard() {
    val context = LocalContext.current
    MCard {
        Text(stringResource(R.string.pair_help_title), style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(8.dp))
        Text(
            stringResource(R.string.pair_help_body),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(Modifier.height(12.dp))
        MButton(
            stringResource(R.string.btn_call_help),
            onClick = {
                try {
                    context.startActivity(
                        Intent(
                            Intent.ACTION_SENDTO,
                            Uri.parse("mailto:kalyx.solutions@proton.me?subject=Meridian%20Core%20support")
                        )
                    )
                } catch (_: Exception) { }
            },
            primary = false
        )
        Spacer(Modifier.height(8.dp))
        MButton(
            stringResource(R.string.btn_share_screen),
            onClick = {
                val send = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(
                        Intent.EXTRA_TEXT,
                        context.getString(R.string.pair_help_share_text)
                    )
                }
                context.startActivity(Intent.createChooser(send, context.getString(R.string.btn_share_screen)))
            },
            primary = false
        )
    }
}

@Composable
private fun PairingCodeInput(
    code: String,
    error: Boolean,
    enabled: Boolean,
    onChange: (String) -> Unit
) {
    val outline = MaterialTheme.colorScheme.outline
    val errorColor = MaterialTheme.colorScheme.error
    val accent = MaterialTheme.colorScheme.primary
    BasicTextField(
        value = code,
        onValueChange = { v -> if (enabled && v.length <= 6 && v.all { it.isDigit() }) onChange(v) },
        enabled = enabled,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
        textStyle = TextStyle(color = Color.Transparent),
        cursorBrush = SolidColor(accent),
        decorationBox = { _ ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                repeat(6) { i ->
                    Box(
                        Modifier
                            .weight(1f)
                            .aspectRatio(0.8f)
                            .border(1.dp, if (error) errorColor else outline, RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            code.getOrNull(i)?.toString() ?: "",
                            style = MaterialTheme.typography.headlineSmall
                        )
                    }
                }
            }
        }
    )
}

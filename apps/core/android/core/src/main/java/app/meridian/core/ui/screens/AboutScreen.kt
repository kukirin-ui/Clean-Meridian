package app.meridian.core.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import app.meridian.core.BuildConfig
import app.meridian.core.R
import app.meridian.core.ui.components.LabeledValue
import app.meridian.core.ui.components.MButton
import app.meridian.core.ui.components.MCard
import app.meridian.core.ui.components.SubHeader

private val licences = listOf(
    "Jetpack Compose" to "Apache-2.0",
    "AndroidX" to "Apache-2.0",
    "Kotlin" to "Apache-2.0",
    "libadb-android (Apache-2.0 option)" to "Apache-2.0",
    "BoringSSL (SPAKE2)" to "OpenSSL / ISC",
    "Conscrypt" to "Apache-2.0",
    "Bouncy Castle" to "MIT"
)

@Composable
fun AboutScreen(onBack: () -> Unit) {
    Column(
        Modifier.fillMaxSize().padding(16.dp).verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SubHeader(stringResource(R.string.about_title), onBack = onBack)

        Image(   /* the full Meridian logo (brand/README.md) */
            painter = painterResource(R.drawable.meridian_logo),
            contentDescription = stringResource(R.string.app_name),
            modifier = Modifier.fillMaxWidth().aspectRatio(1.5f).clip(RoundedCornerShape(18.dp)),
            contentScale = ContentScale.Crop
        )

        MCard {
            LabeledValue(stringResource(R.string.about_version), BuildConfig.VERSION_NAME)
        }

        MCard {
            Text(stringResource(R.string.about_licences), style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(8.dp))
            licences.forEach { (name, licence) -> LabeledValue(name, licence) }
        }

        MCard {
            Text(stringResource(R.string.about_privacy), style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(8.dp))
            Text(stringResource(R.string.about_privacy_body), style = MaterialTheme.typography.bodyMedium)
        }

        MCard {
            val context = LocalContext.current
            Text(stringResource(R.string.about_support), style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(8.dp))
            Text(stringResource(R.string.about_support_body), style = MaterialTheme.typography.bodyMedium)
            Spacer(Modifier.height(8.dp))
            MButton(stringResource(R.string.about_support_mail), primary = false, onClick = {
                val intent = Intent(
                    Intent.ACTION_SENDTO,
                    Uri.parse("mailto:kalyx.solutions@proton.me?subject=Meridian%20Core%20support")
                )
                runCatching { context.startActivity(intent) }
            })
        }
    }
}

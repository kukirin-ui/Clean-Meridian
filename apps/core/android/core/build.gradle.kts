import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

/* The family's version lives in version.properties at the repository root (one place for all five apps). */
val familyVersion = Properties().apply {
    rootProject.file("../../../version.properties").inputStream().use { load(it) }
}

// Share just the canonical guard, not unrelated port bridges and their lint/API surface.
val syncNavGuard by tasks.registering(Sync::class) {
    from("../../../../shared/java/port") { include("com/meridian/port/NavGuard.java", "com/meridian/port/Crash.java") }   /* 3.0.00: Crash, why an app stopped */
    into(layout.buildDirectory.dir("generated/source/navGuard"))
}

// 3.0.00: the Meridian Constitution ships inside Core, read-only (docs/constitution.json is the only place it is written)
val syncConstitution by tasks.registering(Sync::class) {
    from("../../../../docs") { include("constitution.json") }
    into(layout.buildDirectory.dir("generated/assets/constitution"))
}

// 3.0.15: Meridian's release history ships inside Core (docs/history/releases.json is the only place it is written); on every
// update Core puts it into its Mind for Aurora and the helpers (com.meridian.core.mind.Refresh)
val syncReleaseHistory by tasks.registering(Sync::class) {
    from("../../../../docs/history") { include("releases.json") }
    // 3.0.40: Aurora's manual (docs/manual/*.md -> tools/manual.py -> manual.json), imported the same way
    from("../../../../docs/manual") { include("manual.json") }
    into(layout.buildDirectory.dir("generated/assets/history/meridian-docs"))
}

// 3.0.00 Setup: what Core hands Termux (search tools, the knowledge cards, the setup script), built into Core, so a new phone
// needs no repository and nothing typed. Core sends it to Termux over a one-off loopback channel (MeridianSetup).
val termuxBundle by tasks.registering(Tar::class) {
    archiveFileName.set("meridian-termux.tgz")
    compression = Compression.GZIP
    destinationDirectory.set(layout.buildDirectory.dir("generated/assets/termux/termux"))
    from("../../../../knowledge/pack") { include("build_vectors.py", "vector-search-server.py", "scripts/*"); into("knowledge/pack") }
    from("../../../../shared/web") { include("knowledge-pack.json"); into("shared/web") }
}
val termuxSetup by tasks.registering(Copy::class) {
    from("../../../../tools/termux") { include("meridian-setup.sh", "models.json") }
    // 3.0.15: the search starter Core runs itself for Health › Repair (independent of what an older setup installed)
    from("../../../../knowledge/pack/scripts") { include("search-up.sh") }
    into(layout.buildDirectory.dir("generated/assets/termux/termux"))
}

android {
    sourceSets.getByName("main").assets.srcDir(layout.buildDirectory.dir("generated/assets/termux"))
    sourceSets.getByName("main").java.srcDir(layout.buildDirectory.dir("generated/source/navGuard"))
    sourceSets.getByName("main").assets.srcDir(layout.buildDirectory.dir("generated/assets/constitution"))
    sourceSets.getByName("main").assets.srcDir(layout.buildDirectory.dir("generated/assets/history"))

    namespace = "app.meridian.core"
    compileSdk = 35
    ndkVersion = "27.2.12479018"

    defaultConfig {
        applicationId = "com.meridian.core"
        minSdk = 30
        targetSdk = 35
        versionCode = familyVersion.getProperty("versionCode").toInt()
        versionName = familyVersion.getProperty("versionName")
        ndk {
            abiFilters += listOf("armeabi-v7a", "arm64-v8a", "x86", "x86_64")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
        aidl = false
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }

    packaging {
        resources {
            excludes += setOf("META-INF/LICENSE.md", "META-INF/LICENSE-notice.md", "META-INF/*.version")
        }
        jniLibs {
            useLegacyPackaging = true
        }
    }
}

dependencies {
    implementation(project(":elevation"))
    implementation(platform("androidx.compose:compose-bom:2024.09.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.annotation:annotation:1.9.1")
    /* 3.0.00: SQLite compiled into Core, for FTS5 (the platform SQLite has none); Core's Mind only */
    implementation("androidx.sqlite:sqlite-bundled:2.5.0")
    /* 3.0.00 Auralis: reads k2-fsa's .tar.bz2 release archive when the model files cannot be fetched one by one */
    implementation("org.apache.commons:commons-compress:1.27.1")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")   // real org.json for JVM unit tests (Android's stub returns defaults)
}

// Android resource/lint and Java compilation both consume the generated source directory.
tasks.named("preBuild").configure { dependsOn(syncNavGuard, syncConstitution, syncReleaseHistory, termuxBundle, termuxSetup) }

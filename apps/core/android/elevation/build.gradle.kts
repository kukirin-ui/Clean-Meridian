plugins {
    id("com.android.library")
}

android {
    namespace = "com.meridian.core.elevation"
    compileSdk = 35
    ndkVersion = "27.2.12479018"

    defaultConfig {
        minSdk = 30
        consumerProguardFiles("consumer-rules.pro")
        ndk {
            abiFilters += listOf("armeabi-v7a", "arm64-v8a", "x86", "x86_64")
        }
    }

    buildFeatures {
        aidl = true
        buildConfig = false
        prefab = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    externalNativeBuild {
        cmake {
            path = file("src/main/cpp/CMakeLists.txt")
        }
    }

    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
    }
}

dependencies {
    implementation("androidx.annotation:annotation:1.9.1")
    implementation("org.bouncycastle:bcprov-jdk15to18:1.78.1")
    implementation("org.bouncycastle:bcpkix-jdk15to18:1.78.1")
    implementation("org.conscrypt:conscrypt-android:2.5.3")
    // BoringSSL static crypto with SPAKE2 (NDK r27 build). Apache-2.0 / ISC / OpenSSL.
    implementation("io.github.vvb2060.ndk:boringssl:20241024")
    testImplementation("junit:junit:4.13.2")
}

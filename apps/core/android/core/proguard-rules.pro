-keep class com.meridian.core.elevation.server.ElevationServer { public static void main(java.lang.String[]); }
-keep class com.meridian.core.elevation.** { *; }
-keep class io.github.muntashirakon.adb.** { *; }
-keep class org.conscrypt.** { *; }
-keep class org.bouncycastle.** { *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
# 2.5.0: the 3D menu (Java, HubActivity and its HubNative bridge)
-keep class com.meridian.hub.** { *; }
# The 3D menu calls Core's runtime and state by name (HubActivity: kInstance, call, setEnum).
# Without these rules the release build renames those methods and every Core-page button answers
# NoSuchMethodException: Connect, Wireless debugging, priority, the readings.
-keep class app.meridian.core.bridge.** { *; }
-keep class app.meridian.core.state.** { *; }

# 3.0.00: the bundled SQLite driver is reached through JNI
-keep class androidx.sqlite.driver.bundled.** { *; }

# 3.0.00: Core · Translator: the native engine (libmeridian_lang.so) calls Bergamot by its JNI names
-keep class com.meridian.core.lang.Bergamot { native <methods>; }

# 3.0.00 Auralis: sherpa-onnx's native library reads its config classes' fields and calls their constructors by name (JNI)
-keep class com.k2fsa.sherpa.onnx.** { *; }

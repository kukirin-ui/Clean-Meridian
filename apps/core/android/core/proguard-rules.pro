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

# Keep the shell-uid helper entry point (started by name via app_process).
-keep class com.meridian.core.elevation.server.ElevationServer { public static void main(java.lang.String[]); }
-keep class com.meridian.core.elevation.ElevationResult { *; }
-keep class com.meridian.core.elevation.IElevationService { *; }
-keep class com.meridian.core.elevation.IElevationService$Stub { *; }
-keepclassmembers class * implements android.os.Parcelable { public static final ** CREATOR; }
# libadb + SPAKE2
-keep class io.github.muntashirakon.adb.** { *; }
-keep class com.meridian.core.elevation.crypto.** { *; }
-keepclasseswithmembernames class * { native <methods>; }

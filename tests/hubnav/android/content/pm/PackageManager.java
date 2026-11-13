package android.content.pm;
import android.content.Intent;

/** Compile-only F-09 API surface; package launching needs Android/device coverage. */
public class PackageManager {
    public Intent getLaunchIntentForPackage(String packageName) {
        throw new UnsupportedOperationException("Package lookup is outside the Hub host fixture");
    }
}

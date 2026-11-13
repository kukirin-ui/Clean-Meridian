package android.content;
public class Context {
    public int opened;
    public Intent last;
    public boolean noHandler;
    // F-09 compile-only hook; this Hub suite does not simulate installed packages.
    public android.content.pm.PackageManager getPackageManager() {
        throw new UnsupportedOperationException("Package lookup is outside the Hub host fixture");
    }
    public void startActivity(Intent i) {
        if (noHandler) throw new ActivityNotFoundException();
        opened++; last = i;
    }
}

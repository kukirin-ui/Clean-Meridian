package android.os;

/** Compile-only F-09 API surface; never silently replace Android posting with inline work. */
public class Handler {
    public Handler(Looper looper) {
        throw new UnsupportedOperationException("Android scheduling is outside the Hub host fixture");
    }
    public boolean post(Runnable runnable) {
        throw new UnsupportedOperationException("Android scheduling is outside the Hub host fixture");
    }
}

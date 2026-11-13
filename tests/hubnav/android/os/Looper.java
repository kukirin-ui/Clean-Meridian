package android.os;

/** Compile-only F-09 API surface; no Android main thread is simulated here. */
public final class Looper {
    private Looper() { }
    public static Looper getMainLooper() {
        throw new UnsupportedOperationException("Main looper is outside the Hub host fixture");
    }
}

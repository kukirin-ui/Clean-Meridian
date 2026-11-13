package com.meridian.core.work;

import java.net.URI;

/** URL rule for WorkService "http" jobs: a model on this phone (http to 127.0.0.1/localhost with a port) or any https address. */
final class WorkUrls {
    private WorkUrls() { }

    static boolean allowed(String url) {
        if (url == null) return false;
        if (url.startsWith("https://")) return true;
        return isLoopbackHttp(url);
    }

    /** http://127.0.0.1:PORT/... or http://localhost:PORT/...; the parsed host must be loopback (no user info such as 127.0.0.1:1@other.host). */
    static boolean isLoopbackHttp(String url) {
        if (url == null || !(url.startsWith("http://127.0.0.1:") || url.startsWith("http://localhost:"))) return false;
        try {
            URI u = new URI(url);
            String host = u.getHost();
            return "http".equals(u.getScheme()) && u.getRawUserInfo() == null && u.getPort() > 0 && u.getPort() <= 65535
                && ("127.0.0.1".equals(host) || "localhost".equals(host));
        } catch (Exception e) {
            return false;
        }
    }
}

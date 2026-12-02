package com.meridian.hub;
/** Stand-in for Core's renderer recovery (apps/core/.../hub/HubRecovery.java builds Android screens): this test runs the
 *  URL policy only and records that a dead renderer is handed over. */
final class HubRecovery {
    static int handed;
    static boolean gone(android.webkit.WebView view, android.webkit.RenderProcessGoneDetail detail) { handed++; return true; }
}

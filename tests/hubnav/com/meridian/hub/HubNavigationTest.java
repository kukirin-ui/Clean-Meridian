package com.meridian.hub;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Runs the real navigation client and real NavGuard with minimal Android host stand-ins. */
public final class HubNavigationTest {
    static int count;
    static void check(boolean ok, String name) {
        count++;
        if (!ok) throw new AssertionError(name);
    }
    static WebResourceRequest request(final String url, final boolean main, final boolean tap) {
        return new WebResourceRequest() {
            public Uri getUrl() { return url == null ? null : Uri.parse(url); }
            public boolean isForMainFrame() { return main; }
            public boolean hasGesture() { return tap; }
            public java.util.Map<String,String> getRequestHeaders() { return java.util.Collections.emptyMap(); }
        };
    }
    public static void main(String[] args) throws Exception {
        // A default WebViewClient represents the actual pre-F-08 HubActivity wiring.
        WebViewClient client = args.length > 0 && args[0].equals("baseline")
            ? new WebViewClient() : (WebViewClient) Class.forName("com.meridian.hub.HubNavigation").getDeclaredConstructor().newInstance();
        Context context = new Context(); WebView web = new WebView(context);
        check(client.shouldOverrideUrlLoading(web, request("https://example.com", true, false)), "script navigation must be blocked");
        check(context.opened == 0, "script navigation must not launch an activity");
        check(!client.shouldOverrideUrlLoading(web, request("file:///android_asset/hub/index.html", true, false)), "main asset stays inside");
        String[] blocked = {"http://127.0.0.1:8080/", "javascript:alert(1)", "data:text/html,evil", "content://x", "intent://x", "file:///sdcard/a.html", "file:///android_asset/../x", "file:///android_asset/%2e%2e/x", "about:blank", ""};
        for (String url : blocked) check(client.shouldOverrideUrlLoading(web, request(url, true, true)), "blocked scheme/path: " + url);
        for (String url : new String[] {"file:///android_asset/hub/frame.html", "https://example.com", "mailto:a@example.com"}) {
            for (boolean tap : new boolean[] {false, true}) check(client.shouldOverrideUrlLoading(web, request(url, false, tap)), "subframe blocked: " + url);
        }
        check(context.opened == 0, "blocked navigations never launch externally");
        for (String url : new String[] {"https://example.com/path", "mailto:a@example.com"}) {
            check(client.shouldOverrideUrlLoading(web, request(url, true, true)), "tap handled outside");
            check(context.last.uri.toString().equals(url), "exact tapped URL dispatched");
            check(Intent.ACTION_VIEW.equals(context.last.action), "ACTION_VIEW");
            check((context.last.flags & Intent.FLAG_ACTIVITY_NEW_TASK) != 0, "new task flag");
        }
        check(context.opened == 2, "only two explicit taps launched");
        check(client.shouldOverrideUrlLoading(web, request("mailto:a@example.com", true, false)), "script mailto blocked");
        for (String url : new String[] {"https://example.com", "mailto:a@example.com", "http://example.com"}) check(client.shouldOverrideUrlLoading(web, url), "legacy cannot establish tap: blocked");
        check(!client.shouldOverrideUrlLoading(web, "file:///android_asset/hub/index.html"), "legacy asset retained");
        check(client.shouldOverrideUrlLoading(web, (WebResourceRequest) null), "null request blocked");
        check(client.shouldOverrideUrlLoading(web, request(null, true, true)), "null URL blocked");
        check(context.opened == 2, "no legacy/script/subframe launch");
        context.noHandler = true;
        check(client.shouldOverrideUrlLoading(web, request("https://example.com", true, true)), "missing browser handled safely");
        check(context.opened == 2, "no browser does not count as opened");
        WebResourceRequest frameRequest = new WebResourceRequest() {
            public Uri getUrl() { return Uri.parse("file:///android_asset/hub/index.html"); }
            public boolean isForMainFrame() { return false; }
            public boolean hasGesture() { return true; }
            public java.util.Map<String,String> getRequestHeaders() { return java.util.Collections.singletonMap("sec-fetch-dest", "iframe"); }
        };
        check(client.shouldInterceptRequest(web, frameRequest) != null, "initial URL-backed asset frame refused by interception");
        if (!(args.length > 0 && args[0].equals("baseline"))) {   /* 3.0.30: a dead renderer is handed to HubRecovery, and handled */
            check(client.onRenderProcessGone(web, null) && HubRecovery.handed == 1, "a dead renderer goes to HubRecovery");
        }
        check(client.shouldInterceptRequest(web, request("https://example.com/a.js", false, false)) != null, "remote subresource refused");
        check(client.shouldInterceptRequest(web, request("file:///android_asset/hub/hub.js", false, false)) == null, "trusted main-page JS subresource remains loadable");
        check(client.shouldInterceptRequest(web, request("file:///android_asset/hub/index.html", true, false)) == null, "main page unaffected by resource intercept");
        check(client.shouldInterceptRequest(web, null) != null, "null intercepted request fails closed");
        System.out.println("hubnavguardtest: all " + count + " ok");
    }
}

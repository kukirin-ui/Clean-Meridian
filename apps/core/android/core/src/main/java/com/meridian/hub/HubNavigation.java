package com.meridian.hub;

import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.util.Map;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.meridian.port.NavGuard;

/** Core uses the family's canonical URL policy; a dead renderer goes to HubRecovery. */
public final class HubNavigation extends WebViewClient {
    private static WebResourceResponse refused() {
        return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        if (request == null) return refused();
        if (request.isForMainFrame()) return null;
        Map<String, String> headers = request.getRequestHeaders();
        if (headers != null) for (Map.Entry<String, String> header : headers.entrySet()) {
            if ("Sec-Fetch-Dest".equalsIgnoreCase(header.getKey())) {
                String dest = header.getValue();
                if ("iframe".equalsIgnoreCase(dest) || "frame".equalsIgnoreCase(dest)
                        || "document".equalsIgnoreCase(dest) || "object".equalsIgnoreCase(dest)
                        || "embed".equalsIgnoreCase(dest)) return refused();
            }
        }
        String url = request.getUrl() == null ? null : request.getUrl().toString();
        return NavGuard.decide(url) == NavGuard.ALLOW_IN_WEBVIEW ? null : refused();
    }

    /** Renderer termination is distinct from a Java Activity crash; HubRecovery handles it (3.0.30: moved there so this
     *  class is only the URL policy, and tests/hubnavguardtest.sh runs it with small stand-ins). */
    @Override
    public boolean onRenderProcessGone(final WebView view, final android.webkit.RenderProcessGoneDetail detail) {
        return HubRecovery.gone(view, detail);
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        if (request == null || !request.isForMainFrame()) return true;
        return NavGuard.override(view, request);
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, String url) {
        return NavGuard.decide(url) != NavGuard.ALLOW_IN_WEBVIEW;
    }
}

package com.meridian.hub;

import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.util.Map;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.meridian.port.NavGuard;

/** Core uses the family's canonical URL policy without exposing HubNative to remote pages. */
public final class HubNavigation extends WebViewClient {
    private static WebResourceResponse refused() {
        return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        if (request == null) return refused();
        if (request.isForMainFrame()) return null;
        // isForMainFrame=false also describes the main page's JS/images: do not block those asset resources.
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

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        // No subframe navigation is trusted, including local asset frames.
        if (request == null || !request.isForMainFrame()) return true;
        return NavGuard.override(view, request);
    }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, String url) {
        // This legacy callback has no frame/gesture evidence. Never launch another app from it.
        return NavGuard.decide(url) != NavGuard.ALLOW_IN_WEBVIEW;
    }
}

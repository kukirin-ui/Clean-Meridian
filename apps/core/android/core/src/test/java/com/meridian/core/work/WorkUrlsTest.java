package com.meridian.core.work;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** WorkService http rule: loopback http with a port, or any https address. */
public final class WorkUrlsTest {
    @Test
    public void loopbackHttpWithPortIsAllowed() {
        assertTrue(WorkUrls.allowed("http://127.0.0.1:8080/v1/chat/completions"));
        assertTrue(WorkUrls.allowed("http://localhost:8081/health"));
        assertTrue(WorkUrls.allowed("http://127.0.0.1:8080"));
    }

    @Test
    public void httpsIsAllowed() {
        assertTrue(WorkUrls.allowed("https://api.example.com/v1/chat"));
        assertTrue(WorkUrls.allowed("https://127.0.0.1:8443/"));
    }

    @Test
    public void publicHttpIsRefused() {
        assertFalse(WorkUrls.allowed("http://example.com/"));
        assertFalse(WorkUrls.allowed("http://10.0.0.2:8080/"));
        assertFalse(WorkUrls.allowed("http://127.0.0.2:8080/"));
    }

    @Test
    public void loopbackWithoutPortIsRefused() {
        assertFalse(WorkUrls.allowed("http://127.0.0.1/"));
        assertFalse(WorkUrls.allowed("http://localhost/"));
        assertFalse(WorkUrls.allowed("http://127.0.0.1:/x"));
        assertFalse(WorkUrls.allowed("http://127.0.0.1:65536/"));
        assertFalse(WorkUrls.allowed("http://localhost:99999/"));
        assertTrue(WorkUrls.allowed("http://127.0.0.1:65535/"));
    }

    @Test
    public void userInfoTrickIsRefused() {
        assertFalse(WorkUrls.allowed("http://127.0.0.1:1@other.host/"));
        assertFalse(WorkUrls.allowed("http://localhost:x@other.host:80/"));
    }

    @Test
    public void lookalikeHostsAreRefused() {
        assertFalse(WorkUrls.allowed("http://localhost.other.host:8080/"));
        assertFalse(WorkUrls.allowed("http://127.0.0.1.other.host:8080/"));
    }

    @Test
    public void otherSchemesAndEmptyAreRefused() {
        assertFalse(WorkUrls.allowed(null));
        assertFalse(WorkUrls.allowed(""));
        assertFalse(WorkUrls.allowed("HTTP://127.0.0.1:8080/"));
        assertFalse(WorkUrls.allowed("file:///sdcard/x"));
        assertFalse(WorkUrls.allowed("ftp://127.0.0.1:21/"));
        assertFalse(WorkUrls.allowed("javascript:alert(1)"));
    }
}

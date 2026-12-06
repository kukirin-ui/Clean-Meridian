package com.meridian.core.work;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** 2.6.58: Chat's model servers are shared through Core (ModelGate). */
public final class ModelGateTest {
    private static final String V1 = "/v1/chat/completions";

    @Test
    public void otherAppsAreHeldOnChatPortsOnly() {
        assertEquals(8080, ModelGate.heldPort("nullcloud", "http://127.0.0.1:8080" + V1, null));
        assertEquals(8081, ModelGate.heldPort("parallel", "http://localhost:8081" + V1, null));
        assertEquals(8082, ModelGate.heldPort("gaming", "http://127.0.0.1:8082" + V1, null));
        assertEquals(0, ModelGate.heldPort("nullcloud", "http://127.0.0.1:8087" + V1, null));   // NullCloud's own server
        assertEquals(0, ModelGate.heldPort("nullcloud", "https://api.example.com" + V1, null));
        assertEquals(0, ModelGate.heldPort("nullcloud", "http://127.0.0.1:8080@evil.example" + V1, null));
    }

    @Test
    public void chatsOwnJobsAreNeverHeld() {
        assertEquals(0, ModelGate.heldPort("chat", "http://127.0.0.1:8080" + V1, null));
        assertEquals(0, ModelGate.heldPort("chat", "http://127.0.0.1:8082" + V1, null));
    }

    @Test
    public void chatPortsComeFromTheEngineRecordToo() {
        String env = "{\"seq\":4,\"at\":1,\"from\":\"chat\",\"data\":{\"url\":\"http://127.0.0.1:8090/v1\",\"name\":\"x\",\"helper\":{\"url\":\"http://127.0.0.1:8081/v1\"},\"judge\":{\"url\":\"http://127.0.0.1:8095/v1\"}}}";
        assertArrayEquals(new int[] { 8080, 8081, 8082, 8089, 8090, 8095 }, ModelGate.chatPorts(env));
        assertArrayEquals(new int[] { 8080, 8081, 8082, 8089, 8090 }, ModelGate.chatPorts(null));
        assertArrayEquals(new int[] { 8080, 8081, 8082, 8089, 8090 }, ModelGate.chatPorts("not json"));
        assertArrayEquals(new int[] { 8080, 8081, 8082, 8089, 8090 }, ModelGate.chatPorts("{\"url\":\"http://127.0.0.1:8087/v1\",\"name\":\"n\"}"));   // never NullCloud's port
        assertEquals(8090, ModelGate.heldPort("nullcloud", "http://127.0.0.1:8090" + V1, ModelGate.chatPorts(env)));
    }

    @Test
    public void busyFromSlotsOrHealth() {
        assertTrue(ModelGate.busy(200, "[{\"id\":0,\"is_processing\":true}]", 0));
        assertFalse(ModelGate.busy(200, "[{\"id\":0,\"is_processing\":false},{\"id\":1,\"is_processing\":false}]", 0));
        assertTrue(ModelGate.busy(200, "[{\"id\":0,\"is_processing\":false},{\"id\":1,\"is_processing\":true}]", 0));
        assertTrue(ModelGate.busy(501, "{\"error\":\"slots disabled\"}", 503));
        assertFalse(ModelGate.busy(501, "", 200));
        assertFalse(ModelGate.busy(0, "", 0));   // no server: not busy, the job fails on its own as before
        assertTrue(ModelGate.busy(200, "[{\"id\":0,\"is_processing\": true,\"params\":{\"n_predict\":-1,\"samp", 0));   // cut at the read limit
    }

    @Test
    public void heldJobSteps() {
        assertEquals(ModelGate.Step.GO, ModelGate.next(false, false, false, false, 0));
        assertEquals(ModelGate.Step.WAIT, ModelGate.next(true, false, false, false, 1000));
        assertEquals(ModelGate.Step.GO, ModelGate.next(true, true, false, false, 1000));   // Allow now
        assertEquals(ModelGate.Step.DENIED, ModelGate.next(true, false, true, false, 1000));
        assertEquals(ModelGate.Step.CANCELLED, ModelGate.next(true, true, false, true, 1000));
        assertEquals(ModelGate.Step.TIMEOUT, ModelGate.next(true, false, false, false, ModelGate.MAX_WAIT_MS));
    }
}

package com.meridian.core.mind;

import static org.junit.Assert.*;

import org.json.JSONObject;
import org.junit.Test;

/** 3.0.15 Roster: an app's check-in is judged against facts Core reads itself; a check-in alone is never healthy. */
public class RosterTest {
    static final String TOPO = "7f172268a013";
    static final long NOW = 1_800_000_000_000L;

    static Roster.Facts installed(long code, long updated) {
        Roster.Facts f = new Roster.Facts(); f.installed = true; f.versionCode = code; f.versionName = "3.0.1.4"; f.lastUpdate = updated; return f;
    }
    static JSONObject checkin(long at, String topo, Boolean helper, boolean active) throws Exception {
        JSONObject c = new JSONObject().put("app", "chat").put("at", at).put("active", active);
        if (topo != null) c.put("topo", topo);
        if (helper != null) c.put("helper", helper.booleanValue());
        return c;
    }

    @Test public void notInstalledIsMissing() {
        assertEquals(Roster.Status.MISSING, Roster.judge(new Roster.Facts(), 135, TOPO, true, NOW).status);
        assertEquals(Roster.Status.MISSING, Roster.judge(null, 135, TOPO, true, NOW).status);
    }

    @Test public void installedWithoutCheckinIsOnlyRegistered() {
        Roster.Verdict v = Roster.judge(installed(135, NOW - 1000), 135, TOPO, true, NOW);
        assertEquals(Roster.Status.REGISTERED, v.status);
        assertFalse("registration alone is not health", v.synced());
    }

    @Test public void updatedAfterItsCheckinIsRegisteredAgain() throws Exception {
        Roster.Facts f = installed(135, NOW - 1000); f.checkin = checkin(NOW - 5000, TOPO, true, true);
        assertEquals(Roster.Status.REGISTERED, Roster.judge(f, 135, TOPO, true, NOW).status);
    }

    @Test public void anotherReleaseThanCoreIsStale() throws Exception {
        Roster.Facts f = installed(134, NOW - 60_000); f.checkin = checkin(NOW - 1000, TOPO, true, true);
        Roster.Verdict v = Roster.judge(f, 135, TOPO, true, NOW);
        assertEquals(Roster.Status.STALE, v.status);
        assertTrue(v.why, v.why.contains("134") && v.why.contains("135"));
    }

    @Test public void anotherTopologyOrNoneIsStale() throws Exception {
        Roster.Facts f = installed(135, NOW - 60_000); f.checkin = checkin(NOW - 1000, "000000000000", true, true);
        assertEquals(Roster.Status.STALE, Roster.judge(f, 135, TOPO, true, NOW).status);
        f.checkin = checkin(NOW - 1000, null, true, true);
        Roster.Verdict v = Roster.judge(f, 135, TOPO, true, NOW);
        assertEquals("a check-in from before 3.0.15 names no topology", Roster.Status.STALE, v.status);
    }

    @Test public void helperNotFollowingTheOwnersSwitchIsStale() throws Exception {
        Roster.Facts f = installed(135, NOW - 60_000); f.checkin = checkin(NOW - 1000, TOPO, true, true);
        assertEquals(Roster.Status.STALE, Roster.judge(f, 135, TOPO, false, NOW).status);
        assertEquals("no prm.suite yet: nothing to compare", Roster.Status.ACTIVE, Roster.judge(f, 135, TOPO, null, NOW).status);
        f.checkin = checkin(NOW - 1000, TOPO, null, true);
        assertEquals("an app that has not seen prm.suite says nothing about its helper", Roster.Status.ACTIVE, Roster.judge(f, 135, TOPO, false, NOW).status);
    }

    @Test public void aCrashAfterTheCheckinIsDegradedOneBeforeIsNot() throws Exception {
        Roster.Facts f = installed(135, NOW - 60_000); f.checkin = checkin(NOW - 10_000, TOPO, true, true);
        f.lastCrash = NOW - 5_000;
        assertEquals(Roster.Status.DEGRADED, Roster.judge(f, 135, TOPO, true, NOW).status);
        f.lastCrash = NOW - 20_000;
        assertEquals("it opened again after the crash", Roster.Status.ACTIVE, Roster.judge(f, 135, TOPO, true, NOW).status);
    }

    @Test public void activeOnlyWhenInFrontAndRecentOtherwiseIdle() throws Exception {
        Roster.Facts f = installed(135, NOW - 600_000);
        f.checkin = checkin(NOW - 1000, TOPO, true, true);
        Roster.Verdict v = Roster.judge(f, 135, TOPO, true, NOW);
        assertEquals(Roster.Status.ACTIVE, v.status); assertTrue(v.synced());
        f.checkin = checkin(NOW - Roster.ACTIVE_MS - 1, TOPO, true, true);
        assertEquals("an old check-in from the front is idle, not active", Roster.Status.IDLE, Roster.judge(f, 135, TOPO, true, NOW).status);
        f.checkin = checkin(NOW - 1000, TOPO, true, false);
        v = Roster.judge(f, 135, TOPO, true, NOW);
        assertEquals(Roster.Status.IDLE, v.status); assertTrue(v.synced());
    }

    @Test public void checkinWithoutTimeIsNotACheckin() throws Exception {
        Roster.Facts f = installed(135, NOW - 600_000); f.checkin = new JSONObject().put("app", "chat");
        assertEquals(Roster.Status.REGISTERED, Roster.judge(f, 135, TOPO, true, NOW).status);
    }

    /** 3.0.15 (Android Lab): the modules a page registers are kept only when well formed, at most 8 */
    @Test
    public void modulesAreFilteredAndCapped() throws Exception {
        org.json.JSONObject ci = new org.json.JSONObject().put("mods", new org.json.JSONArray()
            .put("android-lab@1.11.0").put("android-eng@1.0.0").put("Bad Id@1").put("x@").put(7).put("../x@1.0"));
        org.json.JSONArray m = Roster.modules(ci);
        assertEquals(2, m.length());
        assertEquals("android-lab@1.11.0", m.getString(0));
        assertEquals("android-eng@1.0.0", m.getString(1));
        org.json.JSONArray many = new org.json.JSONArray();
        for (int i = 0; i < 12; i++) many.put("m" + i + "@1");
        assertEquals(8, Roster.modules(new org.json.JSONObject().put("mods", many)).length());
        assertEquals(0, Roster.modules(null).length());
        assertEquals(0, Roster.modules(new org.json.JSONObject()).length());
    }

    /* 3.0.30: part of the page did not start (the start watch's list in the check-in) */
    @Test public void aPartThatDidNotStartIsDegradedAndNamed() throws Exception {
        Roster.Facts f = installed(135, NOW - 60_000); f.checkin = checkin(NOW - 1000, TOPO, true, true);
        f.checkin.put("miss", new org.json.JSONArray().put("meridian-struct.js: not found"));
        Roster.Verdict v = Roster.judge(f, 135, TOPO, true, NOW);
        assertEquals(Roster.Status.DEGRADED, v.status);
        assertTrue(v.why, v.why.contains("meridian-struct.js: not found"));
        assertFalse(v.synced());
    }

    @Test public void anEmptyListIsHealthyAndTheListIsBounded() throws Exception {
        Roster.Facts f = installed(135, NOW - 60_000); f.checkin = checkin(NOW - 1000, TOPO, true, true);
        f.checkin.put("miss", new org.json.JSONArray());
        assertEquals(Roster.Status.ACTIVE, Roster.judge(f, 135, TOPO, true, NOW).status);
        org.json.JSONArray many = new org.json.JSONArray();
        for (int i = 0; i < 20; i++) many.put(i == 3 ? (Object) 7 : "x" + i + ".js: stopped while starting: " + new String(new char[200]).replace('\0', 'e'));
        org.json.JSONArray kept = Roster.missing(new JSONObject().put("miss", many));
        assertEquals(8, kept.length());
        for (int i = 0; i < kept.length(); i++) assertTrue(kept.get(i) instanceof String && kept.getString(i).length() <= 120);
        assertEquals(0, Roster.missing(null).length());
    }
}

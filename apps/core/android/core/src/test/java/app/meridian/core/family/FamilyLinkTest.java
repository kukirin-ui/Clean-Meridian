package app.meridian.core.family;

import org.junit.Test;

public final class FamilyLinkTest {
    @Test
    public void familyPresenceAndSharedState() {
        check(FamilyLink.prefKey(FamilyLink.GAMING).equals("linkGaming"), "gaming key");
        check(FamilyLink.prefKey("com.example.other") == null, "unknown package is not a family app");
        check(FamilyLink.presence(false, true) == FamilyLink.Presence.ABSENT, "missing app is not linked");
        check(FamilyLink.presence(true, false) == FamilyLink.Presence.INSTALLED, "install is not a connection");
        check(FamilyLink.presence(true, true) == FamilyLink.Presence.LINKED, "installed and linked");
        check(!FamilyLink.sharedStateActive(true, false), "shared state stays off until connect");
        check(!FamilyLink.sharedStateActive(false, true), "uninstalled link does not share state");
        check(FamilyLink.sharedStateActive(true, true), "shared state is on only while connected");
    }

    private static void check(boolean cond, String message) {
        if (!cond) throw new AssertionError(message);
    }
}

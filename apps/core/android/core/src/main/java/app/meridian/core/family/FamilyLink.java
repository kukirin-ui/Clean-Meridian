package app.meridian.core.family;

/**
 * Link rules for the five separate Meridian apps.
 * Installing an app does not merge it into Core. Shared settings turn on only
 * after an explicit link, and only while that package is still installed.
 */
public final class FamilyLink {
    public static final String CORE = "com.meridian.core";
    public static final String GAMING = "com.meridian.shell.gaming";
    public static final String PARALLEL = "com.meridian.parallel";
    public static final String CHAT = "com.meridian.chat";
    public static final String NULLCLOUD = "com.meridian.nullcloud";

    public enum Presence {
        ABSENT,
        INSTALLED,
        LINKED
    }

    private FamilyLink() {}

    /** Boolean stored in the shared family settings blob. Unknown packages are not linkable. */
    public static String prefKey(String packageName) {
        if (packageName == null) return null;
        switch (packageName) {
            case CORE:
                return "linkCore";
            case GAMING:
                return "linkGaming";
            case PARALLEL:
                return "linkParallel";
            case CHAT:
                return "linkChat";
            case NULLCLOUD:
                return "linkNull";
            default:
                return null;
        }
    }

    public static Presence presence(boolean installed, boolean linked) {
        if (!installed) return Presence.ABSENT;
        if (linked) return Presence.LINKED;
        return Presence.INSTALLED;
    }

    /** Shared theme, language, and the other family settings apply only in this state. */
    public static boolean sharedStateActive(boolean installed, boolean linked) {
        return presence(installed, linked) == Presence.LINKED;
    }
}

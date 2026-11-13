package app.meridian.core.state;

import java.util.Locale;
import com.meridian.core.elevation.LinkTokens;

/**
 * Pure connection state machine for Meridian Core.
 *
 * Disconnected → Pairing → Connecting → Connected → Reconnecting → Error.
 * An already-paired phone never has to walk the setup guide again: a drop
 * returns to Disconnected, and Start reconnects.
 */
public final class LinkMachine {
    private LinkMachine() {}

    public enum Action { OPEN_SETUP, RECONNECT, IGNORE }

    public static final class Decision {
        public final LinkSnapshot snapshot;
        public final Action action;

        public Decision(LinkSnapshot snapshot, Action action) {
            this.snapshot = snapshot;
            this.action = action;
        }
    }

    public static LinkSnapshot initial(boolean everPaired) {
        return new LinkSnapshot(LinkSnapshot.Phase.DISCONNECTED, null, null, everPaired, false);
    }

    public static LinkSnapshot onProbeStarted(LinkSnapshot s) {
        LinkSnapshot.Phase phase = s.everPaired || s.wasLive
                ? LinkSnapshot.Phase.RECONNECTING
                : LinkSnapshot.Phase.CONNECTING;
        return s.with(phase, s.endpoint, null, s.everPaired, s.wasLive);
    }

    public static LinkSnapshot onPairStarted(LinkSnapshot s) {
        return s.with(LinkSnapshot.Phase.PAIRING, s.endpoint, null, s.everPaired, s.wasLive);
    }

    public static LinkSnapshot onDisconnect(LinkSnapshot s) {
        return s.with(LinkSnapshot.Phase.DISCONNECTED, s.endpoint, null, s.everPaired, s.wasLive);
    }

    /** User tapped Start / Reconnect. Does not open setup when the phone was paired before. */
    public static Decision onStart(LinkSnapshot s) {
        switch (s.phase) {
            case CONNECTED:
            case PAIRING:
            case CONNECTING:
            case RECONNECTING:
                return new Decision(s, Action.IGNORE);
            case DISCONNECTED:
            case ERROR:
                if (s.everPaired) {
                    return new Decision(onProbeStarted(s), Action.RECONNECT);
                }
                return new Decision(s, Action.OPEN_SETUP);
            default:
                return new Decision(s, Action.IGNORE);
        }
    }

    /**
     * @param state elevation state: -2 unsupported, -1 idle, 0 paired, 1 connected, 2 running
     */
    public static LinkSnapshot onElevation(LinkSnapshot s, int state, String detail, String endpoint) {
        String d = detail == null ? "" : detail;
        String ep = endpoint != null && !endpoint.isEmpty() ? endpoint : s.endpoint;
        boolean paired = s.everPaired || state >= 0;
        if (d.startsWith("found ")) {
            String found = d.substring("found ".length()).trim();
            if (!found.isEmpty()) ep = found;
            LinkSnapshot.Phase phase = s.phase == LinkSnapshot.Phase.DISCONNECTED
                    ? LinkSnapshot.Phase.PAIRING : s.phase;
            return s.with(phase, ep, d, paired, s.wasLive);
        }
        if (state == 1 || state == 2) {
            String kept = LinkTokens.LOCAL_HELPER.equals(d) ? d : null;
            return s.with(LinkSnapshot.Phase.CONNECTED, ep, kept, true, true);
        }
        if (state == -2) {
            return s.with(LinkSnapshot.Phase.ERROR, ep,
                    d.isEmpty() ? "needs Android 11+" : d, paired, s.wasLive);
        }
        if (d.startsWith("connecting")) {
            LinkSnapshot.Phase phase = (paired || s.wasLive)
                    ? LinkSnapshot.Phase.RECONNECTING
                    : LinkSnapshot.Phase.CONNECTING;
            return s.with(phase, ep, null, paired, s.wasLive);
        }
        if ("paired".equals(d) && (s.phase == LinkSnapshot.Phase.PAIRING
                || s.phase == LinkSnapshot.Phase.CONNECTING
                || s.phase == LinkSnapshot.Phase.RECONNECTING)) {
            return s.with(LinkSnapshot.Phase.CONNECTING, ep, null, true, s.wasLive);
        }
        if ("connection dropped".equals(d) || "disconnected".equals(d) || "forgotten".equals(d)) {
            boolean stillPaired = "forgotten".equals(d) ? false : paired;
            String kept = "forgotten".equals(d) ? null : ep;
            return s.with(LinkSnapshot.Phase.DISCONNECTED, kept, null, stillPaired, s.wasLive);
        }
        if (LinkTokens.HELPER_STOPPED.equals(d)) {
            return s.with(LinkSnapshot.Phase.DISCONNECTED, ep, d, paired, s.wasLive);
        }
        if (d.startsWith("reconnect failed")) {
            if (d.contains("Wireless debugging") || d.contains("tap Reconnect")) {
                return s.with(LinkSnapshot.Phase.DISCONNECTED, ep, d, paired, s.wasLive);
            }
            return s.with(LinkSnapshot.Phase.ERROR, ep, d, paired, s.wasLive);
        }
        if (s.phase == LinkSnapshot.Phase.PAIRING
                || s.phase == LinkSnapshot.Phase.CONNECTING
                || s.phase == LinkSnapshot.Phase.RECONNECTING) {
            if (d.toLowerCase(Locale.ROOT).contains("fail") || d.toLowerCase(Locale.ROOT).contains("unauthor")) {
                return s.with(LinkSnapshot.Phase.ERROR, ep, d, paired, s.wasLive);
            }
            return s.with(s.phase, ep, d.isEmpty() ? s.detail : d, paired, s.wasLive);
        }
        if (state <= 0) {
            return s.with(LinkSnapshot.Phase.DISCONNECTED, ep, null, paired, s.wasLive);
        }
        return s;
    }
}

package app.meridian.core.state;

import java.util.Objects;

/** Immutable connection snapshot. A new instance is published on every transition. */
public final class LinkSnapshot {
    public enum Phase {
        DISCONNECTED,
        PAIRING,
        CONNECTING,
        CONNECTED,
        RECONNECTING,
        ERROR
    }

    public final Phase phase;
    public final String endpoint;
    public final String detail;
    public final boolean everPaired;
    public final boolean wasLive;

    public LinkSnapshot(Phase phase, String endpoint, String detail, boolean everPaired, boolean wasLive) {
        this.phase = phase == null ? Phase.DISCONNECTED : phase;
        this.endpoint = endpoint;
        this.detail = detail;
        this.everPaired = everPaired;
        this.wasLive = wasLive;
    }

    public LinkSnapshot with(Phase phase, String endpoint, String detail, boolean everPaired, boolean wasLive) {
        return new LinkSnapshot(phase, endpoint, detail, everPaired, wasLive);
    }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof LinkSnapshot)) return false;
        LinkSnapshot that = (LinkSnapshot) o;
        return everPaired == that.everPaired
                && wasLive == that.wasLive
                && phase == that.phase
                && Objects.equals(endpoint, that.endpoint)
                && Objects.equals(detail, that.detail);
    }

    @Override public int hashCode() {
        return Objects.hash(phase, endpoint, detail, everPaired, wasLive);
    }
}

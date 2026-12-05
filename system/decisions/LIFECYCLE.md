# Lifecycle vocabulary

Words for the life of a part, so every module means the same thing by them. These are documentation labels only: no
lifecycle manager or state machine exists, and none is implied.

- DISCOVERED: found by the inventory or the BIOS, not yet checked.
- REGISTERED: has a valid manifest in the map.
- AVAILABLE: can be used; its dependencies are there.
- ACTIVE: running or in use now.
- SUSPENDED: paused on purpose (CPU released, memory kept).
- DEGRADED: works with less than it should, and says what is missing.
- FAILED: stopped working; the Guardian sees it.
- RETIRED: no longer used, with a reason and a replacement recorded in system/deprecated/.

What permits each state, the allowed transitions and who owns them are decided with the OS layer (ADR-0009).

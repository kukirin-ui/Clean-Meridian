# ADR-0008: Heat Guard and cluster screens in Chat, logic in Phone and OS

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

Chat is where the owner works; the thermal and cluster logic belongs to the device and the system.

## Options

Logic in Chat; screens and logic in Phone; screens in Chat and logic in Phone/OS.

## Decision

Chat shows the Heat Guard and cluster controls; what they decide and do lives in Phone (thermal policy) and OS.

## Consequences

- Easier: The control panel is where the owner is; the rules stay in one place for every app.
- Harder: Chat depends on Phone's contract for these screens.

## Revisit when

If another app needs the same controls.

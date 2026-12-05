# ADR-0005: One process per model endpoint, each with its own pod

- Status: ACCEPTED (the owner, 2026-12-05)
- Date: 2026-12-05

## Context

One model server failing or being rebuilt stopped the others; every port needed its own build, driver and settings.

## Options

One server with several slots; one process per TCP port.

## Decision

Every model endpoint (8080, 8081, 8082, 8085) is its own llama-server process with its own folder (~/.meridian/ports/<port>: build, driver, env, ensure.sh).

## Consequences

- Easier: One endpoint can fail, rebuild or change driver without touching the others.
- Harder: More processes count against Android's phantom process limit; builds take storage per preset.

## Revisit when

If the own C++ engine on llama.cpp's library replaces the separate servers.

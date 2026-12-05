# ADR-0018: Sandboxes in closed circles of three workers and a closer

- Status: PROPOSED, the circle layout refined by ADR-0019 (the owner's plan, 2026-12-05)
- Date: 2026-12-05

## Context

The owner wants many sandboxes and models so the work spreads out in time, with every circle closing on a fourth
step. Android lets all apps together run 32 background processes (phantom process killer), so a sandbox cannot be a
process that stays alive.

## Options

One shared sandbox (today's Parallel Sandbox); a sandbox per job; fixed circles of sandboxes.

## Decision (proposed)

- One pattern everywhere: three workers and a closer, 1-2-3 > 4. The closer judges and ends the circle.
- Each app has one basic sandbox; the apps' sandboxes form the main circle, seat 1-2-3 > 4. Open: five apps, four
  places: which app is which place.
- Each endpoint has at least two sandboxes; the endpoints form omni1-omni2-omni3 > omni4, eight in all.
- The Fixer has its own four: fix1-fix2-fix3 > fix4.
- Android Lab has its own four: lab1-lab2-lab3 > lab4.
- That is about 20 sandboxes. A sandbox is a folder, a queue and a limit, not a running process: only a job that runs
  counts against the 32, and the core table (core-table-and-ram-budget) says which cores and how much RAM each may use.
- Every app keeps its maintenance helper.

## Consequences

- Easier: multitasking has fixed places; a failed worker does not end the circle, the closer sees it.
- Harder: the core table, the residency manager and the memory governor must agree before any circle runs.

## Revisit when

The owner confirms the counts and which app is which place in the main circle.

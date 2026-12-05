# ADR-0019: The city: two two-way rings around Core

- Status: PROPOSED (the owner's drawing, 2026-12-05; names proposed by Claude, to be confirmed)
- Date: 2026-12-05
- Refines: ADR-0018 (which app is which place; Core gets no towers of its own)

## Context

ADR-0018 left open which of five apps takes which of four places. The owner drew it: Core in the middle, the other
four apps in the corners, two rings of towers, rails both ways.

## Decision (proposed)

- Core sits in the middle as the librarian, not a worker: knowledge, shared cards and the ports. It has no towers of
  its own. Knowledge stays in the centre, where it is hardest to lose, and every tower reads all of it.
- Inner ring, four towers around Core: center-fix (Fixer), center-debug (Debugger), center-lab (Lab), center-verify.
  Fixer and Debugger on one side, Lab on the other. Two seats each, no builds of their own (a preset and a small
  script), so they are easy to keep and to retune. If Lab and the Fixer merge, they become one large machine with its
  own generator that can carry heavy loads; the 17 failure families never fire at once.
- Outer ring, one tower per app in its corner: Chat omni-intake, Parallel omni-work, Gaming omni-check, NullCloud
  omni-verify. One build each, two sandboxes each, corners about equally far apart.
- Rails: every gap has one rail clockwise and one counter-clockwise, on both rings. Four gates join the inner ring to
  the outer one; they are the city's entrances and exits.
- Eight large modules in two-way rings, plus four gates. Each tower can grow into a stronger module; a further ring
  around the apps adds four more towers.
- One controller drives the rails: its only job is to move a piece of work from A to D by the fastest way while it
  sees everything else on the rails. It starts when needed and stops when idle; it keeps no state of its own (the
  state lives in Core's records), so a restart continues where it stopped. A stuck tower is replaced by another
  sandbox.
- Cores: 10 on the S26; 8 for the towers with small contexts and light loads, 2 for Core; when the rails are quiet
  at least 4 stay free. The core table (core-table-and-ram-budget) holds this.
- A live view shows every worker and every piece of work moving, and how fast.
- A MoE model released into RAM spreads over the rails until its first load or task (mmap: its experts are read in
  on first use).

## Consequences

- Easier: at most 4 hops between any two towers on a two-way ring of 8; the gates make shorter ways; the controller's
  shortest-path problem is tiny.
- Harder: towers are queues and folders, not processes (32 background processes for all apps together); towers that
  use the same model share one llama-server with several slots (--parallel) instead of loading it again.

## Revisit when

The owner confirms the names and the merge of Lab and Fixer, or the first two towers run.

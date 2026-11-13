# ICM policy

ICM is mandatory for every write, edit, add, improve, delete, skill card, agent output, and packaged zip. Jake Van Clief's Interpretable Context Methodology (2026) is the layout. The folder shape is the MDBOTS three trees in `THREE_TREES.md`.

## Layout

One skill folder:

- `CONTEXT.md` with the headings Inputs, Process, and Outputs
- `references/<ID>.md`, the one card
- `output/` for practice results and logged lessons

One tree, once:

- one routing file, `CONTEXT.md` at the tree root
- one `bibliography.md`

Trees:

- Code Master: `agents/1-code/` (L-01 to L-36)
- Graphics Master: `agents/2-graphics/` (G-01 to G-36)
- Understanding Master: `agents/3-understanding/` (U-01 to U-36)
- Revenue layer: `revenue/` (R-01 to R-16). This is the shared pipeline, not a fourth tree.

## Six fields together

Keep all six on the one card. Do not split them. Heading names follow the tree:

- Code: Why it exists; How it is made; What you can change; How it is learned; Proof of mastery; Sources
- Graphics: Why it matters; How it works; Ways to vary it; How it is learned; Signs of mastery; Sources
- Understanding: Why it exists; How it is made (both halves); What you can change; How it is learned; Bridge test; Sources
- Revenue: Why it matters; How it works; What you can change; How it is learned; Proof it works; Sources

## Facts

Do not invent a fact, a file, a path, or a source. Label the unknown. Sources are the numbered entries already in that tree's `bibliography.md`. Confirm a source before adding it. Unchecked output is a draft.

## Models

The models are the Qwen3 family, all files in `~/models`, with no roles: each model has a level 1-4 from its size (Parallel's `meshLevel`), and each job goes to the lightest model at or above the job's level (extract 1, recipe 2, check 3, plan 4); a weak answer moves up a level. Galaxy S26 (master): `qwen3-4b-q4_k_m.gguf` (level 3). Honor 70: `qwen3-0.6b-q8_0.gguf` (level 1), `qwen3-embedding-0.6b-q8_0.gguf` (embeddings), `qwen3-1.7b-q8_0.gguf` (level 2). The old Set A and Set B rosters are retired. Thermal policy stays at the phone's factory limits; the guard values (pause and resume) live in `config/cluster_config.json`.

## Jobs

Every model, on every job, obeys `agent.md`.

## Home folder

An agent may work in the Termux home folder and workspace, including outside `~/meridian-sandbox`. A new file is written immediately. Deleting or replacing an existing file outside the sandbox shows the change and waits for a fingerprint. install apk shows the file and waits for a fingerprint, then Shizuku installs it.

## Healer

If `CONTEXT.md` is missing, a skill sits in the wrong tree, `mesh.json` paths are broken, or a prompt is missing, the healer restores this layout and both mesh sets without asking. Agents may run it with `TOOL HEAL`.

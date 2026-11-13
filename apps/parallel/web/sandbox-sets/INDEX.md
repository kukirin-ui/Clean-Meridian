# Mesh sets

One sandbox. Two example model lists. `sets/active` names the one that is on. There are no roles: each model has a level 1-4 from its size (Parallel's `meshLevel`: up to 1B is 1, up to 2.5B is 2, up to 6B is 3, above is 4), and each job goes to the lightest model at or above the job's level (extract 1, recipe 2, check 3, plan 4).

- Set A (`sets/set-a/`): two Qwen 2.5 0.5B files (level 1, context 1024), Qwen 2.5 3B (level 3, context 2048), Qwen 2.5 7B on the GPU (level 4, context 2048). Models in ~/models.
- Set B (`sets/set-b/`): `qwen2.5-0.5b-instruct-q4_k_m.gguf` (level 1, context 2048), `microsoft_Phi-4-mini-instruct-Q4_K_M.gguf` (level 3, context 2048), `Qwen3-4B-Q4_K_M.gguf` (level 3, context 4096; it also takes the plan, as the strongest model in the set). Models in ~/models2.

Set B pipeline: extract, recipe, E-E-A-T check; a score under 7 sends the recipe one level up once; then the plan.

Each set has `mesh.json`, `task-template.txt` and `queue.txt`. Thermal policy stays pause-69-resume-49.

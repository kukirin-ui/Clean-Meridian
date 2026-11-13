# Instructions
Folder on the phone: ~/meridian-mesh-v2 (Meridian writes it when you switch to Set B or press Start mesh; it only adds missing files and never overwrites yours).

## Where to edit
- RULES.md: the one rule file. Every worker reads it before every prompt. Edit it to change how all workers behave.
- my-knowledge/: drop your own .md/.txt notes here. Workers add the notes that match the task to every prompt.
- mesh.json: the models you ticked in Parallel (file, level 1-4, context, threads), the level each job needs, how many models stay loaded (keep_loaded), the heat pause (off when pause_c is 0) and the minimum check score (eeat.min_score, default 7).
- start-mesh.sh: starts the worker; the worker loads each model when a job needs it.
- ROUTER.md: the jobs, their levels and prompts.

## Run
1. Put any .gguf files in ~/models (or anywhere) and tick them in Parallel > Mesh. Parallel writes mesh.json with a level for each.
2. In Meridian: Start mesh (the worker; it starts llama-server per model on port 8090 and up). Stop mesh stops everything.
   By hand: `termux-wake-lock; bash start-mesh.sh &`.
3. Add work: Meridian "Add links", or `python task.py new plan "Make recipes from https://a.com https://b.com"`.
4. Flow: extract (level 1) reads each link -> recipe (level 2) writes references/*.md -> check (level 3) scores 1-10 (below 7 goes back to recipe, max 2 retries) -> plan (level 4) writes output/<id>.md and adds one line to INDEX.md. With one model, that model does all four.
5. See results: Meridian "Show learned" (prints INDEX.md), or `cat INDEX.md`. Logs: logs/worker.out, logs/mesh.out, logs/<model file>.log.
6. Status: `python task.py list`. Optional: `pip install requests` (worker falls back to urllib without it).

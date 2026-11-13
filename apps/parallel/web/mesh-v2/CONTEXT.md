# CONTEXT
Meridian mesh v2. Goal: turn links into verified short recipes.
Flow: extract (links -> facts) -> recipe (references/*.md) -> check (E-E-A-T score) -> plan (output/). Each job goes to the lightest ticked model at or above its level.
Rules: English only. No Gemma. One task chunk at a time per role. Every fact keeps its source link.
Read ROUTER.md for roles. Read INDEX.md for what exists. Never load the whole references/ folder; load only files named in the task.

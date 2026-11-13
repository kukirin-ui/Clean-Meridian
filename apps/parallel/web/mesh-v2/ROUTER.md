# ROUTER
No fixed roles. Every job asks for a level; the lightest ticked model at or above that level answers.
A weak answer (almost empty) moves the job up one level. One model alone does every job.

| Job | Level | Prompt |
|---|---|---|
| extract | 1 | "Read the page text. Output JSON: {url, title, author, date, facts:[...]}. Copy facts, do not invent." |
| recipe | 2 | "Write a recipe .md under 300 words: Title, Problem, Solution, Commands, Source. Keep every link." |
| check | 3 | "Score 1-10 against the E-E-A-T checks in mesh.json. First line: SCORE: N. Below eeat.min_score goes back to recipe." |
| plan | 4 | "Read the task and the recipes. Write a short plan: what was learned and the next step, into output/." |

Levels come from each model's size and quantisation (the same rule as Meridian Chat): 1 = small and fast, 4 = the strongest.
Change a job's level in mesh.json "jobs". Change how many models stay loaded with "keep_loaded" (default 1).

# Retired tests

These tests check parts of Meridian Parallel that Phase C removed in commit 1887e4a ("Phase C: remove Parallel's hidden
mesh": the mesh had no way in from Parallel's home, only Chat's side menu opened it). The models now live in Chat
(historical 8080 main, 8081 helper, 8082 judge, shared through Core) and NullCloud (historical 8083; current standalone is 8087).

| Test | What it checked | Removed with |
|---|---|---|
| meshworker.py | Parallel's role-free mesh worker (mesh-v2/worker.py) | 1887e4a |
| parallelconfig.js | Parallel reading its mesh config.json through MeridianPhone.meshConfig | 1887e4a |

They are kept, not deleted. To bring a feature back: `git show 1887e4a~1:apps/parallel/web/index.html` (and mesh-v2/),
then move its test back to tests/. tests/run.sh does not run this folder.

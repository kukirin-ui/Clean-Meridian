# Cleaning up the old system: what stays, what moves into the repository, what may go

From the owner's trace on the S26, 2026-12-05 20:17 (scan.py --trace). Nothing here is deleted or connected by
Claude; the owner deletes by hand, and only after the "move into the repository" list is done (ADR-0016).
A folder the trace does not reach is a candidate, never proof: the trace does not follow the repository's own
tools (sign-all.sh, release.sh) and cannot see what is run by hand.

## Keep, whatever the trace says

- ~/meridian-keys: the signing key (tools/sign-all.sh uses it). Never delete.
- ~/.ssh, ~/.gnupg, ~/.android (adbkey): keys. Never delete.
- ~/build-tools: Android build tools, used for signing (apksigner, zipalign).
- ~/radv: the RADV driver for the Xclipse GPU. The apps expect ~/.meridian/drivers/radv-xclipse, which does not exist
  yet; until it does, ~/radv is the only copy.
- ~/llb: holds v86fp16-nokleidi, which looks like the owner's GPU build without KleidiAI (ADR-0017, 8081). Keep until
  the port builds live in ~/.meridian/builds.
- ~/llama.cpp-src/build-max: its llama-server (and ~/.meridian/bin/libllama.so) know the minicpm5_moe architecture;
  the owner's log minicpm-m.log shows MiniCPM5-15B-A2.5B loaded and listening with experts on the CPU (mmap). The
  Termux package's llama-server does not. Keep it until 8080's own build is made from a tree that has
  src/models/minicpm5-moe.cpp (~/llama.cpp has it).
- ~/models: every model in use. In use by the old scripts: Qwen3-Embedding-0.6B-Q8_0 (8085, running), Qwen3.5-4B Q4
  with four LoRA adapters chat, code-sh, fixer-shell, worker-shell (cmd.sh), Qwen3.5-0.8B (engine/helper.sh),
  LFM2.5-1.2B (engine/judge.sh).
- Data the apps use: ~/meridian-sandbox (2505 files, the proven cases), ~/meridian-library (lessons),
  ~/meridian-train (training traces), ~/meridian-repro.
- ~/.parallel/hook.sh, started from ~/.bashrc: Parallel's command history. ~/.termux/termux.properties: Meridian
  needs it (external apps allowed).
- ~/300-foundation: the repository.
- ~/pack: Meridian's model pack, ready to publish: Qwen3.5-4B-Q4_K_M cut into 11 parts of 256 MB (split.ok), and
  SHA256SUMS.txt for the whole set: the 4B model, its 14 LoRA adapters (android, cards, chat, code-c, code-jvm,
  code-py, code-rust-go, code-sh, code-web, fixer-shell, judge, llm, net, worker-shell; 33 MB each, in ~/models) and
  Qwen3-Embedding-0.6B-Q8_0 (in ~/models). This is what the app's model links point to (ADR-0016); keep it until it
  is uploaded and the checksums are checked against the upload.

## Moved into the repository (done 2026-12-05, records only)

The salvage copy of 2026-12-05 18:30 is in system/legacy/<node>/src/, under each file's path from the home folder:
the old engine (legacy-job-runner, legacy-model-start-8080, legacy-live-loop, legacy-llama-builds), the 16 proven
checks and the sandbox runner (legacy-sandbox), the installed search stack (legacy-search-stack), the RADV driver's
description files (legacy-radv-driver), QA and benchmark scripts (legacy-qa-and-eval-tools), the shell setup
(legacy-shell-setup) and two notes (legacy-other-folders). Nothing runs them.

Not copied on purpose: the shell history, logs, pid and error files, binaries (llama-server, llama-bench,
vulkan.radeon.so; they are built or downloaded), ~/.gitconfig, MiniCPM API results, and Claude's own earlier helper
scripts (replaced by system/).

The installed search stack is older than knowledge/pack in all three files that differ: search-up.sh has no pod
ensure.sh yet; bin/embedding-server.sh still prefers ~/.meridian/bin/llama-server, the copy that crashed in embedding
mode on the S26; bin/build_vectors.py still reads the pack from shared/web instead of Core's knowledge-pack.json.
Core installs the newer ones again; nothing to keep from the phone's versions.

Still to bring: NullCloud's server scripts live in the Nullcloud repository (github.com/kukirin-ui/Nullcloud):
termux/start.sh, termux/stop.sh, setup.sh. They expect ~/nullcloud-models/model.gguf, which is missing, so
NullCloud's server cannot start today.

## Broken today (named, not present)

- ~/.meridian/engine/reader.sh: called by cmd.sh and live/run.sh.
- ~/.meridian/env, use_build, vk_icd: read by cmd.sh, engine/fixer.sh, engine/helper.sh and by Chat.
- ~/.meridian/ports/8082: read by engine/judge.sh.

## May go, after a last look

- ~/cm: an older clone of Clean-Meridian (2026-11-24). Check `git -C ~/cm status` for unsaved work first.
- ~/Meridian-2.6.55-beta, ~/rel: old APKs; CI builds them again.
- ~/archive, ~/bench, ~/scripts, ~/logs, ~/watch-logs: old benchmark scripts and results.
- ~/qa_kit_v1, ~/qa_kit_v2: older copies of qa_kit_v3. ~/code_map_out: qa_kit's output.
- ~/meridian-autofeed-backup, ~/meridian-autofeed-fix: AutoFeed repair candidates; first check the fix reached
  Parallel (system/unknown/QUESTIONS.md).
- Empty or near empty: ~/.meridian-env, ~/nullcloud-models, ~/node_modules, ~/bin.

## Not Meridian: the owner decides

- ~/hyperframes: the owner's fork (branch feat/timeline-track-density). Check for unpushed commits.
- ~/go: Go source code.
- ~/minicpm-eval: MiniCPM evaluation results (OpenBMB work).
- ~/projects: an Android Java project.
- ~/meridian-site: the website repository (github.com/kukirin-ui/meridian-site).

## Before Termux itself is removed (the owner asked, 2026-12-05)

Removing Termux deletes its whole home folder; the apps' own data stays (it lives in each app), and so does shared
storage. Not in the repository and lost with Termux unless copied out first:
- data the apps use: ~/meridian-sandbox, ~/meridian-library, ~/meridian-train, ~/meridian-repro;
- the RADV driver (~/radv, with vulkan.radeon.so) and the exact build flags of the owner's builds
  (CMakeCache.txt in ~/llb, ~/llama.cpp-src and ~/llama.cpp build folders);
- ~/minicpm-eval (OpenBMB work), ~/projects;
- keys: ~/meridian-keys (signing), ~/.ssh (with the GitHub signing key), ~/.gnupg, ~/.minicpm_key, ~/.android
  (adbkey), ~/.config/gh (the gh sign-in). Keys go out encrypted, never as plain files on shared storage, where other
  apps can read them;
- unpushed work in any git repository (~/300-foundation, ~/hyperframes, ~/meridian-site, ~/nullcloud, ~/cm);
- the models (~/models, ~/pack).
After a new install: allow-external-apps in ~/.termux/termux.properties, Termux:API and Termux:Boot, then Core's
setup installs Meridian's scripts again from the repository.

## Reinstalling Termux: what comes back by itself and what does not (checked in the code, 2026-12-06)

By itself, from Core's Setup (MeridianSetup.kt runs tools/termux/meridian-setup.sh): the packages llama-cpp, python,
nodejs, clang, make, curl, termux-api, util-linux; the search scripts and the knowledge cards; the 0.6B embedding
model and the search index; once asked, Qwen3.5-4B and its 14 LoRA adapters, downloaded from the public release
github.com/kukirin-ui/meridian-releases (tag 14Qwen3.5_4B) and checked against tools/termux/models.json. Parallel
adds Java, Rust and Go when a program needs them. ~/.meridian is made again by the apps.

By hand, because only Termux and Android can allow it:
1. Termux, Termux:API and Termux:Boot from the same source as each other (F-Droid or GitHub), or they refuse each
   other.
2. In Termux, Core's one line: allow-external-apps=true in ~/.termux/termux.properties, then termux-reload-settings.
3. In Android's settings, "Run commands in Termux environment" for Core, Chat, Parallel and NullCloud (they ask for
   com.termux.permission.RUN_COMMAND; Gaming does not).
4. termux-setup-storage (the apps use ~/storage/downloads and ~/storage/shared).
5. Termux's battery use set to unrestricted, so Android does not stop the models.

Not downloadable, kept outside Termux or lost:
- the signing key (~/meridian-keys/*.p12): without it the installed apps cannot be updated, only removed with their
  data and installed again under a new key;
- the MiniCPM API key file (~/.minicpm_key). MiniCPM5-15B-A2.5B itself is public (OpenBMB, Hugging Face, with GGUF) and can be downloaded again;
- the GitHub sign-in (gh auth login again) and the SSH key that signs commits (or a new one added to GitHub).
Built again from the repository's recipe: 8080's MoE build (moe-world-8080 node).
Not made again by anything: Parallel's old shell history hook (~/.parallel/hook.sh from ~/.bashrc) and qa_kit_v3;
no app reads them today.

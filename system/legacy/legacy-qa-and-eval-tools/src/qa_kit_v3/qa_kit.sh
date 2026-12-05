#!/usr/bin/env bash
# qa_kit.sh - one entry point for the whole QA kit (static map, AI audit, break/improve loop, APK check, UI walk, regression).
# Author: Alen Pozun (@termuxSolutions). Run from anywhere; the kit folder is wherever this file lives.
#
# FIRST TIME:   bash qa_kit.sh setup        (installs tools, adds the "qa" command)
# THEN:         qa help
#
# Typical order for an app (or several apps in one repo):
#   1. qa map ~/Clean-Meridian                 static map: links, bridges, duplicates, dead code, secrets   (no API)
#   2. qa audit ~/Clean-Meridian               AI: triage + network + attack + patches -> audit_report.md   (API)
#   3. qa loop ~/Clean-Meridian 10             AI: break -> fix -> verify -> improve on the 10 riskiest files, branch audit/loop
#   4. push the branch, CI builds the APKs, install them
#   5. qa apk ~/storage/downloads/*.apk        check the APKs as users get them (signer, flags, secrets, exported)
#   6. qa ui com.meridian.chat                 tap every button on the phone, find dead buttons and crashes
#   7. qa regress baseline  (old APKs)  ->  install new  ->  qa regress compare
set -u
KIT="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
PY="${PYTHON:-python}"
latest_map() { local n; n="$(basename "${1%/}")"; n="${n%.zip}"; ls -td "$HOME"/code_map_out/"$n"-*/ 2>/dev/null | head -1; }
need_src() { [ -n "${1:-}" ] && [ -e "$1" ] || { echo "give the source folder, e.g. qa $CMD ~/Clean-Meridian"; exit 1; }; }
CMD="${1:-help}"; shift || true
case "$CMD" in
  setup)
    pkg install -y python git android-tools || exit 1
    pkg install -y nodejs aapt apksigner 2>/dev/null || echo "(optional tools nodejs / aapt / apksigner not all available; the kit still works)"
    sed -i '/alias qa=/d' "$HOME/.bashrc" 2>/dev/null; echo "alias qa='bash $KIT/qa_kit.sh'" >> "$HOME/.bashrc"
    echo "done. Open a new Termux session (or: source ~/.bashrc), then: qa help" ;;
  map)     need_src "${1:-}"; "$PY" "$KIT/code_map_v1.py" "$@" ;;
  audit)   need_src "${1:-}"; M="$(latest_map "$1")"; [ -n "$M" ] || "$PY" "$KIT/code_map_v1.py" "$1"; M="$(latest_map "$1")"
           "$PY" "$KIT/meridian_audit_v1.py" all --map "${M}map.json" --src "$1" "${@:2}" ;;
  report)  need_src "${1:-}"; M="$(latest_map "$1")"; "$PY" "$KIT/meridian_audit_v1.py" report --map "${M}map.json" --src "$1" ;;
  patch)   need_src "${1:-}"; M="$(latest_map "$1")"; "$PY" "$KIT/meridian_audit_v1.py" patch --map "${M}map.json" --src "$1" "${@:2}" ;;
  improve) need_src "${1:-}"; M="$(latest_map "$1")"; "$PY" "$KIT/meridian_audit_v1.py" improve --map "${M}map.json" --src "$1" "${@:2}" ;;
  apply)   need_src "${1:-}"; M="$(latest_map "$1")"; "$PY" "$KIT/meridian_audit_v1.py" apply --map "${M}map.json" --src "$1" --ids "${@:2}" ;;
  loop)    need_src "${1:-}"; M="$(latest_map "$1")"; [ -n "$M" ] || "$PY" "$KIT/code_map_v1.py" "$1"; M="$(latest_map "$1")"
           TOP="${2:-10}"; "$PY" "$KIT/break_improve_v1.py" --src "$1" --map "${M}map.json" --top "$TOP" "${@:3}" ;;
  apk)     "$PY" "$KIT/apk_check_v1.py" "$@" ;;
  ui)      [ -n "${1:-}" ] || { echo "qa ui <package>   e.g. qa ui com.meridian.chat"; exit 1; }; "$PY" "$KIT/ui_walk_v1.py" --package "$@" ;;
  regress) "$PY" "$KIT/regress_v1.py" "$@" ;;
  ci)      mkdir -p "${1:?give the repo folder}/.github/workflows" "$1/tools/qa"
           cp "$KIT/qa-ci.yml" "$1/.github/workflows/qa-ci.yml"; cp "$KIT/code_map_v1.py" "$1/tools/qa/"
           echo "added .github/workflows/qa-ci.yml and tools/qa/code_map_v1.py to $1 (commit and push to activate)" ;;
  devices) adb devices -l; echo "wireless debugging on this phone: adb pair 127.0.0.1:<pair-port>  then  adb connect 127.0.0.1:<port>" ;;
  help|*)
    sed -n '2,20p' "$KIT/qa_kit.sh" | sed 's/^# \{0,1\}//'
    echo; echo "All commands: setup | map <src> | audit <src> | report <src> | patch <src> [--min-severity high] | improve <src> [--top N | --file F] | apply <src> P001 P002 | loop <src> [N]"
    echo "              apk <apk files or folder> | ui <package> [--max-taps N] [--ai] | regress baseline|compare|run | ci <repo> | devices"
    echo "Output folders: ~/code_map_out/ (map + audit) and ~/qa_out/ (loop, apk, ui, regress)" ;;
esac

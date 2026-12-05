# Parallel link. Logs every command typed in this Termux shell to ~/.parallel/history.tsv
# so the Parallel app can show it. Columns: time, exit code, command, source.
[ -n "${__PARALLEL_LINK:-}" ] && return 0 2>/dev/null
__PARALLEL_LINK=1
read -r __parallel_n _ <<<"$(builtin history 1 2>/dev/null)"
__parallel_n=${__parallel_n:-0}
__parallel_log() {
  local rc=$? n cmd f="$HOME/.parallel/history.tsv"
  read -r n cmd <<<"$(builtin history 1 2>/dev/null)"
  [ -z "$n" ] && return $rc
  [ "$n" = "$__parallel_n" ] && return $rc
  __parallel_n=$n
  cmd=${cmd//$'\t'/ }
  mkdir -p "$HOME/.parallel"
  printf '%s\t%s\t%s\tTermux\n' "$(date +%s)" "$rc" "$cmd" >> "$f"
  if [ $((n % 50)) -eq 0 ] && [ "$(wc -l < "$f")" -gt 400 ]; then tail -n 300 "$f" > "$f.tmp" && mv "$f.tmp" "$f"; fi
  return $rc
}
case ";${PROMPT_COMMAND:-};" in
  *";__parallel_log;"*) ;;
  *) PROMPT_COMMAND="__parallel_log${PROMPT_COMMAND:+;$PROMPT_COMMAND}" ;;
esac
alias phist='tail -n 30 "$HOME/.parallel/history.tsv"'

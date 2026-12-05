#!/data/data/com.termux/files/usr/bin/bash
# MiniCPM API test v3: large token budgets. Results in ~/bench/api-<name>.txt
K=$(cat ~/.minicpm_key); U=https://api.modelbest.cn/v1/chat/completions
MODEL=${MODEL:-MiniCPM5-15B-A2.5B}; mkdir -p ~/bench
t(){
  X=$4; [ -z "$X" ] && X='{}'
  body=$(jq -n --arg m "$MODEL" --arg p "$3" --argjson n $2 --argjson x "$X" '{model:$m,messages:[{role:"user",content:$p}],max_tokens:$n,stream:false} + $x')
  s=$(date +%s.%N); r=$(curl -s $U -H "Authorization: Bearer $K" -H "Content-Type: application/json" -d "$body"); e=$(date +%s.%N)
  echo "$r" > ~/bench/api-$1.json
  echo "$r" | jq -r --arg n "$1" --arg s "$s" --arg e "$e" '
    if .usage then (($e|tonumber)-($s|tonumber)) as $dt | (.usage.reasoning_tokens // 0) as $rt |
      "\($n): \($dt*100|round/100)s, finish=\(.choices[0].finish_reason), in \(.usage.prompt_tokens), out \(.usage.completion_tokens) (thinking \($rt), answer \(.usage.completion_tokens-$rt)), \((.usage.completion_tokens/$dt)*10|round/10) tok/s\n  > \((.choices[0].message.content // "")|.[0:200]|gsub("\n";" "))"
    else "\($n): ERROR \(tostring|.[0:300])" end' | tee ~/bench/api-$1.txt
  sleep 2
}
NT='{"chat_template_kwargs":{"enable_thinking":false}}'
FIB="Write a Python function that returns the n-th Fibonacci number iteratively, with a docstring."
MATH="Find all pairs of non-negative integers (x, y) with x^2 + y^2 = 2025. List them."
APP="Write a complete Python command-line todo app: add, list, done, delete commands with argparse, storage in a JSON file, input validation, and a short usage example."
t code-think-8k 8192 "$FIB"
t code-think-16k 16384 "$FIB"
t math-think-8k 8192 "$MATH"
t math-nothink-8k 8192 "$MATH" "$NT"
t app-think-16k 16384 "$APP"
t app-nothink-8k 8192 "$APP" "$NT"

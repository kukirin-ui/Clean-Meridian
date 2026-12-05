#!/data/data/com.termux/files/usr/bin/bash
# MiniCPM API test v2: finish reason, reasoning vs answer tokens, latency, tok/s (incl. network).
# Results in ~/bench/api-<name>.txt
K=$(cat ~/.minicpm_key); U=https://api.modelbest.cn/v1/chat/completions
MODEL=${MODEL:-MiniCPM5-15B-A2.5B}; mkdir -p ~/bench
t(){
  X=$4; [ -z "$X" ] && X='{}'
  body=$(jq -n --arg m "$MODEL" --arg p "$3" --argjson n $2 --argjson x "$X" '{model:$m,messages:[{role:"user",content:$p}],max_tokens:$n,stream:false} + $x')
  s=$(date +%s.%N); r=$(curl -s $U -H "Authorization: Bearer $K" -H "Content-Type: application/json" -d "$body"); e=$(date +%s.%N)
  echo "$r" | jq -r --arg n "$1" --arg s "$s" --arg e "$e" '
    if .usage then (($e|tonumber)-($s|tonumber)) as $dt | (.usage.reasoning_tokens // 0) as $rt |
      "\($n): \($dt*100|round/100)s, finish=\(.choices[0].finish_reason), in \(.usage.prompt_tokens), out \(.usage.completion_tokens) (thinking \($rt), answer \(.usage.completion_tokens-$rt)), \((.usage.completion_tokens/$dt)*10|round/10) tok/s\n  > \((.choices[0].message.content // "")|.[0:200]|gsub("\n";" "))"
    else "\($n): ERROR \(tostring|.[0:300])" end' | tee ~/bench/api-$1.txt
  sleep 2
}
NT='{"chat_template_kwargs":{"enable_thinking":false}}'
t hello 1024 "Hello, who are you? One sentence."
t code 1024 "Write a Python function that returns the n-th Fibonacci number iteratively, with a docstring."
t reason 1024 "A train leaves at 14:10 and arrives at 17:45. How long is the trip in minutes? Explain briefly."
t long-in 1024 "$(yes 'Edge AI on phones is limited by memory bandwidth. ' | head -n 200 | tr -d '\n') Summarize the text above in one sentence."
t hello-nothink 1024 "Hello, who are you? One sentence." "$NT"
t code-nothink 1024 "Write a Python function that returns the n-th Fibonacci number iteratively, with a docstring." "$NT"

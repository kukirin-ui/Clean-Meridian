#!/data/data/com.termux/files/usr/bin/bash
# Usage: bash t31342.sh   (run inside ~/llama.cpp)
M="/storage/emulated/0/Moj_prijatelj_&_ja/MeridianModels/Models/Qwen_Qwen3-0.6B-Q8_0.gguf"
for T in Qwen3.5-4B.jinja mistralai-Ministral-3-14B-Reasoning-2512.jinja deepseek-ai-DeepSeek-V4.jinja; do
  ./build/bin/llama-server -m "$M" --chat-template-file "models/templates/$T" --port 9931 -c 2048 >/dev/null 2>&1 &
  PID=$!
  until curl -s http://127.0.0.1:9931/health | grep -q ok; do sleep 2; done
  CODE=$(curl -s -o /tmp/r.json -w "%{http_code}" http://127.0.0.1:9931/v1/chat/completions \
    -H 'Content-Type: application/json' \
    -d '{"messages":[{"role":"user","content":"Reply with JSON {\"ok\": true}"}],"tools":[{"type":"function","function":{"name":"get_time","description":"Get the time","parameters":{"type":"object","properties":{}}}}],"tool_choice":"auto","response_format":{"type":"json_object"},"chat_template_kwargs":{"enable_thinking":false},"max_tokens":64}')
  echo "$T -> HTTP $CODE"; head -c 300 /tmp/r.json; echo; echo
  kill $PID; wait $PID 2>/dev/null
done

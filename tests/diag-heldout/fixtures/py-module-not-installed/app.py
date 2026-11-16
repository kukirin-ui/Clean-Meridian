from llama_cpp import Llama

llm = Llama(model_path="models/qwen2.5-0.5b-q4_k_m.gguf")
print(llm("Hello", max_tokens=8))

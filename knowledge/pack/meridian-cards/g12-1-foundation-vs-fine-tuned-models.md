# Foundation vs. fine-tuned models
- **Question:** What is a foundation model, and how does it differ from a fine-tuned model?
- **Also asked as:** foundation model vs fine-tuned model; what is a foundation model; pre-trained vs fine-tuned model
- **Answer:** A foundation model is a large model pretrained on broad data (often at scale) that can be adapted to many tasks; a fine-tuned model is that base model further trained on a narrower, task-specific dataset. The key difference is the pretraining stage and the data: foundation models are pretrained, then adapted (fine-tuned, prompt-tuned, or retrieved), while fine-tuned models start from a pretrained checkpoint and continue training on target data.
- **Problem:** Users want to know which model to use and why 'foundation' vs 'fine-tuned' matters for their app or phone model.
- **Steps:**
  1. Identify the base: a foundation model is pretrained on general data; fine-tuning continues training on specific data.
  2. Check the adaptation method: prompting and RAG adapt a foundation model without changing its weights; instruction tuning, fine-tuning and adapters (LoRA) update weights on narrower data.
  3. Compare data scope: broad, diverse pretraining data vs. targeted, often small task data.
  4. Compare cost and risk: fine-tuning needs labeled task data and can drift from general ability; a foundation model needs less task data but may need prompting or retrieval.
  5. Verify the model card: it states whether the model is a foundation model and lists its fine-tuning or adapter files.
- **Verify:** Read the model card or config for 'pretrained'/'foundation' and 'fine-tuned' tags; confirm the adapter files (LoRA/QLoRA, SFT) exist for task-specific training.
- **Why it works:** The distinction is defined by the pretraining stage and the adaptation data, so the model card and training config reveal which category applies.
- **How we know:** Written by a model from its own knowledge. Read by Claude on 2026-11-22 (answer, steps, verify and sources); the errors found were corrected and invented sources removed. Not tested, and the remaining sources were not opened.
- **Sources:** Bommasani et al., 'On the Opportunities and Risks of Foundation Models', Stanford CRFM, 2021
- **Kind:** reference
- **Branch:** 12.1 Emerging and frontier fields
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11

# Aurora and Chat's model: agreed with Alen, 2026-11-29

Done: Aurora sends the model the screen, the name, and the tree's own cards (MeridianKnowledge.forModel, 4B size, with status).

Next, in this order (fixer files untouched; knowledge only in Core):
1. Model -> Aurora: in Chat, the model may ask her read-only questions (screen, setup, Health, jobs, temperature,
   tree branches). Anything that changes something still needs the owner's tap. At most 2 exchanges per question.
   Only while the model already runs; she never starts it (RAM).
2. In Chat under the answer: one grey line "Aurora checked: ..."; tap shows exactly what she gave the model.
3. Saving into Core, three trust levels, nothing ever deleted (only ranked down):
   - tested: has a command/code, passed the sandbox (Core work service), accepted by Core (ICM), Trust Ledger entry
   - from Alen: what the owner says from his experience (build on the Deck's cardFromText / correctFromText)
   - unchecked: the model's advice; seen by the model with a warning; moves up on evidence, down when unused/contradicted
   No owner OK needed: Core decides (owner's choice).
4. Measurement: how often an answer was right (fix worked, card corrected), per card and overall, visible in Core.
Then: no new features for a while; phone testing and fixes.
Version stays 3.0.10; versionCode bump still waits for the owner's OK.

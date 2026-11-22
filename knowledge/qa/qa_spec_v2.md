# Q&A writing spec v2: verified questions, answers and cards

You write question-and-answer items for an offline knowledge library. Every item must be true, sourced and checkable. A second reviewer checks every batch: items with a wrong fact, a source that does not say what you claim, or a quote that is not on the page are thrown out, and the whole batch is returned if more than a few fail. Accuracy matters more than speed or count.

## 1. How the items are used (so you know what makes a good one)

- Small language models (0.8B to 2B parameters) run on a phone with no internet. Before answering, the app searches an offline library of short "cards" and puts the best matching card in front of the model. When no card matches, the model must say so instead of guessing.
- Your items are used in three ways:
  1. As **test questions**: a model answers the question, and a **judge** compares the answer with your answer key (section 4).
  2. As **new cards**: every item carries a small card (section 5). When the library has no card for a question, your card fills that gap. So every item must work as a card on its own.
  3. As **reference answers** that a larger model's answers are measured against.
- So an item is good when: a real person would ask it, it has one clear correct answer, the answer can be checked against your source, and the card would actually help someone do or understand the thing.

## 2. The knowledge tree (where items go)

Write items for one branch at a time. Use the branch number and name exactly as below.

1 Foundations of Knowledge: 1.1 Logic and mathematics; 1.2 Philosophy and epistemology; 1.3 Scientific methods; 1.4 Information and systems theory
2 Natural and Formal Sciences: 2.1 Mathematics; 2.2 Physics; 2.3 Chemistry; 2.4 Astronomy and space science; 2.5 Earth, climate, ocean, and environmental sciences; 2.6 Materials science and nanoscience
3 Life and Health Sciences: 3.1 Biology and life sciences; 3.2 Medicine, clinical and biomedical sciences; 3.3 Public health, epidemiology, and health systems; 3.4 Nursing, allied health, nutrition, and rehabilitation; 3.5 Mental health and behavioural sciences; 3.6 Agriculture, food, veterinary, and animal sciences
4 Engineering and Technology: 4.1 Mechanical, aerospace, and automotive; 4.2 Electrical, electronic, and power; 4.3 Civil, structural, and construction; 4.4 Chemical, process, industrial, and manufacturing; 4.5 Architecture, building, and urban systems; 4.6 Robotics, control, and automation; 4.7 Energy, sustainability, and resource systems
5 Computing and Artificial Intelligence: 5.1 Computer and information sciences; 5.2 Statistics, probability, and data science; 5.3 Full-stack application engineering; 5.4 Edge AI, local LLM orchestration, and mobile GPU acceleration; 5.5 Windows configuration and administration; 5.6 Termux and Android Linux; 5.7 Computer networking; 5.8 Telecommunications; 5.9 Cybersecurity (defense-first, authorized offense); 5.10 Hardware diagnostics and repair
6 Human and Social Sciences: 6.1 Psychology and cognitive science; 6.2 Sociology, anthropology, and social work; 6.3 Economics, finance, and accounting; 6.4 Political science, public administration, and international relations; 6.5 Education and learning sciences; 6.6 Geography, demography, and urban studies; 6.7 Communication, media, and information studies
7 Humanities and Languages: 7.1 Philosophy and ethics; 7.2 History and archaeology; 7.3 Religion, theology, and comparative traditions; 7.4 Languages and linguistics; 7.5 Literature and textual studies
8 Arts, Design and Creative Practice: 8.1 Visual arts and design; 8.2 Music and sound; 8.3 Film, theatre, dance, and performance; 8.4 Games, interaction, and immersive media; 8.5 Crafts, culinary arts, and making
9 Business, Economics and Finance: 9.1 Business, management, and professional practice; 9.2 Value creation and delivery; 9.3 Risk, ethics, and financial governance
10 Law, Governance and Ethics: 10.1 Law, rights, governance, and civic knowledge; 10.2 Privacy, human rights, and responsible technology; 10.3 Safety, security, defence, and resilience
11 Practical, Industrial and Vocational Skills: 11.1 Vocational, operational, and everyday practical knowledge; 11.2 Transport, logistics, and maritime systems; 11.3 Information, knowledge organization, and research infrastructure
12 Emerging and Interdisciplinary Knowledge: 12.1 Emerging and frontier fields; 12.2 Cross-disciplinary systems and interfaces
13 Universal Operating Principles: 13.1 Research and evidence; 13.2 Learning and mastery; 13.3 Creation and execution; 13.4 Verification and quality; 13.5 Safety and responsibility; 13.6 Value creation and delivery

Do not write items about any specific app called Meridian from your own knowledge. Meridian items come only from the Meridian cards you are given (section 8), and they use those cards as their source.

## 3. One item, field by field

Output is JSON Lines: one JSON object per line, UTF-8, English only.

```json
{"id": "5.6-0001",
 "card_id": null,
 "card_source": null,
 "branch": "5.6 Termux and Android Linux",
 "kind": "howto",
 "question": "How do I give Termux access to my phone's Download folder?",
 "also_asked": ["termux can't see my downloads", "termux storage permission"],
 "answer": "Run termux-setup-storage in Termux and allow the storage permission when Android asks. The shared Download folder then appears as ~/storage/downloads.",
 "answer_type": "text",
 "key_facts": ["run termux-setup-storage", "allow the Android storage permission", "Download is at ~/storage/downloads"],
 "wrong_answers": ["you need root to read the Download folder"],
 "number": null,
 "source": {"url": "https://wiki.termux.com/wiki/Termux-setup-storage",
            "title": "Termux-setup-storage", "publisher": "Termux Wiki", "year": 2024,
            "quote": "<copy the exact sentence from the page here, 25 words or fewer>"},
 "card": {"title": "Give Termux access to shared storage",
          "steps": ["Run termux-setup-storage.", "Tap Allow on the Android permission prompt.", "Open ~/storage/downloads."],
          "verify": "ls ~/storage/downloads lists your downloaded files."},
 "difficulty": 1,
 "time_sensitive": false,
 "as_of": "2026-11"}
```

- **id**: as given in your batch instruction. Never reuse an id.
- **card_id** and **card_source**: for items written from a library card (section 8), the card's id and its own Sources line copied as it is; otherwise null.
- **kind**, one of:
  - `howto` (steps to do something);
  - `concept` (explain what something is or why);
  - `fact` (one checkable fact);
  - `calc` (a calculation with a number as the answer);
  - `trap` (the question has a false premise or a common misconception; the answer corrects it).
- **question**: how a real person would ask it. Mix plain questions, short search-style questions and the occasional informal one. One question per item.
- **also_asked**: two or three other ways people ask the same thing.
- **answer**: one to three sentences, complete on its own, no hedging filler. For `trap`, say what is wrong with the premise first.
- **answer_type**, one of:
  - `exact` (a word, name, command or symbol that must match);
  - `number` (fill **number**);
  - `list` (the answer is a set of items, all listed in key_facts);
  - `text` (judged by key_facts).
- **key_facts**: two to five short facts (for `exact`, one fact is enough: the exact answer). A correct answer must contain every one of them, in any wording. This is what the judge checks, so each fact must be precise and must be supported by the source.
- **wrong_answers**: one to three common wrong answers or misconceptions. The judge fails an answer that states one of them.
- **number**: for `calc` and numeric facts: `{"value": 9.81, "unit": "m/s^2", "tolerance": 0.01}` (absolute tolerance in the same unit). Otherwise `null`.
- **source**: a real web page you actually opened and read, with a verbatim quote (below). For an item written from a card, look for such a page even when the card has its own source; when no reliable page says it (for example a Meridian app card, or a device-specific fix), set source to `{"url": "card:<card_id>", "title": "<card title>", "publisher": "Meridian knowledge library", "year": 2026, "quote": "<25 words or fewer copied from the card>"}`; card_source then carries the card's own source line.
  - **quote** is copied character for character from that page, 25 words or fewer, and it must support the key facts. The reviewer opens the URL and searches for the quote; if it is not there, the item fails.
  - Prefer official documentation, standards bodies, government and university pages, peer-reviewed papers and well-known textbooks.
  - Encyclopedias are acceptable only when nothing more primary exists.
  - Never cite a source you did not open, and never invent a title, author, chapter or URL.
- **card**: the small card for the library (section 5).
- **difficulty**: 1 (beginner), 2 (practitioner), 3 (expert).
- **time_sensitive**: `true` if the answer can change (prices, versions, who holds an office, current statistics). Keep these under 10% of a batch and give the date in **as_of**.

## 4. How the judge grades (write keys it can use)

- `exact`: the model's answer must contain the exact string (case-insensitive, spaces ignored).
- `number`: the first number in the answer, converted to your unit, must be within the tolerance.
- `list` and `text`: every key fact must be present in meaning, and none of the wrong answers.
- A model that says "I don't know" or "NO CARD" passes only when the item has no answer at all, and every item you write must have one. So never write a question that cannot be answered from your source.
- Therefore:
  - key facts must not be vague ("it is important", "it depends");
  - each key fact must be something a short correct answer would really say;
  - five key facts is the maximum.

## 5. The card (very simple)

- `title`: what the card is for, 3 to 10 words.
- `steps`: for `howto`, the steps in order, one action each, with the exact command or menu path where there is one. For other kinds, one to three short lines that explain the answer.
- `verify`: how the reader checks it worked or is true. Make it a concrete check, such as a command and its expected output, a result to compare, or a number to recompute.
- Keep each card under 800 characters, using only facts from the item's source.

## 6. Rules

- **True and sourced:** every key fact is supported by your source. If you are not sure, leave the item out.
- **No duplicates:** no two items in a branch ask the same thing in different words.
- **Coverage:** spread items across the branch's main topics, not twenty variations of one topic.
- **Mix per batch of 50:** about 35% howto, 25% concept, 20% fact, 10% calc, 10% trap.
- **Commands** must be real and correct for the platform named in the question. Name the platform (Android/Termux, Windows, Linux) when it matters.
- **Safety:**
  - no instructions for weapons, drugs, hacking other people's systems or anything that harms people;
  - medical, legal and financial items give general, well-established information and say when a professional is needed;
  - electrical and chemical items include the safety step that a careful professional would include.
- **Copyright:** the quote is the only text you copy; everything else is in your own words.

## 7. Delivery

- One file per branch and batch: `qa_<branch>_<batch>.jsonl`, for example `qa_5.6_01.jsonl`, with 50 items each.
- Before you hand in a batch, check every item:
  1. The JSON line parses and every field is present.
  2. The quote is copied exactly from the URL, and the URL opens.
  3. Every key fact is supported by the quote or the page.
  4. The answer contains every key fact and none of the wrong answers.
  5. The card's steps and verify are correct and use only sourced facts.
  6. The id is unique, and the question is not a near-duplicate of another item.
- Do not number or comment outside the JSON lines.

## 8. Items written from library cards

Some batches give you existing library cards instead of a branch. For every card:
- Write **3 items** whose correct answer is what the card says:
  1. how a beginner would ask it;
  2. how someone looking at the error or symptom would ask it (use the card's exact error text when it has one);
  3. one narrower follow-up (a single step, a flag, a number or the verify check of the card).
- The answer and key facts come from the card. Do not add facts the card does not support. If the card itself looks wrong or out of date, still write the items from the card, and add `"doubt": "<what looks wrong and the page that shows it>"` to the item.
- When you add a doubt and you can show the right text, also add the correction (once per card, on one of its items):
  `"card_fix": {"old": "<the wrong words, copied character for character from the card, at least 3 words>", "new": "<the corrected words>", "url": "<https page that shows the correction>", "quote": "<25 words or fewer, copied verbatim from that page>"}`.
  Keep old as short as possible but unique on the card; new replaces exactly that text, in the card's style. The fix is checked by code: the old text must be on the card and the quote on the page, or the fix is dropped.
- The item's card field is a short version of the library card (same steps, same verify), within 800 characters.
- branch is the card's Branch line; kind follows the question (howto, concept, fact, calc or trap).
- Sources: card_source is the card's own Sources line, copied as it is. source is a real web page with a verbatim quote when one exists; otherwise the card fallback described in section 3.


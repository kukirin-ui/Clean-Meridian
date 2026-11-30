You are checking question-and-answer items for an offline knowledge library. Each item is one JSON line with a question, an answer, key_facts, wrong_answers, a source (url, title, quote) and a small card (title, steps, verify).

For EVERY item, research it properly before you judge it:
1. Open source.url. Confirm the page exists and that source.quote appears on it word for word.
2. Check every key fact, command, flag, path, port, number and formula against that page and at least one other official source (project documentation, AOSP, Android Developers, man pages, standards, textbooks).
3. Check that the answer contains every key fact and none of the wrong_answers, and that a "trap" item corrects the false premise first.
4. Check that the card's steps work in the order given on the platform the question names (Android/Termux, Windows, Linux) and that "verify" is a real check that proves it worked.

Then give ONE JSON line per item, in the same order, inside a single ```json code block, and nothing else:
{"id": "<id>", "verdict": "ok" | "fix" | "reject", "problems": ["<what is wrong, with the source that shows it>"], "evidence": ["<url you opened>"], "fixed": <the whole corrected item, same fields, only when verdict is "fix", else null>}

- "ok": everything is true and the quote is on the page.
- "fix": the item is useful but something is wrong; "fixed" is the full corrected item (a new quote copied word for word from a page you opened, 25 words or fewer).
- "reject": the question is not answerable from reliable sources, is a duplicate, or cannot be fixed.
Never invent a URL or a quote. If you could not open a page, say so in "problems" and do not mark the item "ok".

The items:

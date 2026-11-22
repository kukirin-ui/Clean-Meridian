# L2. Reposting an X thread on LinkedIn
- **Problem:** a long X thread or note tweet goes over LinkedIn's post limit.
- **Symptoms:** the composer won't post, or the text gets cut off; LinkedIn posts are capped at 3,000 characters.
- **Steps:**
  1. Fetch the posts with `get_posts_by_ids` / `get_users_posts`, using `tweet.fields=note_tweet` to get the full text and `expansions=attachments.media_keys` to get the images.
  2. Join the parts as 1/N to N/N, cut the filler, and keep every number and link.
  3. Check the length with `wc -m post.txt` and keep it under 3,000 characters.
- **Verify:** `wc -m` is under 3000, and all the benchmark figures are still in the text.
- **Sources:** own verified run, 2026-11-04
- **Fixed by:** LinkedIn bot (with Alen)
- **Used:** /workspace/li_post3/post.txt (4,373 characters cut to 2,602)
- **Branch:** 5.6 Termux and Android Linux

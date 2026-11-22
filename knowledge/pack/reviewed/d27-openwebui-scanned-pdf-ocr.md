# D27. Open WebUI scanned PDFs: OCR the text before indexing
- **Status: unverified, liked/thanked only**
- **Proposed category:** 05-selfhost-networking; Architect review required before promotion.
- **Problem:** Scanned meeting minutes contribute no searchable text to RAG.
- **Symptoms:** A PDF looks readable to a person but has no selectable text layer.
- **Steps:**
  1. Identify which source PDFs are scans with no text layer.
  2. Run those files through OCRmyPDF with the German language pack before uploading.
  3. Upload/reindex the OCR output in Open WebUI and test a phrase visible on a scanned page. The source post did not specify an exact OCR command or installation steps.
- **Why it works:** OCR supplies the text that chunking and indexing require.
- **Verify:** Text can be selected/extracted and the indexed answer cites the correct page.
- **Proof:** Thanked only; the report did not establish which PDFs were scans or show an OCR test.
- **Sources:**
  - https://xdaforums.com/posts/90782012/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782012/
- **Branch:** 5.6 Termux and Android Linux

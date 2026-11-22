# D27. Open WebUI scanned PDFs: OCR the text before indexing
- **Question:** How do I OCR scanned PDFs before indexing them in Open WebUI?
- **Also asked as:** Open WebUI scanned PDF OCR; OCRmyPDF German language pack; scanned PDF no text layer Open WebUI
- **Answer:** Scanned PDFs have no selectable text layer, so they contribute nothing to RAG indexing. Run the scan PDFs through OCRmyPDF with the German language pack before uploading, then upload/reindex the OCR output in Open WebUI and test a phrase visible on a scanned page.
- **Problem:** Scanned meeting minutes contribute no searchable text to RAG. A PDF looks readable to a person but has no selectable text layer.
- **Symptoms:** A PDF looks readable to a person but has no selectable text layer.
- **Steps:**
  1. Identify which source PDFs are scans with no text layer.
  2. Run those files through OCRmyPDF with the German language pack before uploading.
  3. Upload/reindex the OCR output in Open WebUI and test a phrase visible on a scanned page.
- **Verify:** Text can be selected/extracted and the indexed answer cites the correct page.
- **Why it works:** OCR supplies the text that chunking and indexing require.
- **How we know:** Thanked only; the report did not establish which PDFs were scans or show an OCR test.
- **Open:** The source post did not specify an exact OCR command or installation steps. The report did not establish which PDFs were scans or show an OCR test.
- **Proposed category:** 05-selfhost-networking; Architect review required before promotion.
- **Proof:** Thanked only; the report did not establish which PDFs were scans or show an OCR test.
- **Sources:**
  - https://xdaforums.com/posts/90782012/
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90782012/
- **Branch:** 5.6 Termux and Android Linux

# Extract text from a scanned literary PDF
- **Question:** My PDF of a primary text has no searchable text — how do I extract it?
- **Also asked as:** How do I OCR a PDF on Android; Extract text from scanned PDF Termux; OCR literary text on phone
- **Answer:** Use `ocrmypdf` (install via `pkg install ocrmypdf`) to run Tesseract OCR on the PDF and embed a searchable text layer. For a single page or a quick check, `tesseract input.pdf output -l eng` produces an OCR'd image-based PDF or text file.
- **Problem:** The PDF is image-based (scanned), so copy/paste and search return nothing. Symptoms: selecting text yields blank or garbled output, and `pdftotext` prints empty pages.
- **Steps:**
  1. Install tools: `pkg install ocrmypdf tesseract-ocr`
  2. Check the PDF: `pdfinfo input.pdf`
  3. Run OCR: `ocrmypdf -l eng input.pdf output.pdf`
  4. Verify: `pdftotext output.pdf - | head`
  5. For plain text only: `tesseract input.pdf output -l eng`
- **Verify:** `pdftotext output.pdf -` returns readable text, and `pdfinfo output.pdf` shows a text layer. Why: Tesseract reads the scanned images and ocrmypdf writes the recognized words back into the PDF as a real text layer.
- **Why it works:** Why it works: OCR converts pixel images into characters, and ocrmypdf merges that layer with the original pages so both viewing and searching work.
- **How we know:** Written by a model from its own knowledge. Not tested, and its sources were not opened.
- **Sources:** Tesseract OCR documentation; ocrmypdf documentation
- **Kind:** fix
- **Branch:** 7.5 Literature and textual studies
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11

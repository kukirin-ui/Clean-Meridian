# Extract text from a scanned literary PDF
- **Question:** My PDF of a primary text has no searchable text — how do I extract it?
- **Also asked as:** How do I OCR a PDF on Android; Extract text from scanned PDF Termux; OCR literary text on phone
- **Answer:** A scanned PDF holds page images, so it needs OCR. In Termux, turn the pages into images with `pdftoppm` (package poppler) and read them with Tesseract (package tesseract): `pdftoppm -r 300 -png input.pdf page`, then `tesseract page-1.png page-1 -l eng`. Tesseract does not read PDF files directly. On a PC, `ocrmypdf input.pdf output.pdf` adds a searchable text layer to the PDF itself.
- **Problem:** The PDF is image-based (scanned), so copy/paste and search return nothing. Symptoms: selecting text yields blank or garbled output, and `pdftotext` prints empty pages.
- **Steps:**
  1. Install the tools: `pkg install poppler tesseract`.
  2. Confirm there is no text layer: `pdftotext input.pdf - | head` prints nothing useful.
  3. Turn the pages into images: `pdftoppm -r 300 -png input.pdf page` (gives page-1.png, page-2.png, ...).
  4. OCR each page: `for p in page-*.png; do tesseract "$p" "${p%.png}" -l eng; done`, then `cat page-*.txt > text.txt`.
  5. For another language install its trained data and pass it with `-l` (for example `-l hrv` for Croatian).
  6. Proof-read against the scan: OCR mixes up similar letters, line breaks and old typefaces.
- **Verify:** `head text.txt` shows readable text that matches the first page of the scan.
- **Why it works:** OCR converts the pixels of each page image into characters; 300 dpi images give Tesseract enough detail for book print.
- **How we know:** Written by a model from its own knowledge, then corrected by Claude (2026-11-22): Tesseract takes images, not PDFs, and ocrmypdf is not a Termux package. Not run on a phone.
- **Sources:** Tesseract OCR documentation (tesseract-ocr.github.io); poppler pdftoppm manual; OCRmyPDF documentation
- **Kind:** fix
- **Branch:** 7.5 Literature and textual studies
- **Area:** reference
- **Written by:** a model (MiniCPM) from its own knowledge; not tested, sources not opened
- **As of:** 2026-11

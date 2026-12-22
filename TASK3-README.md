# MediExplain — Task 3: Document Processing & Text Extraction

Incremental update. Copy these files over your existing project; nothing is deleted.

## 1. New files
- document-processor/app.py — Flask API, `POST /process` (field `file`), port 8000
- document-processor/processor/__init__.py
- document-processor/processor/pdf_processor.py — PyMuPDF (`import pymupdf`), text per page, scanned-PDF check, page rendering
- document-processor/processor/ocr_processor.py — PaddleOCR 3.x `predict()` API, model loaded once
- document-processor/processor/document_processor.py — type detection (extension + file signature), chooses PyMuPDF or PaddleOCR
- document-processor/requirements.txt, .gitignore, temp/.gitkeep
- backend/services/documentProcessorService.js — sends the stored upload to Python, uses `DOCUMENT_PROCESSOR_URL`

## 2/3. Existing files modified (and why)
- backend/controllers/reportController.js — rejects empty files; after Multer stores the file it calls the Python service and adds an `extraction` object to the same 201 response. Upload response fields are unchanged.
- backend/.env.example — added `DOCUMENT_PROCESSOR_URL=http://localhost:8000`
- frontend/src/components/FileUpload.jsx — stores the extraction result; shows "Report uploaded successfully.", then "Extracted Text", "Extraction Method: PyMuPDF/PaddleOCR" and the text page by page. Shows the friendly error if extraction failed. All upload/validation/drag-drop/Remove logic kept.
- frontend/src/App.css — appended `.extraction*` styles only (scrollable box). Existing CSS untouched.

## 4. Unchanged
server.js, routes/reportRoutes.js, middleware/uploadMiddleware.js, backend/package.json, all other frontend files (Navbar, Auth, App.jsx, reportService.js, pages, main.jsx, vite config).

## 5. npm commands
None new (Node 18+ built-in fetch/FormData is used). If fresh: `cd backend && npm install`, `cd frontend && npm install`.
Also add to `backend/.env`: `DOCUMENT_PROCESSOR_URL=http://localhost:8000`

## 6. Python commands (Windows PowerShell)
```
cd document-processor
.\.venv\Scripts\Activate.ps1
pip install Flask
```
Only Flask is new. Do not reinstall PyMuPDF / Paddle.

## 7. Three terminals
```
# 1
cd backend
npm start                      # http://localhost:5000
# 2
cd frontend
npm run dev                    # http://localhost:5173
# 3
cd document-processor
.\.venv\Scripts\Activate.ps1
python app.py                  # http://localhost:8000
```
The first OCR request downloads PaddleOCR models (needs internet, can take a minute).

## 8. Testing
1. Digital PDF -> Method PyMuPDF, text per page.
2. JPG/PNG with text -> Method PaddleOCR.
3. Scanned PDF (no text layer) -> Method PaddleOCR, one block per page.
4. .txt / .docx -> "Unsupported file type..." (upload rejected).
5. Corrupted PDF (rename a .txt to .pdf) -> "Unable to extract text from this document. Please try again."
Direct check of Python: `curl -F "file=@report.pdf" http://localhost:8000/process`

## 9. Common errors
- "Unable to extract..." every time -> Python service not running, or `DOCUMENT_PROCESSOR_URL` wrong in backend/.env. See the backend terminal for `[document-processor] unavailable`.
- `ModuleNotFoundError: flask` -> activate .venv, `pip install Flask`.
- `No module named 'paddleocr'` -> you ran python outside the .venv.
- First image upload very slow -> PaddleOCR model download/load; later requests are faster.
- `fetch is not defined` in backend -> Node version below 18; upgrade Node.
- Port 8000 in use -> `set PORT=8001` before `python app.py` and update `DOCUMENT_PROCESSOR_URL`.

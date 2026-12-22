"""MediExplain document processor (Task 3: text extraction only).

POST /process  (multipart/form-data, field "file")
Runs on http://localhost:8000
"""
import logging
import os
import uuid

from flask import Flask, jsonify, request
from werkzeug.exceptions import RequestEntityTooLarge

from processor.document_processor import (
    process_document,
    UnsupportedDocumentError,
    ExtractionError,
)
from processor.pdf_processor import PdfOpenError
from processor.ocr_processor import OcrError

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TEMP_DIR = os.path.join(BASE_DIR, "temp")
os.makedirs(TEMP_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
FRIENDLY_ERROR = "Unable to extract text from this document. Please try again."

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("document-processor")

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = MAX_FILE_SIZE + 1024 * 1024  # small margin for form overhead


def error(message, status):
    return jsonify({"success": False, "message": message}), status


@app.get("/")
def health():
    return jsonify({"success": True, "message": "MediExplain document processor is running"})


@app.errorhandler(RequestEntityTooLarge)
def too_large(_e):
    return error("File size must be less than 10 MB", 413)


@app.post("/process")
def process():
    uploaded = request.files.get("file")
    if uploaded is None or not uploaded.filename:
        return error("No file uploaded", 400)

    original_name = uploaded.filename
    ext = os.path.splitext(original_name)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return error("Unsupported file type. Please upload PDF, JPG, JPEG or PNG.", 400)

    # Save under a random name we control (never trust the uploaded name as a path)
    temp_path = os.path.join(TEMP_DIR, f"{uuid.uuid4().hex}{ext}")
    uploaded.save(temp_path)

    try:
        if os.path.getsize(temp_path) == 0:
            return error("The uploaded file is empty.", 400)

        result = process_document(temp_path, original_name, TEMP_DIR)
        log.info("Extracted %s via %s (%d pages)", original_name,
                 result["extraction_method"], len(result["pages"]))
        return jsonify(result), 200

    except UnsupportedDocumentError as exc:
        log.warning("Unsupported document %s: %s", original_name, exc)
        return error("Unsupported file type. Please upload PDF, JPG, JPEG or PNG.", 400)
    except (PdfOpenError, ExtractionError, OcrError) as exc:
        log.warning("Extraction failed for %s: %s", original_name, exc)
        return error(FRIENDLY_ERROR, 422)
    except Exception:
        log.exception("Unexpected error while processing %s", original_name)
        return error(FRIENDLY_ERROR, 500)
    finally:
        try:
            os.remove(temp_path)
        except OSError:
            pass


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    # threaded=False keeps a single PaddleOCR model in use at a time
    app.run(host="127.0.0.1", port=port, debug=False, threaded=False)

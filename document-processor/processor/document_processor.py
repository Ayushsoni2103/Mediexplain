"""Decides how a document should be processed and returns extracted text.

Digital PDF  -> PyMuPDF
Scanned PDF  -> render pages -> PaddleOCR
JPG/PNG      -> PaddleOCR
"""
import os

from .pdf_processor import (
    open_pdf,
    extract_pdf_text,
    has_meaningful_text,
    render_pages_to_images,
)
from .ocr_processor import extract_image_text

PDF_EXTENSIONS = {".pdf"}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png"}


class UnsupportedDocumentError(Exception):
    pass


class ExtractionError(Exception):
    pass


def detect_document_type(file_path):
    """Use the file's first bytes (not only the extension) to detect its type."""
    ext = os.path.splitext(file_path)[1].lower()
    with open(file_path, "rb") as f:
        header = f.read(8)

    if ext in PDF_EXTENSIONS and header.startswith(b"%PDF"):
        return "pdf"
    if ext in IMAGE_EXTENSIONS and (
        header.startswith(b"\xff\xd8\xff") or header.startswith(b"\x89PNG")
    ):
        return "image"
    if ext in PDF_EXTENSIONS:
        # Has a .pdf name but is not a real PDF -> treat as corrupted
        raise ExtractionError("File is not a valid PDF")
    raise UnsupportedDocumentError(f"Unsupported file: {ext or 'no extension'}")


def _build_result(filename, document_type, method, pages):
    full_text = "\n\n".join(
        f"--- Page {p['page']} ---\n{p['text']}" for p in pages
    ).strip()
    return {
        "success": True,
        "filename": filename,
        "document_type": document_type,
        "extraction_method": method,
        "pages": pages,
        "full_text": full_text,
    }


def process_document(file_path, original_filename, temp_dir):
    document_type = detect_document_type(file_path)

    if document_type == "image":
        text = extract_image_text(file_path)
        pages = [{"page": 1, "text": text}]
        method = "paddleocr"
    else:
        doc = open_pdf(file_path)
        rendered = []
        try:
            pages = extract_pdf_text(doc)
            method = "pymupdf"
            if not has_meaningful_text(pages):
                # Scanned PDF: render each page and OCR it
                prefix = os.path.splitext(os.path.basename(file_path))[0]
                rendered = render_pages_to_images(doc, temp_dir, prefix)
                pages = [
                    {"page": i + 1, "text": extract_image_text(path)}
                    for i, path in enumerate(rendered)
                ]
                method = "paddleocr"
        finally:
            doc.close()
            for path in rendered:
                try:
                    os.remove(path)
                except OSError:
                    pass

    if not any(p["text"].strip() for p in pages):
        raise ExtractionError("No text could be extracted")

    return _build_result(original_filename, document_type, method, pages)

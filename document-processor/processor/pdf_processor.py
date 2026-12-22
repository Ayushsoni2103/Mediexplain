"""Digital PDF text extraction using PyMuPDF (modern `import pymupdf` API)."""
import pymupdf

# If the whole PDF has fewer meaningful characters than this,
# we treat it as a scanned PDF and send it to OCR instead.
MIN_MEANINGFUL_CHARS = 30


class PdfOpenError(Exception):
    """Raised when the PDF is corrupted, encrypted or cannot be opened."""


def open_pdf(file_path):
    try:
        doc = pymupdf.open(file_path)
    except Exception as exc:  # corrupted / not a real PDF
        raise PdfOpenError(str(exc)) from exc

    if doc.needs_pass:
        doc.close()
        raise PdfOpenError("PDF is password protected")
    if doc.page_count == 0:
        doc.close()
        raise PdfOpenError("PDF has no pages")
    return doc


def extract_pdf_text(doc):
    """Return a list of {"page": n, "text": "..."} using the PDF's text layer."""
    pages = []
    for index, page in enumerate(doc):
        text = page.get_text("text") or ""
        pages.append({"page": index + 1, "text": text.strip()})
    return pages


def has_meaningful_text(pages):
    total = sum(len("".join(p["text"].split())) for p in pages)
    return total >= MIN_MEANINGFUL_CHARS


def render_pages_to_images(doc, output_dir, prefix, dpi=200):
    """Render every page to a PNG (for scanned PDFs). Returns list of paths."""
    import os

    paths = []
    for index, page in enumerate(doc):
        pix = page.get_pixmap(dpi=dpi)
        path = os.path.join(output_dir, f"{prefix}-page-{index + 1}.png")
        pix.save(path)
        paths.append(path)
    return paths

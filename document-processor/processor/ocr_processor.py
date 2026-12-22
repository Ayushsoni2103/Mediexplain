"""Image OCR using PaddleOCR 3.x (the `predict()` API).

The model is loaded once, the first time OCR is needed, because
loading it is slow.
"""
import threading

_ocr = None
_lock = threading.Lock()


class OcrError(Exception):
    """Raised when OCR cannot run or fails on an image."""


def _get_ocr():
    global _ocr
    with _lock:
        if _ocr is None:
            try:
                from paddleocr import PaddleOCR

                _ocr = PaddleOCR(
                    lang="en",
                    use_doc_orientation_classify=False,
                    use_doc_unwarping=False,
                    use_textline_orientation=False,
                )
            except Exception as exc:
                raise OcrError(f"Could not load PaddleOCR: {exc}") from exc
    return _ocr


def extract_image_text(image_path):
    """Run OCR on one image file and return the recognised text (lines joined)."""
    ocr = _get_ocr()
    try:
        results = ocr.predict(image_path)
    except Exception as exc:
        raise OcrError(f"OCR failed: {exc}") from exc

    lines = []
    for res in results or []:
        # PaddleOCR 3.x result objects behave like dicts
        try:
            texts = res["rec_texts"]
        except (KeyError, TypeError):
            try:
                texts = res.json["res"]["rec_texts"]
            except Exception:
                texts = []
        lines.extend(t for t in texts if t and t.strip())
    return "\n".join(lines).strip()

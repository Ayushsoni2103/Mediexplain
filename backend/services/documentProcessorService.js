// Sends an already-stored upload to the Python document processor
// and returns its JSON result. Uses Node's built-in fetch/FormData (Node 18+).
const fs = require("fs/promises");
const path = require("path");

const FRIENDLY_ERROR = "Unable to extract text from this document. Please try again.";
const TIMEOUT_MS = 5 * 60 * 1000; // OCR on a multi-page scan can be slow

function getProcessorUrl() {
  return (process.env.DOCUMENT_PROCESSOR_URL || "http://localhost:8000").replace(/\/+$/, "");
}

async function processDocument(file) {
  const buffer = await fs.readFile(file.path);
  const formData = new FormData();
  formData.append(
    "file",
    new Blob([buffer], { type: file.mimetype }),
    // stored name keeps the safe extension; Python never uses it as a path
    path.basename(file.filename)
  );

  let response;
  try {
    response = await fetch(`${getProcessorUrl()}/process`, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    console.error("[document-processor] unavailable:", err.message);
    return { success: false, message: FRIENDLY_ERROR, reason: "processor_unavailable" };
  }

  let data;
  try {
    data = await response.json();
  } catch (err) {
    console.error("[document-processor] invalid JSON response:", err.message);
    return { success: false, message: FRIENDLY_ERROR, reason: "invalid_response" };
  }

  if (!response.ok || !data.success) {
    console.error("[document-processor] extraction failed:", response.status, data && data.message);
    return { success: false, message: FRIENDLY_ERROR, reason: "extraction_failed" };
  }

  return {
    success: true,
    document_type: data.document_type,
    extraction_method: data.extraction_method,
    pages: Array.isArray(data.pages) ? data.pages : [],
    full_text: data.full_text || "",
  };
}

module.exports = { processDocument };

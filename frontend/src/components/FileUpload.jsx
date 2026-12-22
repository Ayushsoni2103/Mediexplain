import { useRef, useState } from "react";
import { uploadReport } from "../services/reportService.js";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const METHOD_LABELS = { pymupdf: "PyMuPDF", paddleocr: "PaddleOCR" };

// Converts bytes into a readable size like "1.24 MB"
function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function FileUpload() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [extraction, setExtraction] = useState(null); // Task 3: extracted text result

  const inputRef = useRef(null);

  // Validates the file and stores it in state (no upload happens here)
  function handleFile(selectedFile) {
    setError("");
    setSuccess("");
    setExtraction(null);

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError("Unsupported file type. Please upload PDF, JPG, JPEG or PNG.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setFile(selectedFile);

    // Show a small image preview for images only
    if (selectedFile.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      setPreviewUrl("");
    }
  }

  function handleInputChange(event) {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }

  function handleRemove() {
    setFile(null);
    setPreviewUrl("");
    setError("");
    setSuccess("");
    setExtraction(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function handleUpload() {
    if (!file) {
      setError("Please select a medical report.");
      return;
    }

    setError("");
    setSuccess("");
    setExtraction(null);
    setIsUploading(true);

    try {
      const data = await uploadReport(file);

      if (data && data.success) {
        setSuccess("Report uploaded successfully.");
        if (data.extraction && data.extraction.success) {
          setExtraction(data.extraction);
        } else {
          setError(
            (data.extraction && data.extraction.message) ||
              "Unable to extract text from this document. Please try again."
          );
        }
        setFile(null);
        setPreviewUrl("");
        if (inputRef.current) {
          inputRef.current.value = "";
        }
      } else {
        setError((data && data.message) || "Upload failed. Please try again.");
      }
    } catch (err) {
      // Prefer the backend's message when it sent one
      const backendMessage =
        err.response && err.response.data && err.response.data.message;
      setError(backendMessage || "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="card">
      <div
        className={isDragging ? "dropzone dragging" : "dropzone"}
        onClick={() => inputRef.current && inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <p className="dropzone-title">Drag and drop your report here</p>
        <p className="dropzone-text">or click to browse your files</p>
        <p className="dropzone-hint">Supported formats: PDF, JPG, JPEG, PNG</p>
        <p className="dropzone-hint">Maximum file size: 10 MB</p>

        <input
          type="file"
          ref={inputRef}
          className="hidden-input"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleInputChange}
        />
      </div>

      {file && (
        <div className="file-details">
          {previewUrl ? (
            <img src={previewUrl} alt="Selected report preview" className="preview" />
          ) : (
            <div className="preview preview-pdf">PDF</div>
          )}

          <div className="file-info">
            <p className="file-name">{file.name}</p>
            <p className="file-meta">Type: {file.type}</p>
            <p className="file-meta">Size: {formatSize(file.size)}</p>
          </div>

          <button type="button" className="btn btn-secondary" onClick={handleRemove}>
            Remove
          </button>
        </div>
      )}

      {error && <p className="message error">{error}</p>}
      {success && <p className="message success">{success}</p>}

      <button
        type="button"
        className="btn btn-primary btn-block"
        onClick={handleUpload}
        disabled={isUploading}
      >
        {isUploading ? "Uploading and extracting text..." : "Upload Report"}
      </button>

      {extraction && (
        <div className="extraction">
          <h3 className="extraction-title">Extracted Text</h3>
          <p className="extraction-method">
            Extraction Method:{" "}
            <strong>{METHOD_LABELS[extraction.extraction_method] || extraction.extraction_method}</strong>
          </p>
          <div className="extraction-box">
            {extraction.pages.length > 0 ? (
              extraction.pages.map((page) => (
                <div key={page.page} className="extraction-page">
                  <p className="extraction-page-label">Page {page.page}</p>
                  <pre className="extraction-text">{page.text || "(No text found on this page)"}</pre>
                </div>
              ))
            ) : (
              <pre className="extraction-text">{extraction.full_text}</pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FileUpload;

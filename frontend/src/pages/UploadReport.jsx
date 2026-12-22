import FileUpload from "../components/FileUpload.jsx";

function UploadReport() {
  return (
    <section className="page">
      <section className="upload-hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR HEALTH, MADE CLEARER
          </div>

          <h1 className="page-title">
            Understand your
            <br />
            medical records.
          </h1>

          <p className="hero-description">
            Upload your medical document and let MediExplain extract its text
            into a readable format. Our goal is to make medical information
            easier to navigate and understand.
          </p>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-document">
            <div className="document-icon">+</div>
            <div className="document-line" />
            <div className="document-line short" />
            <div className="document-line" />

            <div className="document-status">
              <span>✓</span>
              DOCUMENT READY
            </div>
          </div>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2 className="section-title">Upload a medical report</h2>
          <p className="section-description">
            Start with a PDF or an image of your medical document.
          </p>
        </div>
      </div>

      <div className="upload-layout">
        <div className="upload-main">
          <FileUpload />
        </div>

        <aside className="upload-sidebar">
          <section className="info-card">
            <div className="info-card-header">
              <div className="info-icon" aria-hidden="true">
                ↗
              </div>
              <h3>How it works</h3>
            </div>

            <div className="steps-list">
              <div className="step-item">
                <span className="step-number">01</span>
                <div>
                  <h4>Upload your document</h4>
                  <p>
                    Select a medical report from your device.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <span className="step-number">02</span>
                <div>
                  <h4>Extract document text</h4>
                  <p>
                    The document processor reads available text or uses OCR
                    where supported.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <span className="step-number">03</span>
                <div>
                  <h4>Review the extracted text</h4>
                  <p>
                    Check the result and verify important details against
                    your original document.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="info-card">
            <div className="info-card-header">
              <div className="info-icon" aria-hidden="true">
                PDF
              </div>
              <h3>Supported documents</h3>
            </div>

            <p>
              Upload a digital PDF, scanned document, or image of a medical
              report.
            </p>

            <div className="format-list">
              <span className="format-badge">PDF</span>
              <span className="format-badge">JPG</span>
              <span className="format-badge">JPEG</span>
              <span className="format-badge">PNG</span>
              <span className="format-badge">Up to 10 MB</span>
            </div>
          </section>

          <section className="info-card">
            <div className="info-card-header">
              <div className="info-icon" aria-hidden="true">
                !
              </div>
              <h3>Your information matters</h3>
            </div>

            <p>
              Use test documents while developing. Avoid uploading real
              patients' sensitive medical information unless appropriate
              privacy and security protections are in place.
            </p>
          </section>
        </aside>
      </div>

      <section className="disclaimer">
        <span className="disclaimer-icon" aria-hidden="true">
          !
        </span>

        <p>
          <strong>Medical disclaimer:</strong> MediExplain helps users
          understand information contained in medical documents. Extracted
          text may contain errors and should be checked against the original
          report. This application does not provide a diagnosis or replace
          advice from a qualified healthcare professional.
        </p>
      </section>
    </section>
  );
}

export default UploadReport;
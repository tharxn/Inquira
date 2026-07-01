import { useState, useRef } from "react";
import { FileText, Upload, X, Sparkles, Loader2 } from "lucide-react";

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt", ".pptx", ".csv"];

function getExtension(filename) {
  const dotIndex = filename.lastIndexOf(".");
  return dotIndex === -1 ? "" : filename.slice(dotIndex).toLowerCase();
}

function UploadForm({
  onUpload,
  isGenerating,
  accept,
  buttonLabel = "Generate summary",
}) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  // Determine which extensions are actually allowed for this instance.
  // If the parent passes an explicit `accept` string (e.g. ".pdf"),
  // parse it; otherwise fall back to the full supported list.
  const allowedExtensions = accept
    ? accept.split(",").map((s) => s.trim().toLowerCase())
    : ACCEPTED_EXTENSIONS;

  const handleFileSelect = (selected) => {
    if (!selected) return;
    if (allowedExtensions.includes(getExtension(selected.name))) {
      setFile(selected);
    } else {
      alert(`Please select one of: ${allowedExtensions.join(", ")}`);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a file");
      return;
    }
    onUpload(file);
  };

  const acceptAttr = accept ?? ACCEPTED_EXTENSIONS.join(",");

  const formatLabel = allowedExtensions
    .map((ext) => ext.replace(".", "").toUpperCase())
    .join(", ");

  return (
    <form onSubmit={handleSubmit}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        className={`
          rounded-2xl p-6 sm:p-10 text-center transition-colors cursor-pointer
          border-2 border-dashed
          ${
            isDragging
              ? "border-accent bg-accent-soft"
              : file
                ? "border-border-strong bg-surface cursor-default"
                : "border-border-strong bg-surface hover:border-accent/40 hover:bg-accent-soft/40"
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files[0])}
        />

        {file ? (
          <div className="flex items-center justify-between bg-paper/60 border border-border rounded-xl px-3 sm:px-4 py-3 max-w-md mx-auto">
            <div className="flex items-center gap-3 text-left overflow-hidden">
              <div className="w-9 h-9 rounded-lg bg-accent-soft flex items-center justify-center shrink-0">
                <FileText size={17} className="text-accent-hover" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-ink truncate">
                  {file.name}
                </p>
                <p className="text-xs text-ink-faint">
                  {(file.size / 1024).toFixed(0)} KB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
              disabled={isGenerating}
              className="p-1.5 rounded-md text-ink-faint hover:bg-black/5 hover:text-ink shrink-0 disabled:opacity-40"
              aria-label="Remove file"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="w-11 h-11 rounded-full bg-accent-soft flex items-center justify-center mx-auto mb-4">
              <Upload size={19} className="text-accent-hover" />
            </div>
            <p className="text-[15px] font-medium text-ink mb-1">
              Drop your file here
            </p>
            <p className="text-sm text-ink-muted">
              or click to browse — {formatLabel}
            </p>
          </>
        )}
      </div>

      {file && (
        <button
          type="submit"
          disabled={isGenerating}
          style={{ display: "flex", minHeight: "48px" }}
          className="
            w-full mt-4
            bg-accent hover:bg-accent-hover
            text-white font-medium text-sm
            rounded-xl
            items-center justify-center gap-2
            transition-colors
            disabled:opacity-70 disabled:cursor-not-allowed
          "
        >
          {isGenerating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <Sparkles size={16} />
              <span>{buttonLabel}</span>
            </>
          )}
        </button>
      )}
    </form>
  );
}

export default UploadForm;

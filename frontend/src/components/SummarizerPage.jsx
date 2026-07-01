import { useState } from "react";
import { FileText } from "lucide-react";

import UploadForm from "./UploadForm";
import SummaryCard from "./SummaryCard";

import api from "../services/api";

function LoadingState() {
  return (
    <div className="mt-8 border border-border rounded-2xl bg-surface px-6 py-8 flex flex-col items-center text-center shadow-soft">
      <div className="w-9 h-9 rounded-full border-2 border-accent-soft border-t-accent animate-spin mb-4" />
      <p className="text-sm font-medium text-ink">Reading your document...</p>
      <p className="text-xs text-ink-faint mt-1">
        This can take a moment for longer documents
      </p>
    </div>
  );
}

// SummarizerPage is fully self-contained — it does not share its
// document with ChatPage or any other component.
function SummarizerPage() {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  // This only fires when the user clicks "Generate summary" inside
  // UploadForm — selecting a file alone does not trigger an upload.
  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setSummary("");

      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSummary(response.data.summary);
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar">
      {/* Breadcrumb — hidden on mobile, where App.jsx's top bar already
          shows the same Doc Assistant / Summarizer breadcrumb next to the
          menu icon. Shown from md upward, where the top bar disappears. */}
      <div className="hidden md:flex items-center gap-1.5 px-4 sm:px-6 h-12 shrink-0 text-sm">
        <span className="text-ink-faint">Inquira</span>
        <span className="text-ink-faint">/</span>
        <span className="text-ink font-medium">Summarizer</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-1.5">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <FileText size={18} className="text-white" />
            </div>
            <h1 className="text-xl sm:text-[26px] font-semibold text-ink tracking-tight">
              Summarizer
            </h1>
          </div>
          <p className="text-ink-muted text-sm sm:text-[15px] mb-6 sm:mb-8 ml-[3px]">
            Upload a file, then generate a structured summary with key points
            and findings.
          </p>

          <UploadForm onUpload={handleUpload} isGenerating={loading} />

          {loading && <LoadingState />}

          {!loading && <SummaryCard summary={summary} />}
        </div>
      </div>
    </div>
  );
}

export default SummarizerPage;

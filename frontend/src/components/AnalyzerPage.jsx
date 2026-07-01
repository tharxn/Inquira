import { useState, useMemo, useRef } from "react";
import { FlaskConical, Copy, Check } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import UploadForm from "./UploadForm";
import api from "../services/api";

function splitInlineHeadings(text) {
  return text.replace(
    /^(\*\*[^*\n]+\*\*)(:?[ \t]*)(\S.*)$/gm,
    (match, bold, sep, rest) => {
      if (sep === "") return match;
      const headingText = bold.slice(2, -2);
      return `### ${headingText}\n\n${rest}`;
    },
  );
}

function makeComponents() {
  const counts = {};

  const heading = (Tag, className) =>
    function HeadingRenderer({ children }) {
      const key = String(children);
      if (!counts[key]) counts[key] = Object.keys(counts).length + 1;
      const num = counts[key];
      return (
        <Tag className={className}>
          {num}. {children}
        </Tag>
      );
    };

  return {
    h1: heading(
      "h2",
      "text-base font-bold text-ink mt-6 mb-2 pb-1.5 border-b border-border first:mt-0",
    ),
    h2: heading(
      "h3",
      "text-base font-bold text-ink mt-6 mb-2 pb-1.5 border-b border-border first:mt-0",
    ),
    h3: heading(
      "h4",
      "text-base font-bold text-ink mt-6 mb-2 pb-1.5 border-b border-border first:mt-0",
    ),
    p: ({ children }) => (
      <p className="text-[15px] leading-relaxed text-ink mb-3 last:mb-0">
        {children}
      </p>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-ink">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    ul: ({ children }) => (
      <ul className="space-y-2 mb-3 last:mb-0">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-2 mb-3 last:mb-0">{children}</ol>
    ),
    li: ({ children }) => (
      <li className="text-[15px] leading-relaxed text-ink flex gap-2 items-start">
        <span className="text-accent shrink-0 mt-[3px]">●</span>
        <span>{children}</span>
      </li>
    ),
    a: ({ children, href }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent hover:text-accent-hover underline underline-offset-2"
      >
        {children}
      </a>
    ),
    code: ({ children }) => (
      <code className="bg-paper border border-border rounded px-1.5 py-0.5 text-[13px] font-mono text-ink">
        {children}
      </code>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-accent pl-3 text-ink-muted italic mb-3 last:mb-0">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="border-border my-4" />,
  };
}

function LoadingState({ step }) {
  return (
    <div className="mt-8 border border-border rounded-2xl bg-surface px-6 py-8 flex flex-col items-center text-center shadow-soft">
      <div className="w-9 h-9 rounded-full border-2 border-accent-soft border-t-accent animate-spin mb-4" />
      <p className="text-sm font-medium text-ink">{step}</p>
      <p className="text-xs text-ink-faint mt-1">
        This can take a moment for longer documents
      </p>
    </div>
  );
}

function AnalysisCard({ analysis }) {
  const [copied, setCopied] = useState(false);

  // Store components in a ref keyed to the analysis string.
  // This means the components map (and its internal counts object)
  // is created exactly once per unique analysis value — completely
  // immune to Strict Mode double-invocation of render functions.
  const cacheRef = useRef({ key: null, value: null });
  if (cacheRef.current.key !== analysis) {
    cacheRef.current = { key: analysis, value: makeComponents() };
  }
  const components = cacheRef.current.value;

  if (!analysis) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(analysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-6 border border-border rounded-2xl bg-surface px-6 py-6 shadow-soft">
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-border">
        <h2 className="text-base font-semibold text-ink">Research Analysis</h2>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors px-2.5 py-1.5 rounded-lg hover:bg-black/5"
        >
          {copied ? (
            <Check size={13} className="text-accent" />
          ) : (
            <Copy size={13} />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="text-[15px]">
        <Markdown remarkPlugins={[remarkGfm]} components={components}>
          {splitInlineHeadings(analysis)}
        </Markdown>
      </div>
    </div>
  );
}

function AnalyzerPage() {
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setAnalysis("");

      setLoadingStep("Uploading and processing document...");
      const uploadResponse = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const documentId = uploadResponse.data.document_id;

      setLoadingStep("Analyzing research paper...");
      const analyzeResponse = await api.post("/analyze", {
        document_id: documentId,
      });

      setAnalysis(analyzeResponse.data.analysis);
    } catch (error) {
      console.error(error);
      alert("Analysis failed");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar">
      <div className="hidden md:flex items-center gap-1.5 px-4 sm:px-6 h-12 shrink-0 text-sm">
        <span className="text-ink-faint">Inquira</span>
        <span className="text-ink-faint">/</span>
        <span className="text-ink font-medium">Research Analyzer</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-1.5">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <FlaskConical size={18} className="text-white" />
            </div>
            <h1 className="text-xl sm:text-[26px] font-semibold text-ink tracking-tight">
              Research Analyzer
            </h1>
          </div>
          <p className="text-ink-muted text-sm sm:text-[15px] mb-6 sm:mb-8 ml-[3px]">
            Upload a research paper and get a structured breakdown of its
            abstract, methodology, key findings, limitations, and conclusion.
          </p>

          <UploadForm
            onUpload={handleUpload}
            isGenerating={loading}
            accept=".pdf,.docx,.txt"
            buttonLabel="Generate Analysis"
          />

          {loading && <LoadingState step={loadingStep} />}

          {!loading && <AnalysisCard analysis={analysis} />}
        </div>
      </div>
    </div>
  );
}

export default AnalyzerPage;

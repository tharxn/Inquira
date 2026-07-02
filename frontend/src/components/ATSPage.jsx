import {
  ClipboardCheck,
  Copy,
  Check,
  AlertCircle,
  Lightbulb,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import api from "../services/api";
import UploadForm from "./UploadForm";
import { useState, useEffect } from "react";

function LoadingState() {
  return (
    <div className="mt-8 border border-border rounded-2xl bg-surface px-6 py-8 flex flex-col items-center text-center shadow-soft">
      <div className="w-9 h-9 rounded-full border-2 border-accent-soft border-t-accent animate-spin mb-4" />
      <p className="text-sm font-medium text-ink">Analyzing your resume...</p>
      <p className="text-xs text-ink-faint mt-1">
        Checking ATS compatibility and scoring your resume
      </p>
    </div>
  );
}

function ScoreCircle({ score }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    setDisplayed(0);
    const duration = 1400;
    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(eased * score));
      if (progress < 1) requestAnimationFrame(animate);
    };

    const raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayed / 100) * circumference;
  const color = score >= 75 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";
  const label = score >= 75 ? "Great" : score >= 50 ? "Needs Work" : "Poor";

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="12"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
        />
        <text
          x="70"
          y="65"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="26"
          fontWeight="bold"
          fill={color}
        >
          {displayed}
        </text>
        <text
          x="70"
          y="88"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="11"
          fill="#9ca3af"
        >
          {label}
        </text>
      </svg>
      <p className="text-xs text-ink-faint font-medium">ATS Score</p>
    </div>
  );
}

function SectionBadges({ sections }) {
  const labels = {
    contact_info: "Contact Info",
    summary: "Summary",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
  };

  return (
    <div>
      <p className="text-[11px] font-semibold text-ink-faint uppercase tracking-widest mb-3">
        Sections Detected
      </p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(sections).map(([key, found]) => (
          <span
            key={key}
            className={`px-3 py-1 rounded-full text-xs font-medium border ${
              found
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-red-50 text-red-600 border-red-200"
            }`}
          >
            {found ? "✓" : "✗"} {labels[key] || key}
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, label, iconClass }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon size={15} className={iconClass} />
      <p className="text-sm font-semibold text-ink">{label}</p>
    </div>
  );
}

function ListSection({ icon, iconClass, label, items, dot }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <SectionHeader icon={icon} label={label} iconClass={iconClass} />
      <ul className="space-y-2 pl-1">
        {items.map((item, i) => (
          <li
            key={i}
            className="text-[15px] leading-relaxed text-ink flex gap-2.5 items-start"
          >
            <span
              className={`shrink-0 mt-[6px] w-1.5 h-1.5 rounded-full ${dot}`}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KeywordPills({ icon, iconClass, label, keywords, style }) {
  if (!keywords || keywords.length === 0) return null;
  return (
    <div>
      <SectionHeader icon={icon} label={label} iconClass={iconClass} />
      <div className="flex flex-wrap gap-2">
        {keywords.map((kw, i) => (
          <span
            key={i}
            className={`px-3 py-1 rounded-full text-xs font-medium border ${style}`}
          >
            {kw}
          </span>
        ))}
      </div>
    </div>
  );
}

function ResultCard({ result }) {
  const [copied, setCopied] = useState(false);
  if (!result) return null;

  const handleCopy = () => {
    const text = [
      `ATS Score: ${result.score}/100`,
      `\nIssues:\n${result.issues.map((i) => `- ${i}`).join("\n")}`,
      `\nSuggestions:\n${result.suggestions.map((s) => `- ${s}`).join("\n")}`,
      `\nKeywords Found: ${result.keywords_found.join(", ")}`,
      `\nKeywords Missing: ${result.keywords_missing.join(", ")}`,
    ].join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-6 border border-border rounded-2xl bg-surface px-6 py-6 shadow-soft">
      {/* Card header */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-border">
        <h2 className="text-base font-semibold text-ink">ATS Report</h2>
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

      {/* Score + Sections */}
      <div className="flex flex-col sm:flex-row items-center gap-8 pb-6 mb-6 border-b border-border">
        <ScoreCircle score={result.score} />
        <div className="flex-1 w-full">
          <SectionBadges sections={result.sections} />
        </div>
      </div>

      {/* Issues + Suggestions + Keywords */}
      <div className="space-y-6">
        <ListSection
          icon={AlertCircle}
          iconClass="text-red-400"
          label="Issues Found"
          items={result.issues}
          dot="bg-red-400"
        />
        <ListSection
          icon={Lightbulb}
          iconClass="text-amber-400"
          label="Suggestions"
          items={result.suggestions}
          dot="bg-amber-400"
        />
        <KeywordPills
          icon={CheckCircle2}
          iconClass="text-green-500"
          label="Keywords Found"
          keywords={result.keywords_found}
          style="bg-green-50 text-green-700 border-green-200"
        />
        <KeywordPills
          icon={XCircle}
          iconClass="text-red-400"
          label="Keywords Missing"
          keywords={result.keywords_missing}
          style="bg-red-50 text-red-600 border-red-200"
        />
      </div>
    </div>
  );
}

function ATSPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setResult(null);
      setError("");

      const response = await api.post("/analyze-resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Analysis failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar">
      <div className="hidden md:flex items-center gap-1.5 px-4 sm:px-6 h-12 shrink-0 text-sm">
        <span className="text-ink-faint">Inquira</span>
        <span className="text-ink-faint">/</span>
        <span className="text-ink font-medium">ATS Analyzer</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-1.5">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shrink-0">
              <ClipboardCheck size={18} className="text-white" />
            </div>
            <h1 className="text-xl sm:text-[26px] font-semibold text-ink tracking-tight">
              ATS Analyzer
            </h1>
          </div>
          <p className="text-ink-muted text-sm sm:text-[15px] mb-6 sm:mb-8 ml-[3px]">
            Upload your resume and get an instant ATS compatibility score,
            section breakdown, keyword gaps, and actionable suggestions.
          </p>

          <UploadForm
            onUpload={handleUpload}
            isGenerating={loading}
            accept=".pdf,.docx"
            buttonLabel="Analyze Resume"
          />

          {error && (
            <div className="mt-4 border border-red-200 bg-red-50 text-red-600 rounded-2xl px-5 py-4 text-sm">
              {error}
            </div>
          )}

          {loading && <LoadingState />}
          {!loading && <ResultCard result={result} />}
        </div>
      </div>
    </div>
  );
}

export default ATSPage;

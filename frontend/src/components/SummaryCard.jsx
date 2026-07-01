import { useState } from "react";
import { Check, Copy, FileText } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

// The LLM writes section headings as inline bold text immediately followed
// by the section's content on the same line, e.g.:
//   **1. Overview** The document is a resume...
// Markdown has no way to know that's meant to be a heading — it parses as
// one paragraph containing a <strong> followed by plain text, so both
// render on the same line.
//
// The fix happens before parsing: detect a bold phrase that starts a line
// and is immediately followed by more content on that same line, and
// convert it into a real markdown heading (### syntax). This is safer than
// just inserting a line break and leaving it as bold text, because
// react-markdown's own heading vs. strong distinction is unambiguous —
// whereas trying to tell "bold that's secretly a heading" apart from
// "bold that's just a short standalone sentence" from inside a strong
// component is NOT reliable (both can end up as the sole child of their
// paragraph, with no way to tell them apart from props alone).
function splitInlineHeadings(text) {
  return text.replace(
    /^(\*\*[^*\n]+\*\*)(:?[ \t]*)(\S.*)$/gm,
    (match, bold, sep, rest) => {
      if (sep === "") return match; // no space/colon at all — leave malformed text alone
      const headingText = bold.slice(2, -2); // strip the ** ** wrapper
      return `### ${headingText}\n\n${rest}`;
    },
  );
}

// Maps markdown elements to styled components matching the app's visual
// language, instead of relying on default browser markdown styling
// (which looks generic and doesn't match the accent color / type scale
// used everywhere else).
const markdownComponents = {
  h1: ({ children }) => (
    <h2 className="text-lg font-semibold text-ink mt-5 mb-2 first:mt-0">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h3 className="text-base font-semibold text-ink mt-5 mb-2 first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="text-base font-semibold text-ink mt-6 mb-2 first:mt-0 pb-1.5 border-b border-border">
      {children}
    </h4>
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
    <ul className="space-y-1.5 mb-3 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="space-y-1.5 mb-3 last:mb-0 list-decimal list-inside">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-[15px] leading-relaxed text-ink flex gap-2">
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

function SummaryCard({ summary }) {
  const [copied, setCopied] = useState(false);

  if (!summary) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mt-8 bg-surface border border-border rounded-2xl shadow-soft overflow-hidden">
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent-soft flex items-center justify-center shrink-0">
            <FileText size={14} className="text-accent-hover" />
          </div>
          <h2 className="text-[15px] font-semibold text-ink">Summary</h2>
        </div>

        <button
          onClick={handleCopy}
          className="
            flex items-center gap-1.5 text-xs font-medium
            text-ink-muted hover:text-ink hover:bg-black/5
            rounded-md px-2.5 py-1.5 transition-colors shrink-0
          "
        >
          {copied ? (
            <>
              <Check size={13} className="text-accent" />
              <span className="hidden xs:inline">Copied</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span className="hidden xs:inline">Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="px-4 sm:px-6 py-5">
        <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {splitInlineHeadings(summary)}
        </Markdown>
      </div>
    </div>
  );
}

export default SummaryCard;

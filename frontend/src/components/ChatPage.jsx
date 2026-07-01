import { useState, useRef, useEffect } from "react";
import { ArrowUp, Plus, Square, X, Loader2 } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import api from "../services/api";

function InquiraLogo({ size = 18, className = "", light = false }) {
  const dim = light ? "rgba(255,255,255,0.55)" : "#8C4427";
  const mid = light ? "rgba(255,255,255,0.85)" : "#C96442";
  const spark = light ? "#ffffff" : "#E0855B";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="44" y="110" width="26" height="60" rx="13" fill={dim} />
      <rect x="87" y="80" width="26" height="90" rx="13" fill={mid} />
      <rect x="130" y="50" width="26" height="120" rx="13" fill={mid} />
      <circle cx="143" cy="34" r="11" fill={spark} />
    </svg>
  );
}

function EmptyState({
  onSuggestionClick,
  documentName,
  onUploadClick,
  isUploading,
}) {
  const suggestions = [
    "What is this document about?",
    "Summarize the key findings",
    "List the main conclusions",
    "What methodology was used?",
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6">
      <InquiraLogo size={40} className="mb-5" />
      <h1 className="text-2xl sm:text-[28px] font-semibold text-ink tracking-tight mb-1.5 text-center">
        Chat with your document
      </h1>
      <p className="text-ink-muted text-sm sm:text-[15px] mb-6 text-center max-w-md">
        {documentName
          ? `Ask anything about "${documentName}". Answers are grounded in its actual content.`
          : "Upload a file to get started."}
      </p>

      {!documentName && (
        <button
          onClick={onUploadClick}
          disabled={isUploading}
          className="
            flex items-center gap-2 bg-accent hover:bg-accent-hover text-white
            font-medium text-sm rounded-xl px-5 py-2.5 mb-8
            transition-colors disabled:opacity-60 cursor-pointer
          "
        >
          {isUploading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Plus size={16} />
              Upload a file
            </>
          )}
        </button>
      )}

      <p className="text-ink-faint text-xs mb-3 text-center">
        {documentName
          ? "Suggested questions"
          : "Tap a question to upload a file and ask it right away"}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestionClick(s)}
            disabled={isUploading}
            className="
              text-left text-sm text-ink-muted
              border border-border rounded-xl px-4 py-3
              bg-surface hover:bg-accent-soft hover:border-accent/30 hover:text-ink
              transition-colors
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-surface cursor-pointer
            "
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-1.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-ink-faint animate-bounce"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </div>
  );
}

// ── Markdown renderers for assistant messages ──────────────────────
const markdownComponents = {
  h1: ({ children }) => (
    <h2 className="text-[15px] font-bold text-ink mt-3 mb-1.5 first:mt-0">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h3 className="text-[15px] font-bold text-ink mt-3 mb-1.5 first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="text-[15px] font-semibold text-ink mt-3 mb-1.5 first:mt-0">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-[15px] leading-relaxed mb-2.5 last:mb-0">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => (
    <ul className="space-y-1.5 mb-2.5 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="space-y-1.5 mb-2.5 last:mb-0 list-decimal list-inside">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-[15px] leading-relaxed flex gap-2 items-start">
      <span className="text-accent shrink-0 mt-[3px]">●</span>
      <span>{children}</span>
    </li>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="bg-black/5 rounded px-1.5 py-0.5 text-[13px] font-mono">
      {children}
    </code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-accent pl-3 italic mb-2.5 last:mb-0 opacity-80">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border my-3" />,
};

// ── Typewriter hook ─────────────────────────────────────────────────
function useTypewriter(fullText, enabled, onTick) {
  const [displayed, setDisplayed] = useState(enabled ? "" : fullText);
  const [done, setDone] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(fullText);
      setDone(true);
      return;
    }

    setDisplayed("");
    setDone(false);

    let i = 0;
    const CHARS_PER_TICK = 3;
    const TICK_MS = 12;

    const interval = setInterval(() => {
      i += CHARS_PER_TICK;
      if (i >= fullText.length) {
        setDisplayed(fullText);
        setDone(true);
        clearInterval(interval);
      } else {
        setDisplayed(fullText.slice(0, i));
      }
      onTick?.();
    }, TICK_MS);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullText, enabled]);

  return { displayed, done };
}

function MessageBubble({ role, content, isError, isSystem, animate, onTick }) {
  const isUser = role === "user";
  const { displayed } = useTypewriter(content, animate && !isUser, onTick);

  if (isSystem) {
    return (
      <div className="flex justify-center mb-6">
        <span className="text-xs text-ink-faint bg-surface border border-border rounded-full px-3 py-1.5">
          {content}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex gap-2.5 sm:gap-3 mb-5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`
          w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5
          ${isUser ? "bg-ink text-white" : "bg-accent text-white"}
        `}
      >
        {isUser ? (
          <span className="text-xs font-semibold">U</span>
        ) : (
          <InquiraLogo size={15} light />
        )}
      </div>

      <div
        className={`flex flex-col max-w-[82%] sm:max-w-[75%] ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className={`
            px-4 py-2.5 rounded-2xl
            ${
              isUser
                ? "bg-accent text-white rounded-tr-sm text-[15px] leading-relaxed whitespace-pre-wrap"
                : isError
                  ? "bg-red-50 text-red-600 border border-red-200 rounded-tl-sm text-[15px] leading-relaxed"
                  : "bg-surface text-ink border border-border rounded-tl-sm"
            }
          `}
        >
          {isUser || isError ? (
            content
          ) : (
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {displayed}
            </Markdown>
          )}
        </div>
      </div>
    </div>
  );
}

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".pptx", ".txt", ".csv"];
const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.join(",");

function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [documentId, setDocumentId] = useState(null);
  const [documentName, setDocumentName] = useState(null);
  const containerRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const pendingQuestionRef = useRef(null);
  // True while the user is reading scrolled-up history — pauses
  // auto-scroll so we don't yank them back down mid-read.
  const userScrolledUpRef = useRef(false);

  const isNearBottom = () => {
    const el = containerRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  const scrollToBottom = (smooth = true) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  // Detect manual scroll-up so streaming text doesn't fight the user.
  const handleScroll = () => {
    userScrolledUpRef.current = !isNearBottom();
  };

  useEffect(() => {
    userScrolledUpRef.current = false;
    scrollToBottom(true);
  }, [messages, isLoading, isUploading]);

  const handleTextareaInput = (e) => {
    setInput(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 200) + "px";
    }
  };

  const resetTextareaHeight = () => {
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const sendMessage = async (text, documentIdOverride) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const effectiveDocumentId = documentIdOverride ?? documentId;

    if (!effectiveDocumentId) {
      setMessages((prev) => [
        ...prev,
        { role: "user", content: trimmed },
        {
          role: "assistant",
          content:
            "Upload a file first using the + button below, then ask away.",
          isError: true,
        },
      ]);
      setInput("");
      resetTextareaHeight();
      return;
    }

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    resetTextareaHeight();
    setIsLoading(true);

    try {
      const response = await api.post("/ask", {
        document_id: effectiveDocumentId,
        question: trimmed,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.answer,
          animate: true,
        },
      ]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Something went wrong reaching the server. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      alert(
        `Unsupported file type. Please upload one of: ${ACCEPTED_EXTENSIONS.join(", ")}`,
      );
      return;
    }

    setIsUploading(true);
    setMessages((prev) => [
      ...prev,
      {
        role: "system",
        content: `Uploading "${file.name}"...`,
        isSystem: true,
      },
    ]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setDocumentId(response.data.document_id);
      setDocumentName(response.data.filename);

      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          isSystem: true,
          content: `"${response.data.filename}" is ready. Ask anything about it below.`,
        },
      ]);

      if (pendingQuestionRef.current) {
        const queued = pendingQuestionRef.current;
        pendingQuestionRef.current = null;
        sendMessage(queued, response.data.document_id);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Upload failed. Please check the file and try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar relative">
      {/* Breadcrumb — hidden on mobile */}
      <div className="hidden md:flex items-center gap-1.5 px-4 sm:px-6 h-12 shrink-0 text-sm">
        <span className="text-ink-faint">Inquira</span>
        <span className="text-ink-faint">/</span>
        <span className="text-ink font-medium">Chat</span>
      </div>

      {messages.length === 0 ? (
        <EmptyState
          onSuggestionClick={(s) => {
            if (documentId) {
              sendMessage(s);
            } else {
              pendingQuestionRef.current = s;
              fileInputRef.current?.click();
            }
          }}
          documentName={documentName}
          onUploadClick={() => fileInputRef.current?.click()}
          isUploading={isUploading}
        />
      ) : (
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-40">
            {messages.map((m, i) => (
              <MessageBubble
                key={i}
                role={m.role}
                content={m.content}
                isError={m.isError}
                isSystem={m.isSystem}
                animate={m.animate}
                onTick={() => {
                  if (!userScrolledUpRef.current) scrollToBottom(true);
                }}
              />
            ))}

            {isLoading && (
              <div className="flex gap-2.5 sm:gap-3 mb-5">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-accent text-white flex items-center justify-center shrink-0 mt-0.5">
                  <InquiraLogo size={15} light />
                </div>
                <div className="bg-surface border border-border rounded-2xl rounded-tl-sm px-4 py-2.5">
                  <TypingIndicator />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files[0])}
      />

      {/* Floating input bar */}
      <div
        className={`
          ${messages.length === 0 ? "px-4 sm:px-6 pb-6 sm:pb-8" : "absolute bottom-0 left-0 right-0 pb-4 sm:pb-6 pt-4 bg-gradient-to-t from-surface via-surface/95 to-transparent"}
        `}
      >
        <form
          onSubmit={handleSubmit}
          className="
            max-w-3xl mx-auto
            bg-surface border border-border-strong rounded-2xl
            shadow-float
            px-3 py-2.5
            flex flex-col gap-2
            focus-within:border-accent/40
            transition-colors
          "
        >
          <div className="flex items-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="
                shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                text-ink-muted hover:bg-black/5 hover:text-ink
                transition-colors mb-0.5 disabled:opacity-50 cursor-pointer
              "
              aria-label="Attach a file"
              title={documentName ? "Upload a different file" : "Attach a file"}
            >
              {isUploading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
            </button>

            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleTextareaInput}
              onKeyDown={handleKeyDown}
              placeholder={
                documentName
                  ? `Ask about "${documentName}"...`
                  : "Upload a file, then ask a question..."
              }
              rows={1}
              className="
                flex-1 resize-none bg-transparent
                text-[15px] text-ink placeholder:text-ink-faint
                focus:outline-none
                max-h-[200px] py-1.5 px-1.5
              "
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`
                shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                transition-colors
                ${
                  input.trim() && !isLoading
                    ? "bg-accent text-white hover:bg-accent-hover cursor-pointer"
                    : "bg-border text-ink-faint cursor-not-allowed"
                }
              `}
              aria-label="Send message"
            >
              {isLoading ? (
                <Square size={13} fill="currentColor" />
              ) : (
                <ArrowUp size={17} />
              )}
            </button>
          </div>
        </form>

        {messages.length > 0 && (
          <p className="text-center text-[11px] text-ink-faint mt-2.5 px-4">
            Answers are generated from the uploaded document and may be
            incomplete.
          </p>
        )}
      </div>
    </div>
  );
}

export default ChatPage;

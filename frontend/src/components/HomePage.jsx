import { useEffect, useRef, useState } from "react";
import {
  FileText,
  MessageSquare,
  BarChart2,
  Sparkles,
  ArrowRight,
  Upload,
  Zap,
  Shield,
  ClipboardCheck,
} from "lucide-react";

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

const HERO_LAST_DELAY = 340;
const HERO_DURATION = 700;
const SCROLL_READY_DELAY = HERO_LAST_DELAY + HERO_DURATION;

function HeroFadeIn({ children, delay = 0, style = {}, className = "" }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60 + delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0px)" : "translateY(22px)",
        transition:
          "opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1)",
        transitionDelay: `${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function useFadeIn(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const ready = useRef(false);

  useEffect(() => {
    const gate = setTimeout(() => {
      ready.current = true;
    }, SCROLL_READY_DELAY);
    return () => clearTimeout(gate);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && ready.current) {
          setVisible(true);
          obs.disconnect();
        } else if (entry.isIntersecting && !ready.current) {
          const retry = setTimeout(() => {
            if (entry.isIntersecting) setVisible(true);
          }, SCROLL_READY_DELAY + 50);
          return () => clearTimeout(retry);
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return [ref, visible];
}

function FadeIn({ children, delay = 0, threshold = 0.1, className = "" }) {
  const [ref, visible] = useFadeIn(threshold);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0px)" : "translateY(28px)",
        transition: `opacity 0.65s cubic-bezier(0.22,1,0.36,1) ${delay}ms,
                     transform 0.65s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function BottomFade() {
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(72rem, 100vw)",
        height: "80px",
        background:
          "linear-gradient(to bottom, transparent 0%, rgba(250,249,245,0.5) 80%, rgba(250,249,245,0.88) 100%, #FAF9F5 100%)",
        pointerEvents: "none",
        zIndex: 40,
      }}
    />
  );
}

const features = [
  {
    icon: MessageSquare,
    title: "Chat with any document",
    body: "Ask questions about your file and get clear answers based on what's actually written in it — not guesses.",
  },
  {
    icon: FileText,
    title: "Instant summaries",
    body: "Get a clean overview, key points, and conclusions in seconds — no matter how long the document is.",
  },
  {
    icon: BarChart2,
    title: "Deep research analysis",
    body: "Get a clear breakdown of any research paper's findings, methods, and conclusions — saving you hours of reading.",
  },
  {
    icon: ClipboardCheck,
    title: "ATS Resume Analyzer",
    body: "Upload your resume and get an instant score, missing keywords, and tips to help it pass automated screening.",
  },
];

const steps = [
  {
    icon: Upload,
    label: "Upload",
    detail: "PDF, DOCX, PPTX, CSV, or TXT — just drag it in.",
  },
  {
    icon: Zap,
    label: "Process",
    detail: "Your file is read and prepared in just a few seconds.",
  },
  {
    icon: Sparkles,
    label: "Explore",
    detail: "Chat, get a summary, analyze it deeply, or check your resume.",
  },
];

const brandText = { fontFamily: "'Ubuntu', sans-serif", fontWeight: 400 };

export default function HomePage({ onExplore }) {
  return (
    <div
      style={{
        fontFamily: "'Geist', 'Inter', system-ui, sans-serif",
        backgroundColor: "#FAF9F5",
      }}
      className="min-h-screen text-[#1A1917] overflow-x-hidden"
    >
      <BottomFade />

      {/* ── NAV ── */}
      <nav
        className="sticky top-0 z-50 border-b border-[#E8E6DF]"
        style={{ backgroundColor: "#FAF9F5" }}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex items-center justify-between h-16">
          <button
            onClick={onExplore}
            className="flex items-center gap-1 select-none cursor-pointer"
            aria-label="Inquira home"
          >
            <InquiraLogo size={30} />
            <span
              className="text-[24px] tracking-tight text-[#1A1917]"
              style={brandText}
            >
              Inquira
            </span>
          </button>
          <button
            onClick={onExplore}
            className="inline-flex items-center gap-2 text-white text-sm font-semibold
                       px-4 py-2 rounded-xl transition-all shadow-sm hover:shadow-md active:scale-95 cursor-pointer"
            style={{ backgroundColor: "#1A1917" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#2d2b28")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#1A1917")
            }
          >
            Open app <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        className="relative flex flex-col items-center justify-center text-center px-5"
        style={{
          minHeight: "calc(100vh - 65px - 120px)",
          paddingTop: "5rem",
          paddingBottom: "4rem",
          backgroundColor: "#FAF9F5",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(760px, 130vw)",
            height: "min(460px, 75vw)",
            background:
              "radial-gradient(ellipse at 50% 35%, rgba(201,100,66,0.13) 0%, rgba(201,100,66,0.04) 55%, transparent 75%)",
            pointerEvents: "none",
          }}
        />

        <HeroFadeIn delay={0}>
          <div
            className="inline-flex items-center gap-2 border text-xs font-medium rounded-full px-3.5 py-1.5 mb-7 shadow-sm bg-white"
            style={{ borderColor: "#E2CFCA", color: "#C96442" }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: "#C96442" }}
            />
            AI tools for documents and resumes
          </div>
        </HeroFadeIn>

        <HeroFadeIn delay={120}>
          <h1
            className="font-bold leading-[1.07] tracking-[-0.03em] max-w-[17ch] mb-5"
            style={{ fontSize: "clamp(2rem, 5.5vw, 3.75rem)" }}
          >
            Every document,
            <br />
            <span style={{ color: "#C96442" }}>fully understood.</span>
          </h1>
        </HeroFadeIn>

        <HeroFadeIn delay={220}>
          <p
            className="text-[#6B6963] max-w-[46ch] leading-relaxed mb-9"
            style={{ fontSize: "clamp(1rem, 2vw, 1.15rem)" }}
          >
            Upload any file and ask it questions, get an easy-to-read summary,
            run a deep analysis, or check how well your resume performs — all
            based on exactly what's in your document.
          </p>
        </HeroFadeIn>

        <HeroFadeIn delay={340}>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={onExplore}
              className="inline-flex items-center gap-2 text-white font-semibold px-6 py-3 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
              style={{ fontSize: "15px", backgroundColor: "#C96442" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#b5583a")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#C96442")
              }
            >
              Explore the app <ArrowRight size={16} />
            </button>
            <button
              onClick={onExplore}
              className="inline-flex items-center gap-2 bg-white border font-medium px-6 py-3 rounded-xl transition-all cursor-pointer"
              style={{
                fontSize: "15px",
                color: "#1A1917",
                borderColor: "#DDD9D1",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(201,100,66,0.45)";
                e.currentTarget.style.backgroundColor = "#FDF6F3";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#DDD9D1";
                e.currentTarget.style.backgroundColor = "#ffffff";
              }}
            >
              Upload a document
            </button>
          </div>
        </HeroFadeIn>
      </section>

      {/* ── FEATURES ── */}
      <section
        className="max-w-6xl mx-auto px-5 sm:px-8"
        style={{ paddingTop: "0rem", paddingBottom: "clamp(3rem, 6vw, 5rem)" }}
      >
        <FadeIn threshold={0.08}>
          <div className="mb-10 text-center" style={{ paddingTop: "2.5rem" }}>
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-3"
              style={{ color: "#C96442" }}
            >
              What you can do
            </p>
            <h2
              className="font-bold tracking-tight"
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.4rem)" }}
            >
              Four tools, one upload.
            </h2>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ icon: Icon, title, body }, i) => (
            <FadeIn key={title} delay={i * 90} threshold={0.08}>
              <div
                className="bg-white border rounded-2xl p-6 transition-all h-full cursor-pointer"
                style={{ borderColor: "#E8E6DF" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(201,100,66,0.3)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 20px rgba(0,0,0,0.07)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#E8E6DF";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: "#FDF0EB" }}
                >
                  <Icon size={18} style={{ color: "#C96442" }} />
                </div>
                <h3 className="font-semibold text-[15px] mb-2">{title}</h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "#6B6963" }}
                >
                  {body}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section
        className="border-y"
        style={{ backgroundColor: "#F4F3EE", borderColor: "#E3E0D9" }}
      >
        <div
          className="max-w-6xl mx-auto px-5 sm:px-8"
          style={{
            paddingTop: "clamp(3rem, 6vw, 5rem)",
            paddingBottom: "clamp(3rem, 6vw, 5rem)",
          }}
        >
          <FadeIn threshold={0.08}>
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-3 text-center"
              style={{ color: "#C96442" }}
            >
              How it works
            </p>
            <h2
              className="font-bold tracking-tight text-center mb-12"
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.4rem)" }}
            >
              From file to insight in seconds.
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative">
            <div
              aria-hidden
              className="hidden sm:block absolute h-px"
              style={{
                top: "24px",
                left: "calc(16.67% + 1.5rem)",
                right: "calc(16.67% + 1.5rem)",
                backgroundColor: "#DEDAD2",
              }}
            />
            {steps.map(({ icon: Icon, label, detail }, i) => (
              <FadeIn key={label} delay={i * 110} threshold={0.08}>
                <div className="flex flex-col items-center text-center relative">
                  <div
                    className="w-12 h-12 rounded-2xl bg-white border flex items-center justify-center mb-4 shadow-sm z-10"
                    style={{ borderColor: "#E3E0D9" }}
                  >
                    <Icon size={20} style={{ color: "#C96442" }} />
                  </div>
                  <p className="font-semibold text-[15px] mb-1.5">{label}</p>
                  <p
                    className="text-sm leading-relaxed max-w-[22ch]"
                    style={{ color: "#6B6963" }}
                  >
                    {detail}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: Shield,
              label: "Accurate, no guesswork",
              sub: "Every answer comes straight from your document — nothing made up.",
            },
            {
              icon: Zap,
              label: "Fast, even on long files",
              sub: "Get results quickly no matter how long your document is.",
            },
            {
              icon: FileText,
              label: "Five file formats",
              sub: "PDF, DOCX, PPTX, CSV, and TXT all work out of the box.",
            },
            {
              icon: ClipboardCheck,
              label: "Resume screening, simplified",
              sub: "See your ATS score, missing keywords, and how to fix them — instantly.",
            },
          ].map(({ icon: Icon, label, sub }, i) => (
            <FadeIn key={label} delay={i * 80} threshold={0.08}>
              <div className="flex gap-4 items-start">
                <div
                  className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center mt-0.5"
                  style={{ backgroundColor: "#FDF0EB" }}
                >
                  <Icon size={16} style={{ color: "#C96442" }} />
                </div>
                <div>
                  <p className="font-semibold text-[14px] mb-1">{label}</p>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "#6B6963" }}
                  >
                    {sub}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="px-5 sm:px-8 pb-20 sm:pb-24">
        <FadeIn threshold={0.08}>
          <div
            className="max-w-3xl mx-auto rounded-3xl text-center px-8 py-12 sm:py-16 relative overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, #1A1917 0%, #2E2C29 60%, #3D2318 100%)",
            }}
          >
            <div
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "radial-gradient(ellipse at 60% 30%, rgba(201,100,66,0.25) 0%, transparent 65%)",
              }}
            />
            <div className="relative z-10">
              <div className="flex justify-center mb-6">
                <InquiraLogo size={44} light />
              </div>
              <h2
                className="font-bold tracking-tight text-white mb-4 leading-tight"
                style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)" }}
              >
                Ready to get started?
              </h2>
              <p
                className="text-[15px] mb-8 max-w-[38ch] mx-auto leading-relaxed"
                style={{ color: "#A8A49E" }}
              >
                Upload your first document and get answers, a summary, a deep
                analysis, or your resume score — all in under a minute.
              </p>
              <button
                onClick={onExplore}
                className="inline-flex items-center gap-2 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                style={{ fontSize: "15px", backgroundColor: "#C96442" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#b5583a")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "#C96442")
                }
              >
                Explore Inquira <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="border-t"
        style={{ borderColor: "#E3E0D9", backgroundColor: "#FAF9F5" }}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onExplore}
            className="flex items-center gap-1 select-none cursor-pointer"
            aria-label="Inquira home"
          >
            <InquiraLogo size={30} />
            <span
              className="text-[24px] tracking-tight text-[#1A1917]"
              style={brandText}
            >
              Inquira
            </span>
          </button>
          <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-4 text-center">
            <span className="text-sm" style={{ color: "#8C8880" }}>
              Developed by{" "}
              <span className="font-semibold text-[#1A1917]">Tharun</span>
            </span>
            <span
              className="hidden sm:block w-px h-3 self-center"
              style={{ backgroundColor: "#D5D1CA" }}
            />
            <span className="text-sm" style={{ color: "#8C8880" }}>
              © {new Date().getFullYear()} Inquira. All rights reserved.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

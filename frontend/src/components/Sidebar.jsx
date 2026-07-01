import { useState } from "react";
import { createPortal } from "react-dom";
import {
  FileText,
  MessageSquare,
  FlaskConical,
  ClipboardCheck,
} from "lucide-react";

function InquiraLogo({ size = 22, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="44" y="110" width="26" height="60" rx="13" fill="#8C4427" />
      <rect x="87" y="80" width="26" height="90" rx="13" fill="#C96442" />
      <rect x="130" y="50" width="26" height="120" rx="13" fill="#C96442" />
      <circle cx="143" cy="34" r="11" fill="#E0855B" />
    </svg>
  );
}

function MenuIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="2" y="4.5" width="16" height="2" rx="1" fill="currentColor" />
      <rect x="2" y="9" width="10" height="2" rx="1" fill="currentColor" />
      <rect x="2" y="13.5" width="13" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

function Tooltip({ label, show, children }) {
  const [coords, setCoords] = useState(null);

  const handleEnter = (e) => {
    if (!show) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({ top: rect.top + rect.height / 2, left: rect.right + 8 });
  };

  return (
    <span
      className="relative block w-full"
      onMouseEnter={handleEnter}
      onMouseLeave={() => setCoords(null)}
    >
      {children}
      {show &&
        coords &&
        createPortal(
          <div
            style={{
              top: coords.top,
              left: coords.left,
              transform: "translateY(-50%)",
            }}
            className="
            fixed
            bg-sidebar text-ink text-xs font-medium
            border border-border
            px-2.5 py-1.5 rounded-md whitespace-nowrap
            shadow-float z-[60] pointer-events-none
          "
          >
            {label}
            <div
              className="
              absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2
              w-1.5 h-1.5 bg-sidebar border-l border-b border-border
              rotate-45
            "
            />
          </div>,
          document.body,
        )}
    </span>
  );
}

function Sidebar({ isOpen, setIsOpen, currentView, setCurrentView }) {
  const navItems = [
    { id: "chat", label: "Chat", icon: MessageSquare },
    { id: "summarizer", label: "Summarizer", icon: FileText },
    { id: "analyzer", label: "Research Analyzer", icon: FlaskConical },
    { id: "ats", label: "ATS Analyzer", icon: ClipboardCheck },
  ];

  const handleNavClick = (id) => {
    setCurrentView(id);
    if (window.innerWidth < 768) setIsOpen(false);
  };

  const handleLogoClick = () => {
    setCurrentView("home");
    if (window.innerWidth < 768) setIsOpen(false);
  };

  const isCollapsedRail = !isOpen;

  return (
    <>
      <div
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
        className={`
          fixed inset-0 bg-black/30 z-30 md:hidden
          transition-opacity duration-300 ease-in-out
          ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
        `}
      />

      <aside
        style={{ willChange: "transform" }}
        className={`
          bg-sidebar border-border shadow-soft
          flex flex-col shrink-0

          fixed md:relative
          inset-y-0 left-0 md:inset-y-auto
          z-40

          h-screen md:h-[calc(100vh-1.5rem)]
          md:my-3 md:ml-3

          border-r md:border md:rounded-2xl

          w-64

          transition-transform duration-300 ease-in-out
          md:transition-[transform,width] md:duration-300 md:ease-in-out

          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          ${isCollapsedRail ? "md:w-[68px]" : "md:w-64"}

          overflow-hidden
        `}
      >
        {/* Top bar */}
        <div
          className={`flex items-center h-14 px-3 shrink-0 ${isCollapsedRail ? "justify-center" : "justify-between"}`}
        >
          {!isCollapsedRail && (
            <button
              onClick={handleLogoClick}
              className="flex items-center gap-1.5 overflow-hidden rounded-lg  px-1.5 py-1 -mx-1.5 transition-colors cursor-pointer"
              aria-label="Go to home"
            >
              <InquiraLogo size={22} className="shrink-0" />
              <span
                className="text-[18px] text-ink tracking-tight truncate"
                style={{ fontFamily: "'Ubuntu', sans-serif", fontWeight: 400 }}
              >
                Inquira
              </span>
            </button>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg text-ink-muted hover:bg-black/5 hover:text-ink transition-colors shrink-0 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <MenuIcon />
          </button>
        </div>

        <nav className="flex-1 px-3 mt-3 space-y-0.5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = currentView === id;
            return (
              <Tooltip key={id} label={label} show={isCollapsedRail}>
                <button
                  onClick={() => handleNavClick(id)}
                  className={`
                    group flex items-center gap-3 w-full rounded-lg
                    text-sm transition-colors cursor-pointer
                    ${isCollapsedRail ? "p-2.5 justify-center" : "px-2.5 py-2"}
                    ${
                      active
                        ? "bg-accent-soft text-accent-hover font-medium"
                        : "text-ink-muted hover:bg-black/5 hover:text-ink"
                    }
                  `}
                >
                  <Icon
                    size={18}
                    className={`shrink-0 ${active ? "text-accent" : "text-ink-faint group-hover:text-ink-muted"}`}
                  />
                  {!isCollapsedRail && (
                    <span className="truncate">{label}</span>
                  )}
                </button>
              </Tooltip>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;

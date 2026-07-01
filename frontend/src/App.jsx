import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import ChatPage from "./components/ChatPage";
import SummarizerPage from "./components/SummarizerPage";
import AnalyzerPage from "./components/AnalyzerPage";
import ATSPage from "./components/ATSPage";
import HomePage from "./components/HomePage";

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

const VIEW_LABELS = {
  chat: "Chat",
  summarizer: "Summarizer",
  analyzer: "Analyzer",
  ats: "ATS Analyzer",
};
const APP_VIEWS = ["chat", "summarizer", "analyzer", "ats"];
const SESSION_KEY = "inquira_view";

function App() {
  const [currentView, setCurrentView] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved && APP_VIEWS.includes(saved)) return saved;
    } catch (_) {}
    return "home";
  });

  const navigateTo = (view) => {
    try {
      sessionStorage.setItem(SESSION_KEY, view);
    } catch (_) {}
    setCurrentView(view);
  };

  const [isOpen, setIsOpen] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  );

  useEffect(() => {
    if (APP_VIEWS.includes(currentView)) {
      window.history.replaceState({ view: "home" }, "");
      window.history.pushState({ view: "app" }, "");
    } else {
      window.history.replaceState({ view: "home" }, "");
    }

    const handlePop = (e) => {
      if ((e.state?.view ?? "home") === "home") {
        navigateTo("home");
      }
    };

    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExplore = () => {
    window.history.pushState({ view: "app" }, "");
    navigateTo("chat");
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsOpen(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (currentView === "home") {
    return <HomePage onExplore={handleExplore} />;
  }

  return (
    <div className="flex h-screen bg-paper font-sans overflow-hidden">
      <Sidebar
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        currentView={currentView}
        setCurrentView={navigateTo}
      />

      <main className="flex-1 overflow-hidden flex flex-col min-w-0">
        <div
          className={`
            md:hidden flex items-center px-4 bg-paper shrink-0
            transition-[height,opacity] duration-200 ease-in-out overflow-hidden
            ${isOpen ? "h-0 opacity-0" : "h-14 opacity-100"}
          `}
        >
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 -ml-2 rounded-lg text-ink-muted hover:bg-black/5 hover:text-ink transition-colors"
            aria-label="Open menu"
            tabIndex={isOpen ? -1 : 0}
          >
            <MenuIcon />
          </button>
          <span className="ml-2 text-sm whitespace-nowrap">
            <span className="text-ink-faint">Inquira</span>
            <span className="text-ink-faint mx-1">/</span>
            <span className="text-ink font-medium">
              {VIEW_LABELS[currentView] ?? currentView}
            </span>
          </span>
        </div>

        <div className="flex-1 overflow-hidden md:p-3">
          <div className="h-full md:bg-surface md:border md:border-border md:rounded-2xl md:shadow-soft overflow-hidden">
            {currentView === "chat" && <ChatPage />}
            {currentView === "summarizer" && <SummarizerPage />}
            {currentView === "analyzer" && <AnalyzerPage />}
            {currentView === "ats" && <ATSPage />}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

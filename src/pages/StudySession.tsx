import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Headphones, Layers, Zap, Map, Target,
  Eye, Brain, TrendingUp, CheckCircle2, Timer, Lightbulb,
} from "lucide-react";
import { Header } from "../components/Header";
import { HistorySidebar } from "../components/HistorySidebar";
import { ReadingRuler } from "../components/ReadingRuler";
import { ActionPlan } from "../components/ActionPlan";
import { FocusTimer } from "../components/FocusTimer";
import { QuizInline } from "../components/QuizInline";
import { FlashcardMode } from "../components/FlashcardMode";
import { MindMap } from "../components/MindMap";
import { ResultsTabs, SummaryView, KeyTermsView, AudioView, type SummaryResult } from "../components/ResultsTabs";
import { StudyChat } from "../components/StudyChat";
import { LoadingState } from "../components/LoadingState";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

const SESSION_STORAGE_KEY = "current-study-session";

interface StoredSession {
  historyCurrentId?: string;
  originalWordCount: number;
  result: SummaryResult;
}

// All possible views the user can navigate to from the left bar
type ActiveView =
  | "summary"
  | "keyterms"
  | "audio"
  | "flashcards"
  | "quiz"
  | "mindmap"
  | "focus";

function getMindmapPreviewBranches(mindmapData?: string) {
  if (!mindmapData) return [];
  return mindmapData
    .split(/\r?\n/)
    .map((line) => ({ raw: line, trimmed: line.trim() }))
    .filter((line) => line.trimmed && line.trimmed !== "mindmap")
    .filter((line) => (line.raw.match(/^ */)?.[0].length ?? 0) === 4)
    .map((line) =>
      line.trimmed.replace(/^root\(\(/i,"").replace(/^\(\(/,"").replace(/\)\)$/,"").trim()
    ).slice(0, 6);
}

const NAV_ITEMS: {
  id: ActiveView;
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  color: string;
  activeBg: string;
  activeBorder: string;
}[] = [
  {
    id: "summary",
    icon: <BookOpen className="w-4 h-4" />,
    label: "Summary",
    sublabel: "AI smart notes",
    color: "text-primary",
    activeBg: "bg-primary/15",
    activeBorder: "border-primary/40",
  },
  {
    id: "keyterms",
    icon: <Brain className="w-4 h-4" />,
    label: "Key Terms",
    sublabel: "Concepts glossary",
    color: "text-amber-400",
    activeBg: "bg-amber-500/15",
    activeBorder: "border-amber-500/40",
  },
  {
    id: "audio",
    icon: <Headphones className="w-4 h-4" />,
    label: "Listen",
    sublabel: "Text-to-speech",
    color: "text-cyan-400",
    activeBg: "bg-cyan-500/15",
    activeBorder: "border-cyan-500/40",
  },
  {
    id: "flashcards",
    icon: <Layers className="w-4 h-4" />,
    label: "Flashcards",
    sublabel: "Active recall",
    color: "text-violet-400",
    activeBg: "bg-violet-500/15",
    activeBorder: "border-violet-500/40",
  },
  {
    id: "quiz",
    icon: <Zap className="w-4 h-4" />,
    label: "Quiz",
    sublabel: "Gamified test",
    color: "text-rose-400",
    activeBg: "bg-rose-500/15",
    activeBorder: "border-rose-500/40",
  },
  {
    id: "mindmap",
    icon: <Map className="w-4 h-4" />,
    label: "Mind Map",
    sublabel: "Visual learning",
    color: "text-amber-400",
    activeBg: "bg-amber-500/15",
    activeBorder: "border-amber-500/40",
  },
  {
    id: "focus",
    icon: <Target className="w-4 h-4" />,
    label: "Focus",
    sublabel: "ADHD tools",
    color: "text-emerald-400",
    activeBg: "bg-emerald-500/15",
    activeBorder: "border-emerald-500/40",
  },
];

// Map each view to its ActionPlan "activeView" prop type
function toActionView(v: ActiveView) {
  if (v === "summary" || v === "keyterms" || v === "audio") return "study" as const;
  if (v === "flashcards" || v === "quiz") return "practice" as const;
  if (v === "mindmap") return "visuals" as const;
  return "focus" as const;
}

export default function StudySession() {
  const navigate = useNavigate();
  const { theme, setTheme, resolvedTheme } = useTheme();

  const [session, setSession] = useState<StoredSession | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!saved) return null;
    try { return JSON.parse(saved) as StoredSession; }
    catch { sessionStorage.removeItem(SESSION_STORAGE_KEY); return null; }
  });
  const [isSessionResolved, setIsSessionResolved] = useState(typeof window === "undefined" ? false : true);
  const [isMindmapLoading, setIsMindmapLoading] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>("summary");
  const [mindmapRequestedFor, setMindmapRequestedFor] = useState("");
  const [dyslexicFont, setDyslexicFont] = useState(false);
  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [expandMindmap, setExpandMindmap] = useState(false);

  const darkMode = (resolvedTheme ?? theme) === "dark";
  const fontScaleClass = { normal: "", large: "text-[1.04rem]", xlarge: "text-[1.08rem]" }[fontSize];
  const voiceSupported = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    if (session) { setIsSessionResolved(true); return; }
    const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!saved) { setIsSessionResolved(true); navigate("/", { replace: true }); return; }
    try { setSession(JSON.parse(saved) as StoredSession); setIsSessionResolved(true); }
    catch { sessionStorage.removeItem(SESSION_STORAGE_KEY); setIsSessionResolved(true); navigate("/", { replace: true }); }
  }, [navigate, session]);

  useEffect(() => {
    if (!session) return;
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  useEffect(() => {
    const fetchMindmap = async () => {
      if (!session?.result || session.result.mindmapData || isMindmapLoading || mindmapRequestedFor === session.result.summary) return;
      setIsMindmapLoading(true);
      setMindmapRequestedFor(session.result.summary);
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/mindmap`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ summary: session.result.summary }),
        });
        if (!response.ok) throw new Error("Failed");
        const data = await response.json();
        const mindmapData = data.mindmapData || data.mindmap || "";
        if (!mindmapData) return;
        setSession((prev) => prev ? { ...prev, result: { ...prev.result, mindmapData } } : prev);
        if (session.historyCurrentId) {
          const savedHistory = localStorage.getItem("study-history");
          if (savedHistory) {
            try {
              const history = JSON.parse(savedHistory) as Array<{ id: string; result: SummaryResult }>;
              localStorage.setItem("study-history", JSON.stringify(
                history.map((item) => item.id === session.historyCurrentId
                  ? { ...item, result: { ...item.result, mindmapData } } : item)
              ));
              window.dispatchEvent(new Event("storage-update"));
            } catch { /* ignore */ }
          }
        }
      } catch (e) { console.error(e); }
      finally { setIsMindmapLoading(false); }
    };
    void fetchMindmap();
  }, [isMindmapLoading, mindmapRequestedFor, session]);

  const previewBranches = useMemo(() => getMindmapPreviewBranches(session?.result.mindmapData), [session?.result.mindmapData]);

  if (!isSessionResolved || !session) {
    return <div className="w-full bg-background pt-20"><div className="max-w-4xl mx-auto px-6 py-10"><LoadingState /></div></div>;
  }

  const handleReset = () => { sessionStorage.removeItem(SESSION_STORAGE_KEY); navigate("/"); };

  const reductionPercent = Math.max(0, Math.min(100,
    Math.round((1 - session.result.wordCount / Math.max(1, session.originalWordCount)) * 100)));
  const readingTimeMin = Math.max(1, Math.ceil(session.result.summary.trim().split(/\s+/).length / 200));

  const diffColor: Record<string, string> = {
    beginner:     "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
    intermediate: "bg-amber-500/10   border-amber-500/30   text-amber-400",
    advanced:     "bg-red-500/10     border-red-500/30     text-red-400",
  };

  return (
    <div className={`relative w-full h-screen flex flex-col overflow-hidden transition-colors duration-700
      ${dyslexicFont ? "font-dyslexic" : ""} ${fontScaleClass} bg-background`}>

      {/* Ambient blobs */}
      <div className={`fixed inset-0 pointer-events-none z-0 ${focusMode ? "opacity-5" : "opacity-100"}`}>
        <div className="absolute -top-32 -left-24 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[130px]" />
        <div className="absolute -bottom-32 -right-24 w-[500px] h-[500px] bg-accent/8 rounded-full blur-[130px]" />
      </div>

      <Header onReset={handleReset} hasResult onOpenVault={() => setIsVaultOpen(true)}
        showRuler={focusMode} setShowRuler={setFocusMode}
        dyslexicFont={dyslexicFont} setDyslexicFont={setDyslexicFont}
        fontSize={fontSize} setFontSize={setFontSize}
        darkMode={darkMode} setDarkMode={(v) => setTheme(v ? "dark" : "light")} />

      <HistorySidebar currentId={session.historyCurrentId} isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        onSelect={(item) => {
          setSession({ historyCurrentId: item.id, originalWordCount: item.originalText.split(/\s+/).length, result: item.result });
          setActiveView("summary");
        }} />

      {/* ── 3-column shell ── */}
      <div className="flex flex-1 min-h-0 relative z-10">

        {/* ══ LEFT NAV — feature launcher ══ */}
        <aside className="w-[160px] shrink-0 flex flex-col border-r border-white/8 px-3 py-4 gap-2">

          {/* Feature nav buttons */}
          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">Features</p>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button key={item.id} onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all border
                    ${isActive
                      ? `${item.activeBg} ${item.activeBorder} shadow-sm`
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-white/5"}`}>
                  <span className={`shrink-0 ${isActive ? item.color : "text-muted-foreground"}`}>{item.icon}</span>
                  <div className="min-w-0">
                    <p className={`text-xs font-black leading-tight ${isActive ? "text-foreground" : ""}`}>{item.label}</p>
                    <p className="text-[10px] text-muted-foreground leading-none mt-0.5">{item.sublabel}</p>
                  </div>
                  {isActive && <div className={`w-1.5 h-1.5 rounded-full ml-auto shrink-0 ${item.color.replace("text-","bg-")}`} />}
                </button>
              );
            })}
          </nav>

          <div className="flex-1" />

          {/* Chat at bottom */}
          <StudyChat
            context={session.result.summary}
            open={isChatOpen}
            onOpenChange={setIsChatOpen}
          />
        </aside>

        {/* ══ CENTER — content area ══ */}
        <main data-focus-content className="flex-1 min-w-0 flex flex-col min-h-0 p-4 gap-3 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="flex-1 min-h-0 flex flex-col">

              {/* ── SUMMARY ── */}
              {activeView === "summary" && (
                <SummaryView result={session.result} originalWordCount={session.originalWordCount} />
              )}

              {/* ── KEY TERMS ── */}
              {activeView === "keyterms" && (
                <KeyTermsView result={session.result} originalWordCount={session.originalWordCount} />
              )}

              {/* ── AUDIO (listen) ── */}
              {activeView === "audio" && (
                <AudioView result={session.result} originalWordCount={session.originalWordCount} />
              )}

              {/* ── FLASHCARDS ── */}
              {activeView === "flashcards" && (
                <div className="glass-card rounded-2xl flex flex-col flex-1 min-h-0 overflow-hidden border border-violet-500/20">
                  <div className="flex items-center gap-3 px-5 py-3 border-b border-white/10 shrink-0 bg-violet-500/5">
                    <div className="p-2 rounded-xl bg-violet-500/15">
                      <Layers className="w-4 h-4 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-violet-400/60">Flashcards</p>
                      <p className="text-sm font-black leading-none">
                        {session.result.flashcards?.length ?? session.result.keyTerms.length} cards · Active recall
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6">
                    <FlashcardMode
                      keyTerms={session.result.keyTerms}
                      flashcards={session.result.flashcards}
                      onClose={() => setActiveView("summary")}
                    />
                  </div>
                </div>
              )}

              {/* ── QUIZ ── */}
              {activeView === "quiz" && (
                <div className="glass-card rounded-2xl flex flex-col flex-1 min-h-0 overflow-hidden border border-rose-500/20">
                  <div className="flex items-center gap-3 px-5 py-3 border-b border-white/10 shrink-0 bg-rose-500/5">
                    <div className="p-2 rounded-xl bg-rose-500/15">
                      <Zap className="w-4 h-4 text-rose-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-rose-400/60">Quiz</p>
                      <p className="text-sm font-black leading-none">Gamified · Multiple choice</p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6">
                    <QuizInline text={session.result.summary} />
                  </div>
                </div>
              )}

              {/* ── MIND MAP ── */}
              {activeView === "mindmap" && (
                <div className="glass-card rounded-2xl flex flex-col flex-1 min-h-0 overflow-hidden border border-amber-500/20">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0 bg-amber-500/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-amber-500/15">
                        <Map className="w-4 h-4 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-amber-400/60">Mind Map</p>
                        <p className="text-sm font-black leading-none">Visual concept tree</p>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => setExpandMindmap(true)}
                      disabled={!session.result.mindmapData}
                      className="h-7 px-2.5 rounded-lg text-[10px] font-bold gap-1">
                      <Eye className="w-3 h-3" />Expand
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden p-5">
                    {session.result.mindmapData
                      ? <MindMap mindmapData={session.result.mindmapData} />
                      : (
                        <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                          <Map className="w-14 h-14 text-muted-foreground/15" />
                          <div>
                            <p className="text-sm font-black text-muted-foreground">Generating your mind map…</p>
                            <p className="text-xs text-muted-foreground/60 mt-1">This runs automatically in the background</p>
                          </div>
                          <div className="flex gap-2">
                            {[0,1,2].map(i => (
                              <div key={i} className="w-2 h-2 rounded-full bg-amber-400/40 animate-bounce"
                                style={{ animationDelay: `${i * 0.15}s` }} />
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* ── FOCUS ── */}
              {activeView === "focus" && (
                <div className="flex flex-col flex-1 min-h-0 gap-4 overflow-y-auto pr-1">

                  {/* Focus Tools Grid - Each tool is a large prominent card */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">

                    {/* Pomodoro Timer Card */}
                    <div className="glass-card rounded-3xl p-5 border border-emerald-500/25 flex flex-col items-center gap-4 hover:border-emerald-500/40 transition-all">
                      <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                        <Timer className="w-8 h-8 text-emerald-500 dark:text-emerald-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400/75 mb-1">Pomodoro</p>
                        <p className="text-sm font-black">Focus Timer</p>
                      </div>
                      <div className="w-full">
                        <FocusTimer />
                      </div>
                    </div>

                    {/* Reading Ruler Card */}
                    <div className={`glass-card rounded-3xl p-5 border flex flex-col items-center gap-4 transition-all relative overflow-hidden
                      ${focusMode ? "border-emerald-500/50 bg-emerald-500/10" : "border-border/80 dark:border-white/10 hover:border-emerald-500/40"}`}>
                      {focusMode && (
                        <div className="absolute inset-0 bg-emerald-500/5" />
                      )}
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${focusMode ? "bg-emerald-500/25 border border-emerald-500/40" : "surface-subtle"}`}>
                        <Eye className={`w-8 h-8 ${focusMode ? "text-emerald-500 dark:text-emerald-400" : "text-muted-foreground"}`} />
                      </div>
                      <div className="text-center relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">Reading Ruler</p>
                        <p className="text-sm font-black">Focus Window</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFocusMode(!focusMode)}
                        className={`w-full h-12 rounded-xl font-black text-xs uppercase tracking-widest transition-all relative z-10
                          ${focusMode
                            ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/25"
                            : "surface-subtle text-foreground/80 hover:text-foreground hover:border-emerald-500/40"}`}
                      >
                        {focusMode ? "✓ Deactivate" : "Activate"}
                      </button>
                    </div>

                    {/* Dyslexic Font Card */}
                    <button
                      type="button"
                      onClick={() => setDyslexicFont(!dyslexicFont)}
                      className={`glass-card rounded-3xl p-5 border flex flex-col items-center gap-4 transition-all relative overflow-hidden
                        ${dyslexicFont ? "bg-amber-500/10 border-amber-500/40" : "border-border/80 dark:border-white/10 hover:border-amber-500/35"}`}
                    >
                      {dyslexicFont && (
                        <div className="absolute inset-0 bg-amber-500/5" />
                      )}
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${dyslexicFont ? "bg-amber-500/20 border border-amber-500/40" : "surface-subtle"}`}>
                        <Lightbulb className={`w-8 h-8 ${dyslexicFont ? "text-amber-500 dark:text-amber-400" : "text-muted-foreground"}`} />
                      </div>
                      <div className="text-center relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">Accessibility</p>
                        <p className="text-sm font-black">Dyslexic Font</p>
                      </div>
                      <div className={`w-12 h-7 rounded-full transition-all relative z-10 ${dyslexicFont ? "bg-amber-500" : "bg-muted-foreground/30 dark:bg-white/15"}`}>
                        <div className={`w-5 h-5 rounded-full bg-white top-1 transition-all ${dyslexicFont ? "translate-x-6" : "translate-x-1"}`} />
                      </div>
                    </button>

                    {/* AI Study Chat Card */}
                    <button
                      type="button"
                      onClick={() => setIsChatOpen((prev) => !prev)}
                      className={`glass-card rounded-3xl p-5 border flex flex-col items-center gap-4 transition-all relative overflow-hidden
                        ${isChatOpen ? "bg-primary/10 border-primary/40" : "border-border/80 dark:border-white/10 hover:border-primary/40 hover:bg-primary/5"}`}
                    >
                      {isChatOpen && (
                        <div className="absolute inset-0 bg-primary/5" />
                      )}
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isChatOpen ? "bg-primary/20 border border-primary/40" : "surface-subtle"}`}>
                        <Brain className={`w-8 h-8 ${isChatOpen ? "text-primary" : "text-rose-500 dark:text-rose-400"}`} />
                      </div>
                      <div className="text-center relative z-10">
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">AI Assistant</p>
                        <p className="text-sm font-black">Study Chat</p>
                      </div>
                      <span className={`text-xs font-bold uppercase tracking-wider relative z-10 ${isChatOpen ? "text-primary" : "text-muted-foreground"}`}>
                        {isChatOpen ? "Chat Open" : "Launch →"}
                      </span>
                    </button>

                  </div>

                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>

        {/* ══ RIGHT — session stats & guide ══ */}
        <aside className="w-[250px] shrink-0 flex flex-col border-l border-white/5 px-3 pt-3 pb-4 gap-3 bg-white/[0.02]">

          {/* Session Stats Card */}
          <div className="glass-card rounded-xl p-3 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Session</p>
              <span className={`text-[10px] font-black px-2 py-1 rounded-md border capitalize
                ${diffColor[session.result.difficulty_level] ?? "bg-white/5 border-white/10 text-muted-foreground"}`}>
                {session.result.difficulty_level}
              </span>
            </div>

            {/* Compression */}
            <div className="mb-2">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-muted-foreground/70">Compression</span>
                <span className="text-xs font-black text-primary">{reductionPercent}%</span>
              </div>
              <Progress value={reductionPercent} className="h-1 bg-white/10" />
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center">
                <p className="text-sm font-black text-cyan-400">{readingTimeMin}m</p>
                <p className="text-[10px] text-muted-foreground/60 uppercase">Read</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-black text-amber-400">{session.result.keyTerms.length}</p>
                <p className="text-[10px] text-muted-foreground/60 uppercase">Terms</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-black text-violet-400">{session.result.flashcards?.length ?? session.result.keyTerms.length}</p>
                <p className="text-[10px] text-muted-foreground/60 uppercase">Cards</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-black text-primary">{session.result.wordCount}</p>
                <p className="text-[10px] text-muted-foreground/60 uppercase">Words</p>
              </div>
            </div>
          </div>

          {/* Guide */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            <ActionPlan
              result={session.result}
              activeView={toActionView(activeView)}
              focusMode={focusMode}
              voiceSupported={voiceSupported}
            />
          </div>
        </aside>
      </div>

      {/* Expand mind map dialog */}
      <Dialog open={expandMindmap} onOpenChange={(o) => { if (!o) setExpandMindmap(false); }}>
        <DialogContent className="max-w-[98vw] h-[96vh] rounded-2xl border-white/10 bg-background p-0 overflow-hidden">
          <div className="flex h-full flex-col">
            <DialogHeader className="border-b border-white/10 bg-background/90 px-5 py-4 backdrop-blur-md">
              <DialogTitle className="font-black text-xl">Mind Map — Full View</DialogTitle>
              <DialogDescription>Click any branch to explore its detail nodes.</DialogDescription>
            </DialogHeader>
            <div className="flex-1 overflow-auto p-4">
              {session.result.mindmapData && (
                <MindMap mindmapData={session.result.mindmapData} mode="expanded" />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ReadingRuler isVisible={focusMode} />
    </div>
  );
}

function StatChip({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="rounded-lg surface-subtle px-2 py-1.5">
      <p className={`text-xs font-black leading-none truncate ${color}`}>{value}</p>
      <p className="text-[9px] uppercase tracking-wide text-muted-foreground font-bold mt-0.5">{label}</p>
    </div>
  );
}

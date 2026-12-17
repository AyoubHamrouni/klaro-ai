import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import {
  Sparkles,
  FileText,
  Link2,
  Brain,
  Headphones,
  Layers,
  Map,
  Target,
  BookOpen,
} from "lucide-react";
import { Header } from "../components/Header";
import { HistorySidebar } from "../components/HistorySidebar";
import { LoadingState } from "../components/LoadingState";
import { ReadingRuler } from "../components/ReadingRuler";
import { TextInput } from "../components/TextInput";
import type { SummaryResult } from "../components/ResultsTabs";
import { toast } from "@/hooks/use-toast";

const SESSION_STORAGE_KEY = "current-study-session";

const FEATURES = [
  {
    icon: <BookOpen className="w-5 h-5" />,
    title: "Smart Summaries",
    desc: "AI condenses any material into a clear, structured breakdown with key arguments and actionable takeaways.",
    color: { bg: "bg-primary/10", border: "border-primary/25", text: "text-primary", glow: "shadow-primary/20" },
    tag: "AI-Powered",
  },
  {
    icon: <Headphones className="w-5 h-5" />,
    title: "Text-to-Speech",
    desc: "Natural voice reads your summary aloud with synchronized word highlighting — perfect for dyslexic learners.",
    color: { bg: "bg-cyan-500/10", border: "border-cyan-500/25", text: "text-cyan-400", glow: "shadow-cyan-500/20" },
    tag: "Audio",
  },
  {
    icon: <Layers className="w-5 h-5" />,
    title: "Flashcards",
    desc: "High-yield Q&A pairs generated from your content. Flip through them for active recall and spaced repetition.",
    color: { bg: "bg-violet-500/10", border: "border-violet-500/25", text: "text-violet-400", glow: "shadow-violet-500/20" },
    tag: "Active Recall",
  },
  {
    icon: <Brain className="w-5 h-5" />,
    title: "Gamified Quizzes",
    desc: "Multiple-choice quizzes built strictly from your material. Track your score and reinforce what matters.",
    color: { bg: "bg-rose-500/10", border: "border-rose-500/25", text: "text-rose-400", glow: "shadow-rose-500/20" },
    tag: "Practice",
  },
  {
    icon: <Map className="w-5 h-5" />,
    title: "Mind Maps",
    desc: "Radial visual diagrams of your topic — center node with color-coded branches you can click to explore.",
    color: { bg: "bg-amber-500/10", border: "border-amber-500/25", text: "text-amber-400", glow: "shadow-amber-500/20" },
    tag: "Visual",
  },
  {
    icon: <Target className="w-5 h-5" />,
    title: "ADHD Focus Tools",
    desc: "Pomodoro timer, reading ruler, focus overlay, and distraction-free mode — all in one dedicated workspace.",
    color: { bg: "bg-emerald-500/10", border: "border-emerald-500/25", text: "text-emerald-400", glow: "shadow-emerald-500/20" },
    tag: "Accessibility",
  },
];

export default function Index() {
  const navigate = useNavigate();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [showRuler, setShowRuler] = useState(false);
  const [dyslexicFont, setDyslexicFont] = useState(false);
  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const darkMode = (resolvedTheme ?? theme) === "dark";
  const fontScaleClass = { normal: "", large: "text-[1.04rem]", xlarge: "text-[1.08rem]" }[fontSize];

  const handleSummarize = async (text: string) => {
    setIsLoading(true);
    setPendingPrompt(text);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "";
      const response = await fetch(`${apiUrl}/study-bundle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Study bundle generation failed");
      }
      const result = (await response.json()) as SummaryResult;
      const historyItem = { id: crypto.randomUUID(), timestamp: Date.now(), result, originalText: text };
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
        historyCurrentId: historyItem.id,
        originalWordCount: text.split(/\s+/).length,
        result,
      }));
      const saved = localStorage.getItem("study-history");
      const history = saved ? JSON.parse(saved) : [];
      localStorage.setItem("study-history", JSON.stringify([historyItem, ...history]));
      window.dispatchEvent(new Event("storage-update"));
      navigate("/study");
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to generate summary. Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setPendingPrompt("");
    }
  };

  return (
    <div className={`relative w-full min-h-screen flex flex-col overflow-hidden transition-colors duration-700
      ${dyslexicFont ? "font-dyslexic" : ""} ${fontScaleClass} bg-background`}>

      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div
          animate={{ x: mousePos.x - 280, y: mousePos.y - 280 }}
          transition={{ type: "spring", damping: 45, stiffness: 90, mass: 0.5 }}
          className="hidden md:block absolute w-[560px] h-[560px] bg-primary/[0.07] dark:bg-primary/[0.11] rounded-full blur-[140px]"
        />
        <div className="absolute -top-32 -left-24 w-[480px] h-[480px] bg-primary/[0.08] dark:bg-primary/[0.14] rounded-full blur-[130px]" />
        <div className="absolute -bottom-32 -right-24 w-[480px] h-[480px] bg-accent/[0.08] dark:bg-accent/[0.12] rounded-full blur-[130px]" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <Header
          hasResult={false}
          onOpenVault={() => setIsVaultOpen(true)}
          showRuler={showRuler} setShowRuler={setShowRuler}
          dyslexicFont={dyslexicFont} setDyslexicFont={setDyslexicFont}
          fontSize={fontSize} setFontSize={setFontSize}
          darkMode={darkMode} setDarkMode={(v) => setTheme(v ? "dark" : "light")}
          onReset={() => navigate("/")}
        />

        <HistorySidebar
          currentId={undefined}
          isOpen={isVaultOpen}
          onClose={() => setIsVaultOpen(false)}
          onSelect={(item) => {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
              historyCurrentId: item.id,
              originalWordCount: item.originalText.split(/\s+/).length,
              result: item.result,
            }));
            navigate("/study");
          }}
        />

        <main className="flex-1 flex flex-col px-4 md:px-8 pb-6 pt-4">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full gap-6">
                <div className="glass-card rounded-3xl p-8 w-full text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold uppercase tracking-widest text-primary mb-4">
                    <Sparkles className="w-3 h-3" />Analyzing
                  </div>
                  <h2 className="text-2xl font-black mb-2">Transforming your material…</h2>
                  <p className="text-sm text-muted-foreground">Building summaries, flashcards, mind map and quiz simultaneously.</p>
                  {pendingPrompt && (
                    <div className="mt-4 rounded-xl surface-subtle p-4 text-left">
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Source snippet</p>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{pendingPrompt}</p>
                    </div>
                  )}
                </div>
                <LoadingState />
              </motion.div>
            ) : (
              <motion.div key="landing"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col gap-5 max-w-4xl mx-auto w-full">

                {/* ── Hero headline — compact, centered ── */}
                <div className="text-center space-y-2 pt-2">
                  <motion.div
                    initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-black uppercase tracking-widest text-primary">
                    <Sparkles className="w-3 h-3 fill-primary/30" />
                    Neuro-Inclusive AI Learning
                  </motion.div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.05]">
                    Study smarter,{" "}
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                      not harder.
                    </span>
                  </h1>
                  <p className="text-sm text-muted-foreground max-w-xl mx-auto">
                    Paste text, upload a doc, or share a link — Klaro AI builds your full study workspace in seconds.
                  </p>
                </div>

                {/* ── THE INPUT — center stage, full width ── */}
                <div className="relative group w-full">
                  <div className="absolute -inset-2 bg-gradient-to-r from-primary/25 to-accent/25 rounded-[2.5rem] blur-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none" />
                  <TextInput onSubmit={handleSummarize} isLoading={isLoading} />
                </div>

                {/* ── Accepts badges ── */}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Accepts:</span>
                  {[
                    { icon: <FileText className="w-3 h-3" />, label: "PDF / DOCX / TXT" },
                    { icon: <Link2 className="w-3 h-3" />, label: "Wikipedia / arXiv / Medium" },
                    { icon: <Sparkles className="w-3 h-3" />, label: "Paste any text" },
                  ].map((f) => (
                    <span key={f.label} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold text-muted-foreground">
                      {f.icon}{f.label}
                    </span>
                  ))}
                </div>

                {/* ── Feature grid: 6 cards ── */}
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-white/10" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      What you get instantly
                    </p>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
                    {FEATURES.map((f, i) => (
                      <motion.div
                        key={f.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        onHoverStart={() => setHoveredFeature(i)}
                        onHoverEnd={() => setHoveredFeature(null)}
                        className={`glass-card rounded-2xl p-3.5 border cursor-default transition-all duration-300
                          ${f.color.border} ${hoveredFeature === i ? `shadow-lg ${f.color.glow} -translate-y-1` : ""}`}
                      >
                        <div className={`w-9 h-9 rounded-xl ${f.color.bg} border ${f.color.border} flex items-center justify-center mb-2.5 ${f.color.text}`}>
                          {f.icon}
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest ${f.color.text} opacity-60`}>
                          {f.tag}
                        </span>
                        <p className="text-xs font-black leading-tight mt-0.5">{f.title}</p>
                        <p className="text-[11px] text-muted-foreground leading-relaxed mt-1 line-clamp-2">{f.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <ReadingRuler isVisible={showRuler} />
    </div>
  );
}

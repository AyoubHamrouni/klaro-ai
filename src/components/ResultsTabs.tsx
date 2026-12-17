import { useState } from "react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { ReadAlongText } from "@/components/ReadAlongText";
import { BookOpen, Brain, Headphones, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export interface SummaryResult {
  summary: string;
  keyTerms: { term: string; definition: string }[];
  wordCount: number;
  difficulty_level: string;
  tasks?: string[];
  mindmapData?: string;
  flashcards?: { question: string; answer: string }[];
}

// ─── SUMMARY VIEW ─────────────────────────────────────────────────────────────
export function SummaryView({
  result,
  originalWordCount,
}: {
  result: SummaryResult;
  originalWordCount: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      className="flex flex-col h-full gap-3">
      <div className="glass-card rounded-2xl flex flex-col flex-1 min-h-0 overflow-hidden border border-primary/20">
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0 bg-primary/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/15"><BookOpen className="w-4 h-4 text-primary" /></div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">AI Summary</p>
              <p className="text-sm font-black leading-none">Core material</p>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <p className="text-sm leading-7 text-foreground whitespace-pre-wrap">{result.summary}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── KEY TERMS VIEW ───────────────────────────────────────────────────────────
export function KeyTermsView({ result, originalWordCount }: { result: SummaryResult; originalWordCount: number }) {
  const [search, setSearch] = useState("");

  const filtered = result.keyTerms.filter(
    (t) => t.term.toLowerCase().includes(search.toLowerCase()) ||
           t.definition.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      className="flex flex-col h-full gap-3">
      <div className="glass-card rounded-2xl flex flex-col flex-1 min-h-0 overflow-hidden border border-amber-500/20">
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0 bg-amber-500/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15"><Brain className="w-4 h-4 text-amber-400" /></div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-amber-400/60">Key Terms</p>
              <p className="text-sm font-black leading-none">{result.keyTerms.length} concepts from this lesson</p>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search terms…"
            className="h-7 px-3 rounded-lg bg-white/5 border border-white/10 text-xs outline-none placeholder:text-muted-foreground/50 focus:border-amber-500/40 transition-colors w-full mb-4"
          />
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
              <Sparkles className="w-8 h-8 text-muted-foreground/20" />
              <p className="text-sm text-muted-foreground">No terms match your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filtered.map((item, i) => (
                <motion.div key={item.term}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 hover:border-amber-500/40 transition-colors">
                  <div className="flex items-start gap-2.5">
                    <span className="text-[9px] font-black text-amber-500/40 mt-0.5 w-5 shrink-0 text-right">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-black text-amber-300 mb-1">{item.term}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.definition}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── AUDIO VIEW ───────────────────────────────────────────────────────────────
export function AudioView({ result, originalWordCount }: { result: SummaryResult; originalWordCount: number }) {
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioPlaying, setAudioPlaying]   = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      className="flex flex-col h-full gap-3">
      <div className="glass-card rounded-2xl flex flex-col flex-1 min-h-0 overflow-hidden border border-cyan-500/20">
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0 bg-cyan-500/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/15"><Headphones className="w-4 h-4 text-cyan-400" /></div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-cyan-400/60">Listen</p>
              <p className="text-sm font-black leading-none">Natural text-to-speech · synchronized</p>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          <AudioPlayer
            text={result.summary}
            onProgressChange={setAudioProgress}
            onPlayingChange={setAudioPlaying}
          />
          <ReadAlongText
            text={result.summary}
            progress={audioProgress}
            isPlaying={audioPlaying}
          />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Legacy export (kept for any remaining imports) ───────────────────────────
export function ResultsTabs({
  result,
  originalWordCount,
}: {
  result: SummaryResult;
  originalWordCount: number;
}) {
  return <SummaryView result={result} originalWordCount={originalWordCount} />;
}

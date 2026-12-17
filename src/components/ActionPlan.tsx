import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Loader2,
  Mic,
  Headphones,
  Brain,
  Target,
  Layers,
  Sparkles,
} from "lucide-react";
import type { SummaryResult } from "@/components/ResultsTabs";

type ActiveView = "study" | "practice" | "focus" | "visuals";

interface ActionPlanProps {
  result: SummaryResult | null;
  activeView: ActiveView;
  focusMode: boolean;
  voiceSupported: boolean;
}

interface ChecklistItem {
  id: string;
  text: string;
  hint: string;
  icon: ReactNode;
  completed: boolean;
}

function buildChecklist(
  result: SummaryResult | null,
  activeView: ActiveView,
  focusMode: boolean,
  voiceSupported: boolean,
): ChecklistItem[] {
  const keyTermCount = result?.keyTerms?.length ?? 0;
  const hasMindmap = Boolean(result?.mindmapData);
  const summaryWords = result?.summary.trim().split(/\s+/).length ?? 0;
  const shortSummary = summaryWords < 140;

  return [
    {
      id: "summary",
      text: "Read the summary once.",
      hint: "This anchors the rest of the session.",
      icon: <Sparkles className="w-3 h-3" />,
      completed: Boolean(result) && activeView === "study",
    },
    {
      id: "terms",
      text: `Review ${Math.min(5, Math.max(2, keyTermCount || 3))} key terms.`,
      hint: "Terms become flashcards or quick recall prompts.",
      icon: <Brain className="w-3 h-3" />,
      completed: keyTermCount > 0 && activeView === "study",
    },
    {
      id: "audio",
      text: shortSummary
        ? "Listen to the summary out loud."
        : "Use audio for a lighter review pass.",
      hint: "Great before or after the quiz.",
      icon: <Headphones className="w-3 h-3" />,
      completed: activeView === "study" && summaryWords > 0,
    },
    {
      id: "practice",
      text: "Answer a quiz or flashcard round.",
      hint: "This is where recall gets trained.",
      icon: <Layers className="w-3 h-3" />,
      completed: activeView === "practice",
    },
    {
      id: "visuals",
      text: hasMindmap
        ? "Inspect the mind map."
        : "Open Visuals once mind map loads.",
      hint: "Turn the summary into a spatial model.",
      icon: <Target className="w-3 h-3" />,
      completed: activeView === "visuals" && hasMindmap,
    },
    {
      id: "focus",
      text: voiceSupported
        ? "Use voice and Focus Mode."
        : "Enter Focus Mode for review.",
      hint: "Helps when the material feels dense.",
      icon: <Mic className="w-3 h-3" />,
      completed: focusMode,
    },
  ];
}

export function ActionPlan({
  result,
  activeView,
  focusMode,
  voiceSupported,
}: ActionPlanProps) {
  const [manualCompleted, setManualCompleted] = useState<Record<string, boolean>>(
    {},
  );

  const tasks = useMemo(() => {
    const checklist = buildChecklist(result, activeView, focusMode, voiceSupported);
    return checklist.map((item) => ({
      ...item,
      completed: item.completed || Boolean(manualCompleted[item.id]),
    }));
  }, [activeView, focusMode, manualCompleted, result, voiceSupported]);

  useEffect(() => {
    setManualCompleted({});
  }, [result?.summary]);

  const toggleTask = (id: string) => {
    setManualCompleted((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const nextTask = tasks.find((task) => !task.completed);

  return (
    <div className="space-y-3">
      {/* Next step - compact */}
      {nextTask && (
        <div className="rounded-xl bg-primary/5 border border-primary/10 p-2.5">
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-black mb-1.5">
            Next
          </p>
          <p className="text-sm font-bold leading-snug text-foreground">
            {nextTask.text}
          </p>
        </div>
      )}

      {/* Checklist - minimal */}
      <div className="space-y-1.5">
        {!result ? (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <Loader2 className="w-4 h-4 text-primary/50 animate-spin" />
            <p className="text-xs text-muted-foreground/70">Loading...</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {tasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => toggleTask(task.id)}
                className={`group flex items-start gap-2.5 px-2 py-2 rounded-lg cursor-pointer transition-all ${
                  task.completed
                    ? "text-muted-foreground/50"
                    : "text-foreground hover:bg-white/5"
                }`}
              >
                <div className="shrink-0">
                  {task.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-success/60" />
                  ) : (
                    <Circle className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary/60 transition-colors" />
                  )}
                </div>
                <p className={`text-xs leading-snug font-semibold ${task.completed ? "line-through" : ""}`}>
                  {task.text}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

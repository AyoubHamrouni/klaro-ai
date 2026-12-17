import { useEffect, useState } from "react";
import {
  Sun,
  Moon,
  Type,
  Plus,
  Minus,
  Eye,
  RotateCcw,
  History as HistoryIcon,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  dyslexicFont?: boolean;
  setDyslexicFont?: (v: boolean) => void;
  fontSize?: "normal" | "large" | "xlarge";
  setFontSize?: (v: "normal" | "large" | "xlarge") => void;
  darkMode?: boolean;
  setDarkMode?: (v: boolean) => void;
  showRuler?: boolean;
  setShowRuler?: (v: boolean) => void;
  onReset?: () => void;
  onOpenVault?: () => void;
  hasResult?: boolean;
}

export function Header({
  dyslexicFont = false,
  setDyslexicFont,
  fontSize = "normal",
  setFontSize,
  darkMode = false,
  setDarkMode,
  showRuler = false,
  setShowRuler,
  onReset,
  onOpenVault,
  hasResult,
}: HeaderProps) {
  const navigate = useNavigate();
  const [logoColors, setLogoColors] = useState(() =>
    typeof window !== "undefined" && localStorage.getItem("klaro-logo-colors") === "true",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("logo-colors", logoColors);
    localStorage.setItem("klaro-logo-colors", String(logoColors));
  }, [logoColors]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-header z-50"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 group px-1.5 sm:px-2.5 py-1.5 rounded-2xl hover:bg-secondary/80 dark:hover:bg-white/10 transition-all cursor-pointer shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center pulse-glow overflow-hidden shrink-0">
            <img
              src="/branding/logo.png"
              alt="Klaro AI Logo"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
          <span className="font-black text-base sm:text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent uppercase whitespace-nowrap">
            Klaro AI
          </span>
        </button>

        <div className="flex items-center gap-0.5 sm:gap-1 rounded-full surface-subtle p-1 backdrop-blur-md shadow-sm shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 sm:h-8 sm:w-8 rounded-full text-foreground/75 hover:text-foreground"
            onClick={onOpenVault}
            title="Open Study Vault"
            aria-label="Open Study Vault"
          >
            <HistoryIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>

          {hasResult && onReset && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 sm:h-8 sm:w-8 rounded-full text-foreground/75 hover:text-foreground"
              onClick={onReset}
              title="New study session"
              aria-label="New study session"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Button>
          )}
          <Button
            variant={dyslexicFont ? "default" : "ghost"}
            size="icon"
            className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full ${dyslexicFont ? "" : "text-foreground/75 hover:text-foreground"}`}
            onClick={() => setDyslexicFont?.(!dyslexicFont)}
            title="Toggle dyslexia-friendly font"
            aria-label="Toggle dyslexia-friendly font"
            aria-pressed={dyslexicFont}
          >
            <Type className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 sm:h-8 sm:w-8 rounded-full text-foreground/75 hover:text-foreground"
            onClick={() =>
              setFontSize?.(
                fontSize === "normal"
                  ? "large"
                  : fontSize === "large"
                    ? "xlarge"
                    : "normal",
              )
            }
            title={`Adjust text size (${fontSize})`}
            aria-label="Adjust text size"
          >
            {fontSize === "xlarge" ? (
              <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </Button>
          <Button
            variant={showRuler ? "default" : "ghost"}
            size="icon"
            className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full ${showRuler ? "" : "text-foreground/75 hover:text-foreground"}`}
            onClick={() => setShowRuler?.(!showRuler)}
            title="Reading ruler"
            aria-label="Toggle reading ruler"
            aria-pressed={showRuler}
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>
          <Button
            variant={logoColors ? "default" : "ghost"}
            size="icon"
            className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full ${logoColors ? "" : "text-foreground/75 hover:text-foreground"}`}
            onClick={() => setLogoColors((enabled) => !enabled)}
            title={logoColors ? "Turn off logo color mode" : "Use logo color mode"}
            aria-label="Toggle logo color mode"
            aria-pressed={logoColors}
          >
            <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>
          <Button
            variant={darkMode ? "default" : "ghost"}
            size="icon"
            className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full ${darkMode ? "" : "text-foreground/75 hover:text-foreground"}`}
            onClick={() => setDarkMode?.(!darkMode)}
            title="Toggle dark mode"
            aria-label="Toggle dark mode"
            aria-pressed={darkMode}
          >
            {darkMode ? (
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </Button>
        </div>
      </div>
    </motion.header>
  );
}

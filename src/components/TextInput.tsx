import { useState, useCallback, useRef } from "react";
import {
  Upload,
  FileText,
  Sparkles,
  AlertCircle,
  Link2,
  FileCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { SAMPLE_TEXT } from "@/lib/sample-text";
import {
  processDocument,
  countWords,
  SUPPORTED_EXTENSIONS,
  extractFromPublicUrl,
} from "@/lib/document-processor";
import { motion, AnimatePresence } from "framer-motion";

const MAX_WORDS = 5000;

interface TextInputProps {
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

export function TextInput({ onSubmit, isLoading }: TextInputProps) {
  const [text, setText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceType, setSourceType] = useState<"file" | "url" | "sample" | "">(
    "",
  );
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  const wordCount = countWords(text);
  const isOverLimit = wordCount > MAX_WORDS;

  const handleTextChange = (value: string) => {
    setText(value);
    setError("");
    setSourceLabel("");
    setSourceType("");
  };

  const handleFileUpload = useCallback(async (file: File) => {
    setIsProcessing(true);
    try {
      setError("");
      const result = await processDocument(file);
      setSourceLabel(result.metadata.fileName);
      setSourceType("file");
      setText(result.text);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to process the document.";
      setError(message);
      setSourceLabel("");
      setSourceType("");
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleUrlInput = useCallback(async () => {
    const url = urlInputRef.current?.value?.trim();
    if (!url) {
      setError("Please enter a valid URL");
      return;
    }

    setIsProcessing(true);
    try {
      setError("");
      const result = await extractFromPublicUrl(url);
      setSourceLabel(result.metadata.title || result.metadata.sourceLabel);
      setSourceType("url");
      setText(result.text);
      setShowUrlInput(false);
      if (urlInputRef.current) {
        urlInputRef.current.value = "";
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid URL";
      setError(message);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileUpload(file);
    },
    [handleFileUpload],
  );

  const handleSubmit = () => {
    if (!text.trim()) {
      setError("Please enter or upload some text first.");
      return;
    }
    if (isOverLimit) {
      setError(`Text exceeds ${MAX_WORDS} word limit. Please shorten it.`);
      return;
    }
    onSubmit(text);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="glass-card rounded-3xl overflow-hidden"
    >
      <div className="p-5 md:p-7 space-y-5">
        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`relative transition-all duration-300 rounded-2xl overflow-hidden ${
            dragActive
              ? "ring-2 ring-primary ring-offset-4 ring-offset-background scale-[0.99]"
              : ""
          }`}
        >
          <Textarea
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Paste your study notes, article, or lecture transcript here — or drag & drop a file..."
            className="min-h-[200px] md:min-h-[220px] text-base md:text-lg leading-relaxed resize-none bg-background/80 dark:bg-black/25 border-border/90 dark:border-white/10 focus:border-primary/60 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/65 p-5 rounded-2xl"
            disabled={isLoading || isProcessing}
          />
          <AnimatePresence>
            {dragActive && (
              <motion.div
                initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                animate={{ opacity: 1, backdropFilter: "blur(8px)" }}
                exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-primary/90 dark:bg-primary/30 backdrop-blur-md z-20"
              >
                <div className="bg-white/20 p-5 rounded-full border border-white/30 mb-3 animate-bounce">
                  <Upload className="w-9 h-9 text-white" />
                </div>
                <p className="text-white font-bold text-xl tracking-tight">
                  Drop a document to import
                </p>
                <p className="text-white/85 text-sm mt-1.5">
                  PDF, DOC, DOCX, TXT, CSV, PPT supported
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Word count & file info */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2.5">
            {sourceLabel ? (
              <Badge
                variant="secondary"
                className="bg-primary/10 text-primary border-primary/25 px-3 py-1 items-center gap-2"
              >
                {sourceType === "sample" ? (
                  <Sparkles className="w-4 h-4" />
                ) : sourceType === "url" ? (
                  <Link2 className="w-4 h-4" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                {sourceLabel}
              </Badge>
            ) : (
              <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                <Sparkles className="w-4 h-4 text-primary" />
                AI-Ready Input
              </div>
            )}
          </div>
          <div
            className={`text-sm font-bold flex items-center gap-1.5 ${isOverLimit ? "text-destructive" : "text-muted-foreground"}`}
          >
            <span className="font-medium">Progress:</span>
            <span className="text-foreground">{wordCount.toLocaleString()}</span>
            <span>/ {MAX_WORDS.toLocaleString()}</span>
            <span className="text-[11px] uppercase tracking-wider font-semibold">
              words
            </span>
          </div>
        </div>

        {/* URL Input Dialog */}
        <AnimatePresence>
          {showUrlInput && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3.5 rounded-2xl border border-primary/25 bg-primary/5"
            >
              <input
                ref={urlInputRef}
                type="url"
                placeholder="Paste a public link (Google Doc, GitHub, Wikipedia, arXiv, Medium, Dev.to)"
                className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70 px-1.5 py-1"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleUrlInput();
                }}
              />
              <div className="flex items-center gap-2 justify-end">
                <Button
                  size="sm"
                  onClick={handleUrlInput}
                  disabled={isProcessing}
                  className="whitespace-nowrap rounded-xl"
                >
                  {isProcessing ? "Processing..." : "Add Link"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowUrlInput(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="flex items-center gap-3 text-destructive text-sm p-3.5 bg-destructive/10 border border-destructive/25 rounded-2xl"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="font-semibold">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <div className="grid grid-cols-3 md:grid-cols-5 gap-2.5 pt-1">
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !text.trim() || isOverLimit || isProcessing}
            size="lg"
            className="relative h-12 md:h-13 font-bold text-base rounded-2xl shadow-lg shadow-primary/20 bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-55 transition-all group overflow-hidden col-span-3 md:col-span-2"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <Sparkles className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" />
            {isLoading ? "Analyzing..." : "Summarize"}
          </Button>

          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isProcessing}
            size="lg"
            className="h-12 md:h-13 font-semibold text-sm rounded-2xl border-border bg-secondary/60 hover:bg-secondary hover:border-primary/40 text-foreground dark:bg-white/[0.04] dark:border-white/15 dark:hover:bg-white/10 active:scale-[0.98] transition-all"
            title={`Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`}
          >
            <Upload className="w-4 h-4 mr-1.5 shrink-0 text-primary" />
            <span className="hidden sm:inline">Import File</span>
            <span className="sm:hidden">File</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => setShowUrlInput(!showUrlInput)}
            disabled={isLoading || isProcessing}
            size="lg"
            className="h-12 md:h-13 font-semibold text-sm rounded-2xl border-border bg-secondary/60 hover:bg-secondary hover:border-primary/40 text-foreground dark:bg-white/[0.04] dark:border-white/15 dark:hover:bg-white/10 active:scale-[0.98] transition-all"
            title="Share a public link from Google Drive, Wikipedia, Medium, arXiv, GitHub, or Dev.to"
          >
            <Link2 className="w-4 h-4 mr-1.5 shrink-0 text-accent" />
            <span className="hidden sm:inline">Share Link</span>
            <span className="sm:hidden">Link</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              setText(SAMPLE_TEXT);
              setError("");
              setSourceLabel("Sample text");
              setSourceType("sample");
            }}
            disabled={isLoading || isProcessing}
            size="lg"
            className="h-12 md:h-13 font-semibold text-sm rounded-2xl border-border bg-secondary/60 hover:bg-secondary hover:border-primary/40 text-foreground dark:bg-white/[0.04] dark:border-white/15 dark:hover:bg-white/10 active:scale-[0.98] transition-all"
          >
            <FileCode className="w-4 h-4 mr-1.5 shrink-0 text-primary" />
            <span className="hidden sm:inline">Try Sample</span>
            <span className="sm:hidden">Sample</span>
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept={SUPPORTED_EXTENSIONS.join(",")}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />
        </div>

        {/* Supported formats info */}
        <div className="text-xs text-muted-foreground px-2 text-center">
          <span>
            Supported formats: {SUPPORTED_EXTENSIONS.join(", ")} • Share links
            from major platforms
          </span>
        </div>
      </div>
    </motion.div>
  );
}

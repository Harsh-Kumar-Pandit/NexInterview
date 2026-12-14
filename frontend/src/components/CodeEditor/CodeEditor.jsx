import Editor from "@monaco-editor/react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  Loader2Icon,
  PlayIcon,
  RotateCcwIcon,
  SendIcon,
  SparklesIcon,
} from "lucide-react";
import { LANGUAGE_CONFIG } from "../../data/problems";
import { Button } from "../ui/Button";

function SaveIndicator({ status, onRetry }) {
  if (!status || status === "idle") return null;

  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A09E95]">
        <Loader2Icon className="w-3 h-3 animate-spin" />
        Saving...
      </span>
    );
  }
  if (status === "dirty") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#D5A64D]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D5A64D]" />
        Unsaved
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[#49B58A]">
        <CheckCircle2Icon className="w-3 h-3" />
        Saved
      </span>
    );
  }
  if (status === "error") {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1 text-[11px] text-[#D66B6B] hover:underline cursor-pointer"
        title="Click to retry saving draft"
      >
        <AlertCircleIcon className="w-3 h-3" />
        Save failed (retry)
      </button>
    );
  }
  return null;
}

export default function CodeEditor({
  code,
  selectedLanguage,
  isRunning,
  isSubmitting = false,
  onCodeChange,
  onLanguageChange,
  onRunCode,
  onSubmitCode,
  isAnalyzing = false,
  onAnalyzeCode,
  showAnalyzeButton = false,
  showSubmitButton = false,
  onResetCode,
  saveStatus,
  onRetrySave,
  editorTheme = "vs-dark",
  fontSize = 14,
  collaborative = false,
  onEditorMount,
  typingText = "",
  readOnly = false,
}) {
  return (
    <div className="h-full bg-[#11110F] flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#1B1B18] border-b border-[#302F29] shrink-0">
        <div className="flex items-center gap-3">
          <select
            className="h-8 px-2.5 rounded-lg bg-[#151512] border border-[#302F29] text-xs font-medium text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
            value={selectedLanguage}
            onChange={onLanguageChange}
            disabled={readOnly}
            aria-label="Select programming language"
          >
            {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => (
              <option key={key} value={key}>
                {lang.name}
              </option>
            ))}
          </select>

          <SaveIndicator status={saveStatus} onRetry={onRetrySave} />

          {typingText && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#C49A65] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C49A65] animate-pulse" />
              {typingText}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showAnalyzeButton && (
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={onAnalyzeCode}
              disabled={isAnalyzing || isRunning || isSubmitting}
            >
              {isAnalyzing ? (
                <>
                  <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-3.5 h-3.5" />
                  AI Analyze
                </>
              )}
            </Button>
          )}

          {onResetCode && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetCode}
              disabled={isRunning || isSubmitting || readOnly}
              title="Reset editor to starter code"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              Reset
            </Button>
          )}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onRunCode}
            disabled={isRunning || isSubmitting}
          >
            {isRunning ? (
              <>
                <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <PlayIcon className="w-3.5 h-3.5" />
                Run
              </>
            )}
          </Button>

          {showSubmitButton && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onSubmitCode}
              disabled={isRunning || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <SendIcon className="w-3.5 h-3.5" />
                  Submit
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={LANGUAGE_CONFIG[selectedLanguage]?.monacoLang || "javascript"}
          {...(collaborative ? {} : { value: code })}
          onChange={
            collaborative ? undefined : (value) => onCodeChange?.(value ?? "")
          }
          onMount={(editor, monaco) => {
            onEditorMount?.(editor, monaco);
          }}
          theme={editorTheme}
          loading={
            <div className="h-full flex items-center justify-center bg-[#11110F] text-xs text-[#77766F]">
              Loading editor...
            </div>
          }
          options={{
            fontSize,
            fontFamily: "JetBrains Mono, ui-monospace, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12 },
            tabSize: 2,
            readOnly,
          }}
        />
      </div>
    </div>
  );
}

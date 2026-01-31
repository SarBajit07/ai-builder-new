"use client";

import { useState, useEffect, useRef } from "react";
<<<<<<< HEAD
import { Loader2 } from "lucide-react";
=======
import { Loader2, CheckCircle, ArrowDown } from "lucide-react";
>>>>>>> rajni
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
<<<<<<< HEAD
} from "@/components/ui/select"; // ← now correctly imported after installing
import { cn } from "@/lib/utils";

interface Project {
  frontendFiles: Record<string, string>;
  backendFiles: Record<string, string>;
  activeFile: string | null;
  side: "frontend" | "backend";
}

interface ChatPanelProps {
  project: Project;
  setProject: React.Dispatch<React.SetStateAction<Project>>;
  projectId?: string;
  onSave?: (project: Project) => Promise<void>;
}

// Model list with icons (emoji for now – replace with real images later)
const AVAILABLE_MODELS = [
  {
    value: "llama3.1:8b",
    label: "Llama 3.1 8B",
    provider: "Ollama",
    icon: "🦙",
  },
  {
    value: "qwen2.5-coder:3b-instruct-q6_K",
    label: "Qwen 2.5 Coder 3B",
    provider: "Ollama",
    icon: "/icons/qwen.svg",
  },
  {
=======
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import PlanPreviewCard from "./PlanPreviewCard";
import type { ChatMessage, Project, ChatPanelProps } from "./types";

// Updated model list — focused on strong, current models capable of good website/app generation
const AVAILABLE_MODELS = [
  // Top Anthropic models (best quality for complex Next.js / Tailwind / full apps)
  {
    value: "claude-sonnet-4-20250514",
    label: "Claude Sonnet 4 (Best Quality)",
    provider: "Anthropic",
    icon: "🧠",
  },
  {
    value: "claude-3-5-sonnet-20241022",
    label: "Claude 3.5 Sonnet (Oct 2024)",
    provider: "Anthropic",
    icon: "🌟",
  },
  {
    value: "claude-opus-4-20250620",
    label: "Claude Opus 4 (Max Power)",
    provider: "Anthropic",
    icon: "🔥",
  },

  // Strong Ollama coding models (local, fast, good for development)
  {
>>>>>>> rajni
    value: "qwen2.5-coder:7b-instruct-q5_K_M",
    label: "Qwen 2.5 Coder 7B (Q5_K_M)",
    provider: "Ollama",
    icon: "/icons/qwen.svg",
  },
  {
<<<<<<< HEAD
    value: "qwen2.5-coder:7b-instruct",
    label: "Qwen 2.5 Coder 7B (Instruct)",
    provider: "Ollama",
    icon: "/icons/qwen.svg",
  },
  {
    value: "qwen2.5:7b",
    label: "Qwen 2.5 7B",
    provider: "Ollama",
    icon: "❓",
=======
    value: "deepseek-coder-v2:lite-instruct",
    label: "DeepSeek Coder V2 Lite",
    provider: "Ollama",
    icon: "🔍",
  },
  {
    value: "llama3.1:8b-instruct-q5_K_M",
    label: "Llama 3.1 8B Instruct (Q5)",
    provider: "Ollama",
    icon: "🦙",
  },
  {
    value: "qwen2.5-coder:3b-instruct-q6_K",
    label: "Qwen 2.5 Coder 3B (Fast)",
    provider: "Ollama",
    icon: "/icons/qwen.svg",
  },

  // Keep a few of your original ones if you still want them
  {
    value: "qwen2.5-coder:7b-instruct",
    label: "Qwen 2.5 Coder 7B Instruct",
    provider: "Ollama",
    icon: "/icons/qwen.svg",
>>>>>>> rajni
  },
  {
    value: "deepseek-coder:6.7b",
    label: "DeepSeek Coder 6.7B",
    provider: "Ollama",
    icon: "🔍",
  },
<<<<<<< HEAD
  {
    value: "llama3:latest",
    label: "Llama 3",
    provider: "Ollama",
    icon: "🦙",
  },
=======
>>>>>>> rajni
];

export default function ChatPanel({ project, setProject, projectId, onSave }: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
<<<<<<< HEAD
  const [messages, setMessages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    // Load preferred model from localStorage (client-only)
    if (typeof window !== "undefined") {
      return localStorage.getItem("preferredModel") || "gpt-4o";
    }
    return "gpt-4o";
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Persist selected model
=======
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [saving, setSaving] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("preferredModel") || "qwen2.5-coder:7b-instruct-q5_K_M";
    }
    return "qwen2.5-coder:7b-instruct-q5_K_M";
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    setIsAtBottom(true);
    setShowScrollButton(false);
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isBottom = scrollHeight - scrollTop - clientHeight < 100;
    setIsAtBottom(isBottom);
    setShowScrollButton(!isBottom);
  };

  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom();
    }
  }, [messages, isAtBottom]);

>>>>>>> rajni
  useEffect(() => {
    localStorage.setItem("preferredModel", selectedModel);
  }, [selectedModel]);

  const applyAgentActions = ({ files, message }: { files?: Record<string, string>; message?: string }) => {
    if (!files || Object.keys(files).length === 0) {
<<<<<<< HEAD
      setMessages((prev) => [...prev, "Agent: No valid file changes found 🤔"]);
      return;
    }

    let changesApplied = 0;
    const fileChanges: Record<string, string> = {};

    Object.entries(files).forEach(([file, content]) => {
      if (typeof content === "string") {
        fileChanges[file] = content;
        changesApplied++;
      }
    });

    if (changesApplied > 0) {
=======
      setMessages((prev) => [...prev, { type: 'agent', content: "No valid file changes found 🤔" }]);
      return;
    }

    const changedFiles = Object.entries(files).filter(([_, content]) => typeof content === "string");

    if (changedFiles.length > 0) {
      const fileChanges: Record<string, string> = Object.fromEntries(changedFiles);

>>>>>>> rajni
      setProject((prev) => ({
        ...prev,
        frontendFiles: { ...prev.frontendFiles, ...fileChanges },
      }));

      setMessages((prev) => [
        ...prev,
<<<<<<< HEAD
        `Agent: ${changesApplied} file(s) updated successfully ✅`,
        message ? `→ ${message}` : "",
      ].filter(Boolean));
    } else {
      setMessages((prev) => [...prev, "Agent: No valid changes detected"]);
=======
        { type: 'approved', filesCount: changedFiles.length, message },
      ]);
    } else {
      setMessages((prev) => [...prev, { type: 'agent', content: "No valid changes detected" }]);
>>>>>>> rajni
    }
  };

  const send = async () => {
    const prompt = input.trim();
<<<<<<< HEAD
    if (!prompt) return;

    setLoading(true);
    setMessages((prev) => [...prev, `You: ${prompt}`]);
    setInput("");

    setMessages((prev) => [...prev, "Agent is thinking..."]);

    try {
=======
    if (!prompt || loading) return;

    setLoading(true);
    setMessages((prev) => [...prev, { type: 'user', content: prompt }]);
    setInput("");
    setTimeout(scrollToBottom, 50); // Force scroll on user send
    setMessages((prev) => [...prev, { type: 'thinking', message: 'Generating plan...' }]);

    try {
      // Phase 1: Request plan only
>>>>>>> rajni
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          project,
<<<<<<< HEAD
          model: selectedModel, // ← passed to backend
=======
          model: selectedModel,
          phase: 'plan',
>>>>>>> rajni
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error ${res.status}`);
      }

      const data = await res.json();

<<<<<<< HEAD
      if (!data.success) throw new Error(data.error || "AI agent failed");

      setMessages((prev) => prev.filter((msg) => msg !== "Agent is thinking..."));

=======
      if (!data.success) throw new Error(data.error || "Failed to generate plan");

      setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));

      // Add plan preview for user approval
      setMessages((prev) => [
        ...prev,
        {
          type: 'plan',
          plan: data.plan,
          files: data.files_to_generate,
          message: data.message,
          id: crypto.randomUUID(),
          prompt, // Store original prompt for later use
          usage: data.usage,
        },
      ]);
    } catch (err: any) {
      console.error("Plan generation error:", err);
      setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));
      setMessages((prev) => [...prev, { type: 'error', content: err.message || "Failed to generate plan" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (planId: string) => {
    const planMessage = messages.find(
      (msg) => msg.type === 'plan' && msg.id === planId
    );

    if (!planMessage || planMessage.type !== 'plan') return;

    setLoading(true);
    setMessages((prev) => [...prev, { type: 'thinking', message: 'Generating code...' }]);

    try {
      console.log('[ChatPanel] Approving plan, using model:', selectedModel);
      console.log('[ChatPanel] Files to generate:', planMessage.files);

      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: planMessage.prompt,
          project,
          model: selectedModel,
          phase: 'generate',
          planData: {
            plan: planMessage.plan,
            files_to_generate: planMessage.files,
            message: planMessage.message,
          },
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error ${res.status}`);
      }

      const data = await res.json();

      if (!data.success) throw new Error(data.error || "Generation failed");

      setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));

      // Apply generated files to project
>>>>>>> rajni
      applyAgentActions({
        files: data.files,
        message: data.message,
      });
<<<<<<< HEAD
    } catch (err: any) {
      console.error("Agent error:", err);
      setMessages((prev) => prev.filter((msg) => msg !== "Agent is thinking..."));
      setMessages((prev) => [...prev, `Error: ${err.message || "Try again"}`]);
=======

      // Update approved message with usage
      setMessages((prev) => [
        ...prev,
        {
          type: 'approved',
          filesCount: Object.keys(data.files).length,
          message: data.message,
          usage: data.usage
        },
      ]);

    } catch (err: any) {
      console.error('[ChatPanel] Code generation error:', err);
      console.error('[ChatPanel] Error details:', {
        message: err.message,
        cause: err.cause,
        stack: err.stack
      });

      setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));

      // Show more helpful error message
      const errorMessage = err.message.includes('fetch failed')
        ? 'Connection to AI failed. Check if Ollama is running and try a faster model (deepseek-coder:6.7b).'
        : err.message || "Failed to generate code";

      setMessages((prev) => [...prev, { type: 'error', content: errorMessage }]);
>>>>>>> rajni
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
=======
  const handleReject = (planId: string) => {
    setMessages((prev) => [
      ...prev,
      { type: 'rejected', reason: 'User rejected the plan' },
      { type: 'agent', content: 'Plan rejected. Please provide more details or try a different request.' },
    ]);
  };

>>>>>>> rajni
  const handleSave = async () => {
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(project);
<<<<<<< HEAD
      setMessages((prev) => [...prev, "Project saved successfully! 💾"]);
    } catch (err) {
      setMessages((prev) => [...prev, `Save failed: ${(err as Error).message}`]);
=======
      setMessages((prev) => [...prev, { type: 'agent', content: "Project saved successfully! 💾" }]);
    } catch (err) {
      setMessages((prev) => [...prev, { type: 'error', content: `Save failed: ${(err as Error).message}` }]);
>>>>>>> rajni
    } finally {
      setSaving(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Clear chat history?")) {
      setMessages([]);
    }
  };

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0A0A0A] to-black text-white">
<<<<<<< HEAD
      {/* Header with Model Selector */}
=======
      {/* Header */}
>>>>>>> rajni
      <div className="p-4 border-b border-white/5 space-y-4 bg-[#111]/60 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">AI Agent</h2>
          <div className="flex items-center gap-2">
            {onSave && (
              <Button
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 transition-all border border-emerald-500/50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              title="Clear chat"
              className="text-zinc-500 hover:text-white hover:bg-white/5 transition-colors"
            >
              Clear
            </Button>
          </div>
        </div>

<<<<<<< HEAD
        {/* Model Selector - Full Width */}
=======
        {/* Model Selector */}
>>>>>>> rajni
        <Select value={selectedModel} onValueChange={setSelectedModel}>
          <SelectTrigger className="w-full h-10 rounded-xl border-zinc-800 bg-zinc-900/50 text-sm text-zinc-300 focus:ring-emerald-500/20 hover:bg-zinc-900 transition-colors">
            <div className="flex items-center gap-2">
              <span className="text-base flex items-center justify-center">
                {(() => {
                  const icon = AVAILABLE_MODELS.find(m => m.value === selectedModel)?.icon || "🤖";
                  return icon.startsWith("/") ? (
                    <img src={icon} alt="" className="w-5 h-5 object-contain" />
                  ) : (
                    icon
                  );
                })()}
              </span>
              <span className="truncate">
                {AVAILABLE_MODELS.find(m => m.value === selectedModel)?.label || "Select Model"}
              </span>
            </div>
          </SelectTrigger>
          <SelectContent position="popper" sideOffset={5} className="bg-[#111] border-zinc-800 text-zinc-200 max-h-80 overflow-y-auto scrollbar-modern z-[100]">
            {AVAILABLE_MODELS.map((model) => (
              <SelectItem
                key={model.value}
                value={model.value}
                className="focus:bg-emerald-950/30 focus:text-emerald-400 py-3 px-3 cursor-pointer border-b border-white/5 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl flex-shrink-0 flex items-center justify-center w-6">
                    {model.icon.startsWith("/") ? (
                      <img src={model.icon} alt={model.label} className="w-5 h-5 object-contain" />
                    ) : (
                      model.icon
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-sm">{model.label}</span>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">{model.provider}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Messages area */}
      <div
<<<<<<< HEAD
        className={cn(
          "flex-1 overflow-y-auto p-4 sm:p-5 space-y-4",
          "scrollbar-modern"
        )}
=======
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={cn("flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4 relative", "scrollbar-modern")}
>>>>>>> rajni
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-zinc-500">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900/50 flex items-center justify-center mb-4">
              <span className="text-3xl">🤖</span>
            </div>
            <p className="text-base">Ask the AI to build or modify your UI...</p>
            <p className="text-sm mt-2 text-zinc-600">
<<<<<<< HEAD
              Example: "Add a dark mode toggle button in the header"
=======
              Example: "Create a contact form with validation"
>>>>>>> rajni
            </p>
          </div>
        )}

<<<<<<< HEAD
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "whitespace-pre-wrap p-3.5 rounded-2xl text-sm leading-relaxed max-w-[90%]",
              msg.startsWith("You:")
                ? "bg-emerald-900/20 border border-emerald-500/20 ml-auto"
                : msg.startsWith("Error:")
                  ? "bg-red-900/30 border border-red-500/20"
                  : msg === "Agent is thinking..."
                    ? "bg-zinc-900/60 italic text-zinc-400 animate-pulse"
                    : "bg-zinc-900/60 border border-white/5 mr-auto"
            )}
          >
            {msg}
          </div>
        ))}

        <div ref={messagesEndRef} />
=======
        {messages.map((msg, i) => {
          if (msg.type === 'user') {
            return (
              <div
                key={i}
                className="bg-emerald-900/20 border border-emerald-500/20 p-3.5 rounded-2xl text-sm leading-relaxed max-w-[90%] ml-auto"
              >
                <span className="font-medium text-emerald-400">You:</span> {msg.content}
              </div>
            );
          }

          if (msg.type === 'plan') {
            return (
              <div key={i}>
                <PlanPreviewCard
                  id={msg.id}
                  plan={msg.plan}
                  files={msg.files}
                  message={msg.message}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  disabled={loading}
                />
                {msg.usage && (
                  <div className="mt-1 text-xs text-zinc-500 flex items-center justify-end gap-2 px-1">
                    <span title={`Input: ${msg.usage.inputTokens.toLocaleString()} | Output: ${msg.usage.outputTokens.toLocaleString()}`}>
                      {msg.usage.totalTokens.toLocaleString()} tokens
                      <span className="text-zinc-600 ml-1">
                        ({(msg.usage.inputTokens / 1000).toFixed(1)}k in / {(msg.usage.outputTokens / 1000).toFixed(1)}k out)
                      </span>
                    </span>
                    {msg.usage.cost > 0 && (
                      <>
                        <span>•</span>
                        <span>${msg.usage.cost.toFixed(4)}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          }

          if (msg.type === 'approved') {
            return (
              <div
                key={i}
                className="bg-emerald-900/20 border border-emerald-500/30 p-4 rounded-2xl max-w-[90%]"
              >
                <div className="flex items-center gap-2 text-emerald-400 mb-2">
                  <CheckCircle size={18} />
                  <span className="font-semibold">Code Generated Successfully</span>
                </div>
                <p className="text-sm text-zinc-300">
                  {msg.filesCount} file{msg.filesCount !== 1 ? 's' : ''} updated
                  {msg.message && ` • ${msg.message}`}
                </p>
                {msg.usage && (
                  <div className="mt-3 pt-3 border-t border-emerald-500/20 text-xs text-emerald-400/70 flex items-center gap-2">
                    <span title={`Input: ${msg.usage.inputTokens.toLocaleString()} | Output: ${msg.usage.outputTokens.toLocaleString()}`}>
                      {msg.usage.totalTokens.toLocaleString()} tokens
                      <span className="opacity-70 ml-1">
                        ({(msg.usage.inputTokens / 1000).toFixed(1)}k in / {(msg.usage.outputTokens / 1000).toFixed(1)}k out)
                      </span>
                    </span>
                    {msg.usage.cost > 0 && (
                      <>
                        <span>•</span>
                        <span>${msg.usage.cost.toFixed(4)}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          }

          if (msg.type === 'rejected') {
            return (
              <div
                key={i}
                className="bg-red-900/20 border border-red-500/20 p-3.5 rounded-2xl text-sm max-w-[90%]"
              >
                <span className="text-red-400 font-medium">Plan Rejected:</span>{' '}
                {msg.reason || 'User rejected the plan'}
              </div>
            );
          }

          if (msg.type === 'thinking') {
            return (
              <div
                key={i}
                className="bg-zinc-900/60 italic text-zinc-400 animate-pulse p-3.5 rounded-2xl text-sm max-w-[90%]"
              >
                <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
                {msg.message || 'Agent is thinking...'}
              </div>
            );
          }

          if (msg.type === 'error') {
            return (
              <div
                key={i}
                className="bg-red-900/30 border border-red-500/20 p-3.5 rounded-2xl text-sm max-w-[90%]"
              >
                <span className="text-red-400 font-medium">Error:</span> {msg.content}
              </div>
            );
          }

          // Default agent message
          return (
            <div
              key={i}
              className="bg-zinc-900/60 border border-white/5 p-3.5 rounded-2xl text-sm leading-relaxed max-w-[90%]"
            >
              {msg.content}
            </div>
          );
        })}

        <div ref={messagesEndRef} />

        {/* Scroll to bottom button */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="fixed bottom-24 right-8 p-2 bg-emerald-600 text-white rounded-full shadow-lg hover:bg-emerald-500 transition-all z-50 animate-in fade-in zoom-in duration-200"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        )}
>>>>>>> rajni
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-white/5 bg-[#111]/60 backdrop-blur-sm">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            disabled={loading}
            placeholder="Ask the agent to build or modify... (Shift+Enter for new line)"
            className="flex-1 rounded-xl bg-zinc-900/70 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 disabled:opacity-50 transition-all"
          />

          <Button
            onClick={send}
            disabled={loading || !input.trim()}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 px-6 font-medium disabled:opacity-50 transition-colors"
          >
            {loading ? "Thinking..." : "Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}
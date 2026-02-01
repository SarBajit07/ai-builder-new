// "use client";

// import { useState, useEffect, useRef } from "react";
// import { Loader2, CheckCircle, ArrowDown } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { cn } from "@/lib/utils";
// import PlanPreviewCard from "./PlanPreviewCard";
// import type { ChatMessage, Project, ChatPanelProps } from "./types";

// // Updated model list — focused on strong, current models capable of good website/app generation
// const AVAILABLE_MODELS = [
//   // Top Anthropic models (best quality for complex Next.js / Tailwind / full apps)
//   {
//     value: "claude-sonnet-4-20250514",
//     label: "Claude Sonnet 4 (Best Quality)",
//     provider: "Anthropic",
//     icon: "🧠",
//   },
//   {
//     value: "claude-3-5-sonnet-20241022",
//     label: "Claude 3.5 Sonnet (Oct 2024)",
//     provider: "Anthropic",
//     icon: "🌟",
//   },
//   {
//     value: "claude-opus-4-20250620",
//     label: "Claude Opus 4 (Max Power)",
//     provider: "Anthropic",
//     icon: "🔥",
//   },

//   // Strong Ollama coding models (local, fast, good for development)
//   {
//     value: "qwen2.5-coder:7b-instruct-q5_K_M",
//     label: "Qwen 2.5 Coder 7B (Q5_K_M)",
//     provider: "Ollama",
//     icon: "/icons/qwen.svg",
//   },
//   {
//     value: "deepseek-coder-v2:lite-instruct",
//     label: "DeepSeek Coder V2 Lite",
//     provider: "Ollama",
//     icon: "🔍",
//   },
//   {
//     value: "llama3.1:8b-instruct-q5_K_M",
//     label: "Llama 3.1 8B Instruct (Q5)",
//     provider: "Ollama",
//     icon: "🦙",
//   },
//   {
//     value: "qwen2.5-coder:3b-instruct-q6_K",
//     label: "Qwen 2.5 Coder 3B (Fast)",
//     provider: "Ollama",
//     icon: "/icons/qwen.svg",
//   },

//   // Keep a few of your original ones if you still want them
//   {
//     value: "qwen2.5-coder:7b-instruct",
//     label: "Qwen 2.5 Coder 7B Instruct",
//     provider: "Ollama",
//     icon: "/icons/qwen.svg",
//   },
//   {
//     value: "deepseek-coder:6.7b",
//     label: "DeepSeek Coder 6.7B",
//     provider: "Ollama",
//     icon: "🔍",
//   },
// ];

// export default function ChatPanel({ project, setProject, projectId, onSave }: ChatPanelProps) {
//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [messages, setMessages] = useState<ChatMessage[]>([]);
//   const [saving, setSaving] = useState(false);
//   const [selectedModel, setSelectedModel] = useState<string>(() => {
//     if (typeof window !== "undefined") {
//       return localStorage.getItem("preferredModel") || "qwen2.5-coder:7b-instruct-q5_K_M";
//     }
//     return "qwen2.5-coder:7b-instruct-q5_K_M";
//   });

//   const messagesEndRef = useRef<HTMLDivElement>(null);
//   const scrollContainerRef = useRef<HTMLDivElement>(null);
//   const [isAtBottom, setIsAtBottom] = useState(true);
//   const [showScrollButton, setShowScrollButton] = useState(false);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//     setIsAtBottom(true);
//     setShowScrollButton(false);
//   };

//   const handleScroll = () => {
//     if (!scrollContainerRef.current) return;
//     const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
//     const isBottom = scrollHeight - scrollTop - clientHeight < 100;
//     setIsAtBottom(isBottom);
//     setShowScrollButton(!isBottom);
//   };

//   useEffect(() => {
//     if (isAtBottom) {
//       scrollToBottom();
//     }
//   }, [messages, isAtBottom]);

//   useEffect(() => {
//     localStorage.setItem("preferredModel", selectedModel);
//   }, [selectedModel]);

//   const applyAgentActions = ({ files, message }: { files?: Record<string, string>; message?: string }) => {
//     if (!files || Object.keys(files).length === 0) {
//       setMessages((prev) => [...prev, { type: 'agent', content: "No valid file changes found 🤔" }]);
//       return;
//     }

//     const changedFiles = Object.entries(files).filter(([_, content]) => typeof content === "string");

//     if (changedFiles.length > 0) {
//       const fileChanges: Record<string, string> = Object.fromEntries(changedFiles);

//       setProject((prev) => ({
//         ...prev,
//         frontendFiles: { ...prev.frontendFiles, ...fileChanges },
//       }));

//       setMessages((prev) => [
//         ...prev,
//         { type: 'approved', filesCount: changedFiles.length, message },
//       ]);
//     } else {
//       setMessages((prev) => [...prev, { type: 'agent', content: "No valid changes detected" }]);
//     }
//   };

//   const send = async () => {
//     const prompt = input.trim();
//     if (!prompt || loading) return;

//     setLoading(true);
//     setMessages((prev) => [...prev, { type: 'user', content: prompt }]);
//     setInput("");
//     setTimeout(scrollToBottom, 50); // Force scroll on user send
//     setMessages((prev) => [...prev, { type: 'thinking', message: 'Generating plan...' }]);

//     try {
//       // Phase 1: Request plan only
//       const res = await fetch("/api/agent", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           prompt,
//           project,
//           model: selectedModel,
//           phase: 'plan',
//         }),
//       });

//       if (!res.ok) {
//         const errorData = await res.json().catch(() => ({}));
//         throw new Error(errorData.error || `Server error ${res.status}`);
//       }

//       const data = await res.json();

//       if (!data.success) throw new Error(data.error || "Failed to generate plan");

//       setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));

//       // Add plan preview for user approval
//       setMessages((prev) => [
//         ...prev,
//         {
//           type: 'plan',
//           plan: data.plan,
//           files: data.files_to_generate,
//           message: data.message,
//           id: crypto.randomUUID(),
//           prompt, // Store original prompt for later use
//           usage: data.usage,
//         },
//       ]);
//     } catch (err: any) {
//       console.error("Plan generation error:", err);
//       setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));
//       setMessages((prev) => [...prev, { type: 'error', content: err.message || "Failed to generate plan" }]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleApprove = async (planId: string) => {
//     const planMessage = messages.find(
//       (msg) => msg.type === 'plan' && msg.id === planId
//     );

//     if (!planMessage || planMessage.type !== 'plan') return;

//     setLoading(true);
//     setMessages((prev) => [...prev, { type: 'thinking', message: 'Generating code...' }]);

//     try {
//       console.log('[ChatPanel] Approving plan, using model:', selectedModel);
//       console.log('[ChatPanel] Files to generate:', planMessage.files);

//       const res = await fetch("/api/agent", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           prompt: planMessage.prompt,
//           project,
//           model: selectedModel,
//           phase: 'generate',
//           planData: {
//             plan: planMessage.plan,
//             files_to_generate: planMessage.files,
//             message: planMessage.message,
//           },
//         }),
//       });

//       if (!res.ok) {
//         const errorData = await res.json().catch(() => ({}));
//         throw new Error(errorData.error || `Server error ${res.status}`);
//       }

//       const data = await res.json();

//       if (!data.success) throw new Error(data.error || "Generation failed");

//       setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));

//       // Apply generated files to project
//       applyAgentActions({
//         files: data.files,
//         message: data.message,
//       });

//       // Update approved message with usage
//       setMessages((prev) => [
//         ...prev,
//         {
//           type: 'approved',
//           filesCount: Object.keys(data.files).length,
//           message: data.message,
//           usage: data.usage
//         },
//       ]);

//     } catch (err: any) {
//       console.error('[ChatPanel] Code generation error:', err);
//       console.error('[ChatPanel] Error details:', {
//         message: err.message,
//         cause: err.cause,
//         stack: err.stack
//       });

//       setMessages((prev) => prev.filter((msg) => msg.type !== 'thinking'));

//       // Show more helpful error message
//       const errorMessage = err.message.includes('fetch failed')
//         ? 'Connection to AI failed. Check if Ollama is running and try a faster model (deepseek-coder:6.7b).'
//         : err.message || "Failed to generate code";

//       setMessages((prev) => [...prev, { type: 'error', content: errorMessage }]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleReject = (planId: string) => {
//     setMessages((prev) => [
//       ...prev,
//       { type: 'rejected', reason: 'User rejected the plan' },
//       { type: 'agent', content: 'Plan rejected. Please provide more details or try a different request.' },
//     ]);
//   };

//   const handleSave = async () => {
//     if (!onSave) return;
//     setSaving(true);
//     try {
//       await onSave(project);
//       setMessages((prev) => [...prev, { type: 'agent', content: "Project saved successfully! 💾" }]);
//     } catch (err) {
//       setMessages((prev) => [...prev, { type: 'error', content: `Save failed: ${(err as Error).message}` }]);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const clearChat = () => {
//     if (window.confirm("Clear chat history?")) {
//       setMessages([]);
//     }
//   };

//   return (
//     <div className="flex h-full flex-col bg-gradient-to-b from-[#0A0A0A] to-black text-white">
//       {/* Header */}
//       <div className="p-4 border-b border-white/5 space-y-4 bg-[#111]/60 backdrop-blur-sm">
//         <div className="flex items-center justify-between">
//           <h2 className="text-lg font-semibold tracking-tight">AI Agent</h2>
//           <div className="flex items-center gap-2">
//             {onSave && (
//               <Button
//                 size="sm"
//                 onClick={handleSave}
//                 disabled={saving}
//                 className="rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 transition-all border border-emerald-500/50"
//               >
//                 {saving ? (
//                   <>
//                     <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
//                     Saving
//                   </>
//                 ) : (
//                   "Save"
//                 )}
//               </Button>
//             )}
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={clearChat}
//               title="Clear chat"
//               className="text-zinc-500 hover:text-white hover:bg-white/5 transition-colors"
//             >
//               Clear
//             </Button>
//           </div>
//         </div>

//         {/* Model Selector */}
//         <Select value={selectedModel} onValueChange={setSelectedModel}>
//           <SelectTrigger className="w-full h-10 rounded-xl border-zinc-800 bg-zinc-900/50 text-sm text-zinc-300 focus:ring-emerald-500/20 hover:bg-zinc-900 transition-colors">
//             <div className="flex items-center gap-2">
//               <span className="text-base flex items-center justify-center">
//                 {(() => {
//                   const icon = AVAILABLE_MODELS.find(m => m.value === selectedModel)?.icon || "🤖";
//                   return icon.startsWith("/") ? (
//                     <img src={icon} alt="" className="w-5 h-5 object-contain" />
//                   ) : (
//                     icon
//                   );
//                 })()}
//               </span>
//               <span className="truncate">
//                 {AVAILABLE_MODELS.find(m => m.value === selectedModel)?.label || "Select Model"}
//               </span>
//             </div>
//           </SelectTrigger>
//           <SelectContent position="popper" sideOffset={5} className="bg-[#111] border-zinc-800 text-zinc-200 max-h-80 overflow-y-auto scrollbar-modern z-[100]">
//             {AVAILABLE_MODELS.map((model) => (
//               <SelectItem
//                 key={model.value}
//                 value={model.value}
//                 className="focus:bg-emerald-950/30 focus:text-emerald-400 py-3 px-3 cursor-pointer border-b border-white/5 last:border-0"
//               >
//                 <div className="flex items-center gap-3">
//                   <span className="text-xl flex-shrink-0 flex items-center justify-center w-6">
//                     {model.icon.startsWith("/") ? (
//                       <img src={model.icon} alt={model.label} className="w-5 h-5 object-contain" />
//                     ) : (
//                       model.icon
//                     )}
//                   </span>
//                   <div className="flex flex-col gap-0.5">
//                     <span className="font-medium text-sm">{model.label}</span>
//                     <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">{model.provider}</span>
//                   </div>
//                 </div>
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//       </div>

//       {/* Messages area */}
//       <div
//         ref={scrollContainerRef}
//         onScroll={handleScroll}
//         className={cn("flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4 relative", "scrollbar-modern")}
//       >
//         {messages.length === 0 && (
//           <div className="flex flex-col items-center justify-center h-full text-center text-zinc-500">
//             <div className="w-16 h-16 rounded-2xl bg-zinc-900/50 flex items-center justify-center mb-4">
//               <span className="text-3xl">🤖</span>
//             </div>
//             <p className="text-base">Ask the AI to build or modify your UI...</p>
//             <p className="text-sm mt-2 text-zinc-600">
//               Example: "Create a contact form with validation"
//             </p>
//           </div>
//         )}

//         {messages.map((msg, i) => {
//           if (msg.type === 'user') {
//             return (
//               <div
//                 key={i}
//                 className="bg-emerald-900/20 border border-emerald-500/20 p-3.5 rounded-2xl text-sm leading-relaxed max-w-[90%] ml-auto"
//               >
//                 <span className="font-medium text-emerald-400">You:</span> {msg.content}
//               </div>
//             );
//           }

//           if (msg.type === 'plan') {
//             return (
//               <div key={i}>
//                 <PlanPreviewCard
//                   id={msg.id}
//                   plan={msg.plan}
//                   files={msg.files}
//                   message={msg.message}
//                   onApprove={handleApprove}
//                   onReject={handleReject}
//                   disabled={loading}
//                 />
//                 {msg.usage && (
//                   <div className="mt-1 text-xs text-zinc-500 flex items-center justify-end gap-2 px-1">
//                     <span title={`Input: ${msg.usage.inputTokens.toLocaleString()} | Output: ${msg.usage.outputTokens.toLocaleString()}`}>
//                       {msg.usage.totalTokens.toLocaleString()} tokens
//                       <span className="text-zinc-600 ml-1">
//                         ({(msg.usage.inputTokens / 1000).toFixed(1)}k in / {(msg.usage.outputTokens / 1000).toFixed(1)}k out)
//                       </span>
//                     </span>
//                     {msg.usage.cost > 0 && (
//                       <>
//                         <span>•</span>
//                         <span>${msg.usage.cost.toFixed(4)}</span>
//                       </>
//                     )}
//                   </div>
//                 )}
//               </div>
//             );
//           }

//           if (msg.type === 'approved') {
//             return (
//               <div
//                 key={i}
//                 className="bg-emerald-900/20 border border-emerald-500/30 p-4 rounded-2xl max-w-[90%]"
//               >
//                 <div className="flex items-center gap-2 text-emerald-400 mb-2">
//                   <CheckCircle size={18} />
//                   <span className="font-semibold">Code Generated Successfully</span>
//                 </div>
//                 <p className="text-sm text-zinc-300">
//                   {msg.filesCount} file{msg.filesCount !== 1 ? 's' : ''} updated
//                   {msg.message && ` • ${msg.message}`}
//                 </p>
//                 {msg.usage && (
//                   <div className="mt-3 pt-3 border-t border-emerald-500/20 text-xs text-emerald-400/70 flex items-center gap-2">
//                     <span title={`Input: ${msg.usage.inputTokens.toLocaleString()} | Output: ${msg.usage.outputTokens.toLocaleString()}`}>
//                       {msg.usage.totalTokens.toLocaleString()} tokens
//                       <span className="opacity-70 ml-1">
//                         ({(msg.usage.inputTokens / 1000).toFixed(1)}k in / {(msg.usage.outputTokens / 1000).toFixed(1)}k out)
//                       </span>
//                     </span>
//                     {msg.usage.cost > 0 && (
//                       <>
//                         <span>•</span>
//                         <span>${msg.usage.cost.toFixed(4)}</span>
//                       </>
//                     )}
//                   </div>
//                 )}
//               </div>
//             );
//           }

//           if (msg.type === 'rejected') {
//             return (
//               <div
//                 key={i}
//                 className="bg-red-900/20 border border-red-500/20 p-3.5 rounded-2xl text-sm max-w-[90%]"
//               >
//                 <span className="text-red-400 font-medium">Plan Rejected:</span>{' '}
//                 {msg.reason || 'User rejected the plan'}
//               </div>
//             );
//           }

//           if (msg.type === 'thinking') {
//             return (
//               <div
//                 key={i}
//                 className="bg-zinc-900/60 italic text-zinc-400 animate-pulse p-3.5 rounded-2xl text-sm max-w-[90%]"
//               >
//                 <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
//                 {msg.message || 'Agent is thinking...'}
//               </div>
//             );
//           }

//           if (msg.type === 'error') {
//             return (
//               <div
//                 key={i}
//                 className="bg-red-900/30 border border-red-500/20 p-3.5 rounded-2xl text-sm max-w-[90%]"
//               >
//                 <span className="text-red-400 font-medium">Error:</span> {msg.content}
//               </div>
//             );
//           }

//           // Default agent message
//           return (
//             <div
//               key={i}
//               className="bg-zinc-900/60 border border-white/5 p-3.5 rounded-2xl text-sm leading-relaxed max-w-[90%]"
//             >
//               {msg.content}
//             </div>
//           );
//         })}

//         <div ref={messagesEndRef} />

//         {/* Scroll to bottom button */}
//         {showScrollButton && (
//           <button
//             onClick={scrollToBottom}
//             className="fixed bottom-24 right-8 p-2 bg-emerald-600 text-white rounded-full shadow-lg hover:bg-emerald-500 transition-all z-50 animate-in fade-in zoom-in duration-200"
//           >
//             <ArrowDown className="w-5 h-5" />
//           </button>
//         )}
//       </div>

//       {/* Input area */}
//       <div className="p-4 border-t border-white/5 bg-[#111]/60 backdrop-blur-sm">
//         <div className="flex gap-3">
//           <input
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             onKeyDown={(e) => {
//               if (e.key === "Enter" && !e.shiftKey) {
//                 e.preventDefault();
//                 send();
//               }
//             }}
//             disabled={loading}
//             placeholder="Ask the agent to build or modify... (Shift+Enter for new line)"
//             className="flex-1 rounded-xl bg-zinc-900/70 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 disabled:opacity-50 transition-all"
//           />

//           <Button
//             onClick={send}
//             disabled={loading || !input.trim()}
//             className="rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 px-6 font-medium disabled:opacity-50 transition-colors"
//           >
//             {loading ? "Thinking..." : "Send"}
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// }



//test 

"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, CheckCircle, ArrowDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import PlanPreviewCard from "./PlanPreviewCard";
import type { ChatPanelProps } from "./types";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface ChatMessage {
  id?: string;
  type: 'user' | 'agent' | 'plan' | 'approved' | 'rejected' | 'thinking' | 'error';
  content?: string;
  message?: string;
  plan?: string;
  files?: Record<string, string> | string[];
  filesCount?: number;
  reason?: string;
  prompt?: string; // Original prompt for plan re-generation
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };
}

interface ModelConfig {
  value: string;
  label: string;
  provider: string;
  icon: string;
}

// ============================================================================
// MODEL CONFIGURATION
// ============================================================================

const AVAILABLE_MODELS: ModelConfig[] = [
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
    value: "codellama:latest",
    label: "CodeLlama (Available)",
    provider: "Ollama",
    icon: "🦙",
  },
  {
    value: "qwen2.5-coder:7b-instruct-q5_K_M",
    label: "Qwen 2.5 Coder 7B (Q5_K_M)",
    provider: "Ollama",
    icon: "🎨",
  },
  {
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
    icon: "⚡",
  },
  {
    value: "qwen2.5-coder:7b-instruct",
    label: "Qwen 2.5 Coder 7B Instruct",
    provider: "Ollama",
    icon: "🎨",
  },
  {
    value: "deepseek-coder:6.7b",
    label: "DeepSeek Coder 6.7B",
    provider: "Ollama",
    icon: "🔍",
  },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ChatPanel({ project, setProject, projectId, onSave }: ChatPanelProps) {
  // ========================================================================
  // STATE MANAGEMENT
  // ========================================================================

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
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

  // Capture active project ID to prevent race conditions
  const activeProjectId = useRef<string | undefined>(projectId);

  // ========================================================================
  // EFFECTS
  // ========================================================================

  // Update active project ID reference
  useEffect(() => {
    activeProjectId.current = projectId;
  }, [projectId]);

  // Load chat history when project changes
  useEffect(() => {
    setMessages([]);
    if (projectId) {
      loadChatHistory(projectId);
    }
  }, [projectId]);

  // Persist model preference
  useEffect(() => {
    localStorage.setItem("preferredModel", selectedModel);
  }, [selectedModel]);

  // Auto-scroll to bottom when at bottom
  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom();
    }
  }, [messages, isAtBottom]);

  // ========================================================================
  // SCROLL HANDLERS
  // ========================================================================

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

  // ========================================================================
  // API CALLS
  // ========================================================================

  const loadChatHistory = async (id: string) => {
    if (!id || id === "undefined") return;
    try {
      const res = await fetch(`/api/projects/${id}/chat?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        // Only update if still on same project
        if (id === activeProjectId.current) {
          setMessages(data);
        }
      }
    } catch (err) {
      console.error("Failed to load chat history:", err);
    }
  };

  const saveChatMessage = async (role: "user" | "assistant", message: string) => {
    const activeId = activeProjectId.current;
    if (!activeId || activeId === "undefined") return;

    try {
      await fetch(`/api/projects/${activeId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, message }),
      });
    } catch (err) {
      console.error("Failed to save chat message:", err);
    }
  };

  // ========================================================================
  // AGENT ACTION HANDLERS
  // ========================================================================

  const applyAgentActions = ({
    files,
    message,
    originId,
  }: {
    files?: Record<string, string>;
    message?: string;
    originId: string;
  }) => {
    // CRITICAL: Prevent applying actions from old project to new active project
    if (originId !== activeProjectId.current) {
      console.warn(
        `[ChatPanel] Ignoring agent response from old project ${originId}. Active is ${activeProjectId.current}`
      );
      return;
    }

    if (!files || Object.keys(files).length === 0) {
      setMessages((prev) => [
        ...prev,
        { type: "agent", content: "No valid file changes found 🤔" },
      ]);
      return;
    }

    const changedFiles = Object.entries(files).filter(
      ([_, content]) => typeof content === "string"
    );

    if (changedFiles.length > 0) {
      const fileChanges: Record<string, string> = Object.fromEntries(changedFiles);

      setProject((prev) => ({
        ...prev,
        frontendFiles: { ...prev.frontendFiles, ...fileChanges },
      }));

      setMessages((prev) => [
        ...prev,
        {
          type: "approved",
          filesCount: changedFiles.length,
          message,
        },
      ]);

      // Save to chat history
      const summaryMsg = `Agent: ${changedFiles.length} file(s) updated${message ? ` • ${message}` : ""}`;
      saveChatMessage("assistant", summaryMsg);
    } else {
      setMessages((prev) => [
        ...prev,
        { type: "agent", content: "No valid changes detected" },
      ]);
    }
  };

  // ========================================================================
  // USER ACTIONS
  // ========================================================================

  const send = async () => {
    const prompt = input.trim();
    const currentProjectId = activeProjectId.current;

    if (!prompt || loading) return;

    setLoading(true);
    setMessages((prev) => [...prev, { type: "user", content: prompt }]);
    saveChatMessage("user", prompt);
    setInput("");
    setTimeout(scrollToBottom, 50);
    setMessages((prev) => [...prev, { type: "thinking", message: "Generating plan..." }]);

    try {
      // Phase 1: Request plan only
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          project,
          model: selectedModel,
          phase: "plan",
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error ${res.status}`);
      }

      const data = await res.json();

      if (!data.success) throw new Error(data.error || "Failed to generate plan");

      setMessages((prev) => prev.filter((msg) => msg.type !== "thinking"));

      // Add plan preview for user approval
      setMessages((prev) => [
        ...prev,
        {
          type: "plan",
          plan: data.plan,
          files: data.files_to_generate,
          message: data.message,
          id: crypto.randomUUID(),
          prompt,
          usage: data.usage,
        },
      ]);
    } catch (err: any) {
      console.error("Plan generation error:", err);
      setMessages((prev) => prev.filter((msg) => msg.type !== "thinking"));
      setMessages((prev) => [
        ...prev,
        {
          type: "error",
          content: err.message || "Failed to generate plan",
        },
      ]);
      saveChatMessage("assistant", `Error: ${err.message || "Failed to generate plan"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (planId: string) => {
    const planMessage = messages.find(
      (msg) => msg.type === "plan" && msg.id === planId
    ) as ChatMessage | undefined;

    if (!planMessage || planMessage.type !== "plan") return;

    const currentProjectId = activeProjectId.current;
    setLoading(true);
    setMessages((prev) => [...prev, { type: "thinking", message: "Generating code..." }]);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: planMessage.prompt,
          project,
          model: selectedModel,
          phase: "generate",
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

      setMessages((prev) => prev.filter((msg) => msg.type !== "thinking"));

      // Apply generated files to project
      applyAgentActions({
        files: data.files,
        message: data.message,
        originId: currentProjectId as string,
      });

      // Add usage info
      setMessages((prev) => [
        ...prev,
        {
          type: "approved",
          filesCount: Object.keys(data.files).length,
          message: data.message,
          usage: data.usage,
        },
      ]);
    } catch (err: any) {
      console.error("[ChatPanel] Code generation error:", err);

      setMessages((prev) => prev.filter((msg) => msg.type !== "thinking"));

      const errorMessage = err.message.includes("fetch failed")
        ? "Connection to AI failed. Check if Ollama is running and try a faster model (deepseek-coder:6.7b)."
        : err.message || "Failed to generate code";

      setMessages((prev) => [
        ...prev,
        { type: "error", content: errorMessage },
      ]);
      saveChatMessage("assistant", `Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = (planId: string) => {
    setMessages((prev) => [
      ...prev,
      { type: "rejected", reason: "User rejected the plan" },
      {
        type: "agent",
        content: "Plan rejected. Please provide more details or try a different request.",
      },
    ]);
    saveChatMessage("assistant", "User rejected the plan.");
  };

  const handleSave = async () => {
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(project);
      setMessages((prev) => [
        ...prev,
        { type: "agent", content: "Project saved successfully! 💾" },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          type: "error",
          content: `Save failed: ${(err as Error).message}`,
        },
      ]);
    } finally {
      setSaving(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Clear chat history?")) {
      setMessages([]);
    }
  };

  // ========================================================================
  // RENDER
  // ========================================================================

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0A0A0A] to-black text-white">
      {/* Header */}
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

        {/* Model Selector */}
        <Select value={selectedModel} onValueChange={setSelectedModel}>
          <SelectTrigger className="w-full h-10 rounded-xl border-zinc-800 bg-zinc-900/50 text-sm text-zinc-300 focus:ring-emerald-500/20 hover:bg-zinc-900 transition-colors">
            <div className="flex items-center gap-2">
              <span className="text-base flex items-center justify-center">
                {(() => {
                  const icon =
                    AVAILABLE_MODELS.find((m) => m.value === selectedModel)?.icon ||
                    "🤖";
                  return icon.startsWith("/") ? (
                    <img src={icon} alt="" className="w-5 h-5 object-contain" />
                  ) : (
                    icon
                  );
                })()}
              </span>
              <span className="truncate">
                {AVAILABLE_MODELS.find((m) => m.value === selectedModel)?.label ||
                  "Select Model"}
              </span>
            </div>
          </SelectTrigger>
          <SelectContent
            position="popper"
            sideOffset={5}
            className="bg-[#111] border-zinc-800 text-zinc-200 max-h-80 overflow-y-auto scrollbar-modern z-[100]"
          >
            {AVAILABLE_MODELS.map((model) => (
              <SelectItem
                key={model.value}
                value={model.value}
                className="focus:bg-emerald-950/30 focus:text-emerald-400 py-3 px-3 cursor-pointer border-b border-white/5 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl flex-shrink-0 flex items-center justify-center w-6">
                    {model.icon.startsWith("/") ? (
                      <img
                        src={model.icon}
                        alt={model.label}
                        className="w-5 h-5 object-contain"
                      />
                    ) : (
                      model.icon
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-sm">{model.label}</span>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                      {model.provider}
                    </span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={cn(
          "flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4 relative",
          "scrollbar-modern"
        )}
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-zinc-500">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900/50 flex items-center justify-center mb-4">
              <span className="text-3xl">🤖</span>
            </div>
            <p className="text-base">Ask the AI to build or modify your UI...</p>
            <p className="text-sm mt-2 text-zinc-600">
              Example: "Create a contact form with validation"
            </p>
          </div>
        )}

        {messages.map((msg, i) => {
          if (msg.type === "user") {
            return (
              <div
                key={i}
                className="bg-emerald-900/20 border border-emerald-500/20 p-3.5 rounded-2xl text-sm leading-relaxed max-w-[90%] ml-auto"
              >
                <span className="font-medium text-emerald-400">You:</span> {msg.content}
              </div>
            );
          }

          if (msg.type === "plan") {
            return (
              <div key={i}>
                <PlanPreviewCard
                  id={msg.id!}
                  plan={msg.plan!}
                  files={Array.isArray(msg.files) ? msg.files : Object.keys(msg.files || {})}
                  message={msg.message}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  disabled={loading}
                />
                {msg.usage && (
                  <div className="mt-1 text-xs text-zinc-500 flex items-center justify-end gap-2 px-1">
                    <span
                      title={`Input: ${msg.usage.inputTokens.toLocaleString()} | Output: ${msg.usage.outputTokens.toLocaleString()}`}
                    >
                      {msg.usage.totalTokens.toLocaleString()} tokens
                      <span className="text-zinc-600 ml-1">
                        ({(msg.usage.inputTokens / 1000).toFixed(1)}k in /{" "}
                        {(msg.usage.outputTokens / 1000).toFixed(1)}k out)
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

          if (msg.type === "approved") {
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
                  {msg.filesCount} file{msg.filesCount !== 1 ? "s" : ""} updated
                  {msg.message && ` • ${msg.message}`}
                </p>
                {msg.usage && (
                  <div className="mt-3 pt-3 border-t border-emerald-500/20 text-xs text-emerald-400/70 flex items-center gap-2">
                    <span
                      title={`Input: ${msg.usage.inputTokens.toLocaleString()} | Output: ${msg.usage.outputTokens.toLocaleString()}`}
                    >
                      {msg.usage.totalTokens.toLocaleString()} tokens
                      <span className="opacity-70 ml-1">
                        ({(msg.usage.inputTokens / 1000).toFixed(1)}k in /{" "}
                        {(msg.usage.outputTokens / 1000).toFixed(1)}k out)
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

          if (msg.type === "rejected") {
            return (
              <div
                key={i}
                className="bg-red-900/20 border border-red-500/20 p-3.5 rounded-2xl text-sm max-w-[90%]"
              >
                <span className="text-red-400 font-medium">Plan Rejected:</span>{" "}
                {msg.reason || "User rejected the plan"}
              </div>
            );
          }

          if (msg.type === "thinking") {
            return (
              <div
                key={i}
                className="bg-zinc-900/60 italic text-zinc-400 animate-pulse p-3.5 rounded-2xl text-sm max-w-[90%]"
              >
                <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
                {msg.message || "Agent is thinking..."}
              </div>
            );
          }

          if (msg.type === "error") {
            return (
              <div
                key={i}
                className="bg-red-900/30 border border-red-500/20 p-3.5 rounded-2xl text-sm max-w-[90%]"
              >
                <span className="text-red-400 font-medium">Error:</span> {msg.content}
                {msg.content?.includes("not found") && (
                  <div className="mt-2 text-xs text-red-400/70">
                    Tip: Select 'CodeLlama (Available)' from the model selector if you haven't pulled other models yet.
                  </div>
                )}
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

        {/* Scroll to Bottom Button */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="fixed bottom-24 right-8 p-2 bg-emerald-600 text-white rounded-full shadow-lg hover:bg-emerald-500 transition-all z-50 animate-in fade-in zoom-in duration-200"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Input Area */}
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
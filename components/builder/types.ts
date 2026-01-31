// components/builder/types.ts
/**
 * Message types for ChatPanel
 */

export interface TokenUsage {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
}

export type ChatMessage =
    | { type: 'user'; content: string }
    | { type: 'agent'; content: string; usage?: TokenUsage }
    | { type: 'plan'; plan: string; files: string[]; message?: string; id: string; prompt: string; usage?: TokenUsage }
    | { type: 'approved'; filesCount: number; message?: string; usage?: TokenUsage }
    | { type: 'rejected'; reason?: string }
    | { type: 'error'; content: string }
    | { type: 'thinking'; message?: string };

export interface Project {
    frontendFiles: Record<string, string>;
    backendFiles: Record<string, string>;
    activeFile: string | null;
    side: "frontend" | "backend";
}

export interface ChatPanelProps {
    project: Project;
    setProject: React.Dispatch<React.SetStateAction<Project>>;
    projectId?: string;
    onSave?: (project: Project) => Promise<void>;
}

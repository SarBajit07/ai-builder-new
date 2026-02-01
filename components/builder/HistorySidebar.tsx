"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    MessageSquare,
    Plus,
    ChevronLeft,
    ChevronRight,
    Clock,
    MoreVertical,
    Trash2,
    Edit2
} from "lucide-react";

interface ProjectSummary {
    id: string;
    name: string;
    updatedAt: string;
}

interface HistorySidebarProps {
    currentProjectId?: string;
}

export default function HistorySidebar({ currentProjectId }: HistorySidebarProps) {
    const [projects, setProjects] = useState<ProjectSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchProjects();
    }, [currentProjectId]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            console.log("[HistorySidebar] Fetching projects from /api/projects");
            const res = await fetch("/api/projects");
            if (res.ok) {
                const data = await res.json();
                console.log("[HistorySidebar] Fetched projects:", data);
                setProjects(data);
            } else {
                console.error("[HistorySidebar] Failed to fetch projects:", res.status, await res.text());
            }
        } catch (err) {
            console.error("[HistorySidebar] Error fetching projects:", err);
        } finally {
            setLoading(false);
        }
    };

    const createNewProject = async () => {
        try {
            const res = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: "New Conversation" }),
            });
            if (res.ok) {
                const data = await res.json();
                router.push(`/builder?projectId=${data.id}`);
            } else {
                console.error("[HistorySidebar] Failed to create project:", res.status, await res.text());
            }
        } catch (err) {
            console.error("[HistorySidebar] Error creating project:", err);
        }
    };

    const deleteProject = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this chat?")) return;

        try {
            const res = await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
            if (res.ok) {
                setProjects(projects.filter(p => p.id !== id));
                if (currentProjectId === id) {
                    router.push("/dashboard");
                }
            } else {
                console.error("[HistorySidebar] Failed to delete project:", res.status, await res.text());
            }
        } catch (err) {
            console.error("[HistorySidebar] Error deleting project:", err);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return "Today";
        if (days === 1) return "Yesterday";
        if (days < 7) return `${days} days ago`;
        return date.toLocaleDateString();
    };

    if (isCollapsed) {
        return (
            <div className="w-12 h-full bg-zinc-950 border-r border-white/5 flex flex-col items-center py-4 gap-4">
                <button
                    onClick={() => setIsCollapsed(false)}
                    className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 transition-colors"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
                <button
                    onClick={createNewProject}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white transition-colors"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>
        );
    }

    return (
        <div className="w-64 h-full bg-zinc-950 border-r border-white/5 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-4 flex items-center justify-between gap-2">
                <button
                    onClick={createNewProject}
                    className="flex-1 flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-white/10 rounded-lg text-sm font-medium text-white hover:bg-zinc-800 transition-all group"
                >
                    <Plus className="w-4 h-4 text-zinc-400 group-hover:text-white" />
                    New Chat
                </button>
                <button
                    onClick={() => setIsCollapsed(true)}
                    className="p-2 hover:bg-zinc-900 rounded-lg text-zinc-400 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-zinc-800">
                {loading ? (
                    <div className="space-y-4 p-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-4 bg-zinc-900 rounded animate-pulse w-full" />
                        ))}
                    </div>
                ) : projects.length === 0 ? (
                    <div className="p-4 text-center text-zinc-500 text-xs">
                        No history yet
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Grouped by date? Maybe simple list for now */}
                        <div className="space-y-1">
                            {projects.map((p) => (
                                <div
                                    key={p.id}
                                    onClick={() => router.push(`/builder?projectId=${p.id}`)}
                                    className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer ${currentProjectId === p.id
                                        ? "bg-zinc-900 text-white"
                                        : "text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200"
                                        }`}
                                >
                                    <MessageSquare className={`w-4 h-4 flex-shrink-0 ${currentProjectId === p.id ? "text-purple-400" : "text-zinc-500 group-hover:text-zinc-400"}`} />
                                    <span className="truncate flex-1 pr-6 font-medium">
                                        {p.name}
                                    </span>

                                    {/* Actions (visible on hover) */}
                                    <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                                        <button
                                            onClick={(e) => deleteProject(p.id, e)}
                                            className="p-1 hover:text-red-400 text-zinc-500 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

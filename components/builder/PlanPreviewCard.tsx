"use client";

import { Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface PlanPreviewCardProps {
    plan: string;
    files: string[];
    message?: string;
    id: string;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
    disabled?: boolean;
}

export default function PlanPreviewCard({
    plan,
    files,
    message,
    id,
    onApprove,
    onReject,
    disabled = false,
}: PlanPreviewCardProps) {
    const [showFiles, setShowFiles] = useState(false);

    return (
        <div className="bg-gradient-to-br from-indigo-900/10 to-purple-900/10 border border-indigo-500/30 rounded-2xl p-5 backdrop-blur-sm shadow-lg">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-xl">📋</span>
                    </div>
                    <div>
                        <h3 className="font-semibold text-base">Plan Ready</h3>
                        {message && (
                            <p className="text-sm text-zinc-400 mt-0.5">{message}</p>
                        )}
                    </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-medium whitespace-nowrap">
                    {files.length} {files.length === 1 ? 'file' : 'files'}
                </span>
            </div>

            {/* Plan Description */}
            <div className="bg-black/20 rounded-xl p-4 mb-4">
                <p className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {plan}
                </p>
            </div>

            {/* Files List (Collapsible) */}
            <button
                onClick={() => setShowFiles(!showFiles)}
                className="w-full flex items-center justify-between text-sm text-zinc-400 hover:text-white transition-colors mb-4 p-2 rounded-lg hover:bg-white/5"
            >
                <span>Files to generate</span>
                {showFiles ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showFiles && (
                <div className="mb-4 bg-black/10 rounded-lg p-3 max-h-48 overflow-y-auto scrollbar-modern">
                    <ul className="space-y-1.5">
                        {files.map((file, idx) => (
                            <li
                                key={idx}
                                className="text-xs text-zinc-400 font-mono flex items-center gap-2"
                            >
                                <span className="text-indigo-400">→</span>
                                <span>{file}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
                <Button
                    onClick={() => onApprove(id)}
                    disabled={disabled}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                >
                    <Check size={18} />
                    <span className="font-medium">Approve & Generate</span>
                </Button>
                <Button
                    onClick={() => onReject(id)}
                    disabled={disabled}
                    variant="outline"
                    className="px-4 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <X size={18} />
                </Button>
            </div>
        </div>
    );
}

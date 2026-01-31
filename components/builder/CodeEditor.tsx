"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Editor from "@monaco-editor/react";
import FileTree from "./FileTree";
import { ProjectState } from "@/types/project";
import { cn } from "@/lib/utils";
import { FileCode, AlertCircle, Save, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CodeEditorProps {
  project: ProjectState;
  onFileChange: (path: string, content: string) => void;
  onActiveFileChange: (path: string | null) => void;
}

export default function CodeEditor({ project, onFileChange, onActiveFileChange }: CodeEditorProps) {
  const frontendFiles = useMemo(() => project.frontendFiles || {}, [project.frontendFiles]);
  const filePaths = useMemo(() => Object.keys(frontendFiles), [frontendFiles]);

  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [currentContent, setCurrentContent] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const editorRef = useRef<any>(null);

  const handleFormat = () => {
    editorRef.current?.getAction('editor.action.formatDocument')?.run();
  };

  useEffect(() => {
    const nextActiveFile = project.activeFile || filePaths[0] || null;

    if (nextActiveFile !== activeFile) {
      setActiveFile(nextActiveFile);
      setCurrentContent(nextActiveFile ? frontendFiles[nextActiveFile] || "" : "");
      setIsDirty(false);
    } else if (nextActiveFile && !isDirty && currentContent !== frontendFiles[nextActiveFile]) {
      setCurrentContent(frontendFiles[nextActiveFile] || "");
    }
  }, [project.activeFile, filePaths, frontendFiles, activeFile, currentContent, isDirty]);

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined || !activeFile) return;

    setCurrentContent(value);
    setIsDirty(true);
    onFileChange(activeFile, value);
  };

  const handleFileSelect = (path: string) => {
    setActiveFile(path);
    setCurrentContent(frontendFiles[path] || "");
    setIsDirty(false);
    onActiveFileChange(path);
  };

  const getLanguage = (path: string) => {
    if (path.endsWith(".tsx") || path.endsWith(".jsx")) return "typescript";
    if (path.endsWith(".ts")) return "typescript";
    if (path.endsWith(".js")) return "javascript";
    if (path.endsWith(".css")) return "css";
    if (path.endsWith(".json")) return "json";
    return "plaintext";
  };

  const handleSaveFile = async () => {
    if (!activeFile || !isDirty) return;

    setSaving(true);
    setSaveStatus('saving');

    try {
      const res = await fetch('/api/files/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePath: activeFile,
          content: currentContent,
          projectId: project.id || 'default',
        }),
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.error);

      setSaveStatus('saved');
      setIsDirty(false);

      // Reset to idle after 2s
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error: any) {
      console.error('Save failed:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setSaving(false);
    }
  };

  // Keyboard shortcut: Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveFile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, isDirty, currentContent]);

  return (
    <div className="flex h-full bg-[#0A0A0A] text-white overflow-hidden rounded-2xl border border-white/5 shadow-2xl">
      {/* File Tree Sidebar */}
      <div className="w-64 border-r border-white/10 bg-[#111]/80 backdrop-blur-sm">
        <div className="p-4 border-b border-white/10">
          <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
            <FileCode className="w-4 h-4" />
            Project Files
          </h3>
        </div>
        <FileTree
          project={project}
          activeFile={activeFile}
          onFileSelect={handleFileSelect}
        />
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col">
        {/* Editor Header */}
        <div className="h-12 bg-[#111]/80 backdrop-blur-md border-b border-white/10 flex items-center px-4 justify-between text-sm">
          <div className="flex items-center gap-3">
            {activeFile ? (
              <>
                <div className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center">
                  <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="font-medium text-zinc-200 truncate max-w-[300px]">
                  {activeFile}
                </span>
                {isDirty && (
                  <span className="text-emerald-400 animate-pulse">●</span>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2 text-zinc-500">
                <AlertCircle className="w-4 h-4" />
                <span>No file selected</span>
              </div>
            )}
          </div>

          {/* Save Button and Status */}
          <div className="flex items-center gap-3">
            {activeFile && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleFormat}
                className="h-7 text-xs text-zinc-400 hover:text-white hover:bg-white/5"
                title="Format Document (Alt+Shift+F)"
              >
                Format
              </Button>
            )}
            {activeFile && isDirty && (
              <Button
                size="sm"
                onClick={handleSaveFile}
                disabled={saving}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-all text-xs px-3 py-1.5"
              >
                {saveStatus === 'saving' && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
                {saveStatus === 'saved' && <Check className="w-3 h-3 mr-1.5" />}
                {saveStatus === 'idle' && <Save className="w-3 h-3 mr-1.5" />}
                {saveStatus === 'error' && <AlertCircle className="w-3 h-3 mr-1.5" />}
                {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : saveStatus === 'error' ? 'Failed' : 'Save'}
              </Button>
            )}

            {saveStatus === 'saved' && (
              <span className="text-xs text-emerald-400 animate-pulse">✓</span>
            )}
            {saveStatus === 'error' && (
              <span className="text-xs text-red-400">Failed to save</span>
            )}

            <div className="text-xs text-zinc-500">
              {activeFile && getLanguage(activeFile).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="flex-1 bg-[#1e1e1e]">
          {activeFile ? (
            <Editor
              height="100%"
              defaultLanguage={getLanguage(activeFile)}
              value={currentContent}
              theme="vs-dark"
              onChange={handleEditorChange}
              onMount={(editor) => {
                // @ts-ignore
                editorRef.current = editor;
              }}
              options={{
                minimap: { enabled: true, scale: 0.75 },
                fontSize: 14,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 16, bottom: 16 },
                fontFamily: "'Geist Mono', 'Fira Code', 'Consolas', monospace",
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
                cursorStyle: "line",
                smoothScrolling: true,
                bracketPairColorization: { enabled: true },
                guides: { bracketPairs: true, indentation: true },
                formatOnPaste: true,
                formatOnType: true,
              }}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 bg-gradient-to-b from-[#0A0A0A] to-black">
              <div className="w-20 h-20 rounded-2xl bg-zinc-900/50 flex items-center justify-center mb-6">
                <FileCode className="w-10 h-10 text-zinc-600" />
              </div>
              <h3 className="text-lg font-medium mb-2">No file open</h3>
              <p className="text-sm text-zinc-600">
                Select a file from the sidebar to start editing
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
"use client";

import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileCode,
  FileJson,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectState } from "@/types/project";

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

interface FileTreeProps {
  project: ProjectState;
  activeFile: string | null;
  onFileSelect: (path: string) => void;
}

// Build folder tree from flat file list
function buildFileTree(files: string[]): FileNode[] {
  const root: FileNode[] = [];
  const folderMap = new Map<string, FileNode>();

  files.forEach(filePath => {
    const parts = filePath.split('/');
    let currentPath = '';

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      currentPath = currentPath ? `${currentPath}/${part}` : part;

      if (!folderMap.has(currentPath)) {
        const node: FileNode = {
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
        };

        if (index === 0) {
          root.push(node);
        } else {
          const parentPath = parts.slice(0, index).join('/');
          const parent = folderMap.get(parentPath);
          parent?.children?.push(node);
        }

        folderMap.set(currentPath, node);
      }
    });
  });

  return root;
}

// Get file icon based on extension
function getFileIcon(fileName: string) {
  if (fileName.endsWith('.tsx') || fileName.endsWith('.ts')) {
    return <FileCode className="w-4 h-4 text-blue-400" />;
  }
  if (fileName.endsWith('.jsx') || fileName.endsWith('.js')) {
    return <FileCode className="w-4 h-4 text-yellow-400" />;
  }
  if (fileName.endsWith('.json')) {
    return <FileJson className="w-4 h-4 text-yellow-500" />;
  }
  if (fileName.endsWith('.css')) {
    return <FileText className="w-4 h-4 text-purple-400" />;
  }
  if (fileName.endsWith('.md')) {
    return <FileText className="w-4 h-4 text-blue-300" />;
  }
  if (fileName.endsWith('.png') || fileName.endsWith('.jpg') || fileName.endsWith('.svg')) {
    return <ImageIcon className="w-4 h-4 text-green-400" />;
  }
  return <FileText className="w-4 h-4 text-zinc-400" />;
}

function TreeNode({
  node,
  level,
  activeFile,
  onFileSelect,
  expandedFolders,
  toggleFolder,
}: {
  node: FileNode;
  level: number;
  activeFile: string | null;
  onFileSelect: (path: string) => void;
  expandedFolders: Set<string>;
  toggleFolder: (path: string) => void;
}) {
  const isExpanded = expandedFolders.has(node.path);
  const isActive = activeFile === node.path;

  if (node.type === 'folder') {
    return (
      <>
        <button
          onClick={() => toggleFolder(node.path)}
          className={cn(
            "w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-white/5 transition-all group rounded-md",
            "text-zinc-300"
          )}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          {isExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500 transition-transform" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-zinc-500 transition-transform" />
          )}
          {isExpanded ? (
            <FolderOpen className="w-4 h-4 text-blue-400 transition-colors" />
          ) : (
            <Folder className="w-4 h-4 text-blue-400 transition-colors" />
          )}
          <span className="truncate font-medium">{node.name}</span>
        </button>

        {isExpanded && node.children && (
          <div className="transition-all duration-200 ease-out">
            {node.children.map(child => (
              <TreeNode
                key={child.path}
                node={child}
                level={level + 1}
                activeFile={activeFile}
                onFileSelect={onFileSelect}
                expandedFolders={expandedFolders}
                toggleFolder={toggleFolder}
              />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <button
      onClick={() => onFileSelect(node.path)}
      className={cn(
        "w-full flex items-center gap-2 px-2 py-1.5 text-sm transition-all group rounded-md",
        isActive
          ? "bg-emerald-500/10 text-emerald-300 border-l-2 border-emerald-500"
          : "hover:bg-white/5 text-zinc-300 hover:text-white"
      )}
      style={{ paddingLeft: `${level * 12 + 8 + 16}px` }}
    >
      {getFileIcon(node.name)}
      <span className="truncate">{node.name}</span>
      {isActive && (
        <span className="ml-auto text-xs text-emerald-400/70">●</span>
      )}
    </button>
  );
}

export default function FileTree({ project, activeFile, onFileSelect }: FileTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(['app', 'components', 'lib']) // Default expanded folders
  );

  const frontendFiles = project.frontendFiles || {};
  const fileTree = buildFileTree(Object.keys(frontendFiles));

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  return (
    <div className="h-full bg-[#111] text-zinc-300 overflow-y-auto scrollbar-modern">
      <div className="py-2 px-1">
        {fileTree.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-zinc-500 px-4">
            <Folder className="w-8 h-8 mb-2 text-zinc-600" />
            <p className="text-sm text-center">No files yet</p>
            <p className="text-xs text-zinc-600 text-center mt-1">Ask AI to generate code</p>
          </div>
        ) : (
          fileTree.map(node => (
            <TreeNode
              key={node.path}
              node={node}
              level={0}
              activeFile={activeFile}
              onFileSelect={onFileSelect}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
            />
          ))
        )}
      </div>
    </div>
  );
}
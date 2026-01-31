// lib/kb/types.ts
/**
 * Knowledge Base Type Definitions
 * Defines the structure and interfaces for the KB system
 */

export interface KBFileMetadata {
    priority: number;
    always?: boolean;
    keywords?: string[];
    tags?: string[];
    cascade?: string[]; // Other KB files to auto-include
    scope?: string;
}

export interface KBManifest {
    kb_version: string;
    token_budget: number;
    files: Record<string, KBFileMetadata>;
}

export interface KBFileContent {
    path: string;
    version: string;
    priority: number;
    scope?: string;
    lastUpdated?: string;
    content: string;
    tokenCount: number;
}

export interface KBSelectionContext {
    prompt: string;
    agentRole: 'planner' | 'coder' | 'reviewer';
    projectStack: string[];
    mode: 'planning' | 'generation' | 'review';
    debug?: boolean;
}

export interface KBResult {
    files: KBFileContent[];
    totalTokens: number;
    debugInfo?: {
        selectedFiles: string[];
        droppedFiles?: string[];
        scores?: Record<string, number>;
    };
}

export interface KBFileFrontmatter {
    'KB-VERSION': string;
    PRIORITY: number;
    SCOPE?: string;
    'LAST-UPDATED'?: string;
}

// Vector Database Types
export interface VectorSearchResult {
    filePath: string;
    chunkIndex: number;
    text: string;
    score: number;
    priority: number;
    scope?: string;
}

export interface EmbeddingMetadata {
    model: string;
    dimensions: number;
    generatedAt: string;
}

export interface VectorIndexStats {
    totalVectors: number;
    dimension: number;
    indexFullness: number;
    lastIndexed?: string;
}


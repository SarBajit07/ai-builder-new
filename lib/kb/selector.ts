// lib/kb/selector.ts
/**
 * Knowledge Base Selection Algorithm
 * Selects relevant KB files based on context
 */

import { KBSelectionContext, KBResult, KBFileContent } from './types';
import { loadManifest, loadKBFile } from './loader';

/**
 * Calculate relevance score for a KB file based on keywords
 */
function calculateScore(
    keywords: string[] | undefined,
    prompt: string,
    stack: string[]
): number {
    if (!keywords || keywords.length === 0) {
        return 0;
    }

    const lowerPrompt = prompt.toLowerCase();
    const lowerStack = stack.map(s => s.toLowerCase());

    let score = 0;

    for (const keyword of keywords) {
        const lowerKeyword = keyword.toLowerCase();

        // Check prompt
        if (lowerPrompt.includes(lowerKeyword)) {
            score += 10;
        }

        // Check stack
        if (lowerStack.includes(lowerKeyword)) {
            score += 5;
        }
    }

    return score;
}

/**
 * Resolve cascaded KB files
 */
function resolveCascades(
    filePaths: Set<string>,
    manifest: ReturnType<typeof loadManifest>
): Set<string> {
    const resolved = new Set<string>(filePaths);
    let hasChanges = true;

    // Iteratively resolve cascades (max 5 iterations to prevent infinite loops)
    for (let i = 0; i < 5 && hasChanges; i++) {
        hasChanges = false;

        for (const filePath of Array.from(resolved)) {
            const metadata = manifest.files[filePath];
            if (metadata?.cascade) {
                for (const cascadePath of metadata.cascade) {
                    if (!resolved.has(cascadePath)) {
                        resolved.add(cascadePath);
                        hasChanges = true;
                    }
                }
            }
        }
    }

    return resolved;
}

/**
 * Select relevant KB files based on context
 */
export function selectKB(context: KBSelectionContext): KBResult {
    const manifest = loadManifest();
    const selectedPaths = new Set<string>();
    const scores: Record<string, number> = {};

    // Step 1: Include always-loaded files
    for (const [filePath, metadata] of Object.entries(manifest.files)) {
        if (metadata.always) {
            selectedPaths.add(filePath);
            scores[filePath] = 1000; // High score for always-included
        }
    }

    // Step 2: Include role-specific file
    const rolePath = `agents/${context.agentRole}.md`;
    if (manifest.files[rolePath]) {
        selectedPaths.add(rolePath);
        scores[rolePath] = 900;
    }

    // Step 3: Score and select based on keywords
    for (const [filePath, metadata] of Object.entries(manifest.files)) {
        if (selectedPaths.has(filePath)) {
            continue; // Already selected
        }

        const score = calculateScore(
            metadata.keywords,
            context.prompt,
            context.projectStack
        );

        if (score > 0) {
            selectedPaths.add(filePath);
            scores[filePath] = score;
        }
    }

    // Step 4: Resolve cascaded files
    const resolvedPaths = resolveCascades(selectedPaths, manifest);

    // Step 5: Load all selected files
    const loadedFiles: KBFileContent[] = [];
    for (const filePath of resolvedPaths) {
        const file = loadKBFile(filePath);
        if (file) {
            loadedFiles.push(file);
        }
    }

    // Step 6: Sort by priority (descending)
    loadedFiles.sort((a, b) => b.priority - a.priority);

    // Step 7: Enforce token budget
    let totalTokens = 0;
    const finalFiles: KBFileContent[] = [];
    const droppedFiles: string[] = [];

    for (const file of loadedFiles) {
        if (totalTokens + file.tokenCount <= manifest.token_budget) {
            finalFiles.push(file);
            totalTokens += file.tokenCount;
        } else {
            droppedFiles.push(file.path);
        }
    }

    const result: KBResult = {
        files: finalFiles,
        totalTokens,
    };

    // Add debug info if requested
    if (context.debug) {
        result.debugInfo = {
            selectedFiles: finalFiles.map(f => `${f.path} (v${f.version}, p${f.priority})`),
            droppedFiles: droppedFiles.length > 0 ? droppedFiles : undefined,
            scores,
        };
    }

    return result;
}

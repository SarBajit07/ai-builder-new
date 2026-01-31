import { KBSelectionContext, KBFileContent } from './types';
import { hybridSearch, getUniqueFilesFromResults } from './semantic-search';
import { loadKBFile } from './loader';

/**
 * Select KB files using semantic search (Pinecone)
 * Falls back to traditional selection if semantic search fails
 */
export async function selectKBSemantic(context: KBSelectionContext) {
    try {
        // Use hybrid search for best results (combines semantic + priority)
        const results = await hybridSearch(context, {
            topK: 20, // Fetch more to allow for deduplication
            minScore: 0.6,
            includeMetadata: true,
        });

        // Deduplicate and aggregate chunks
        const uniqueFiles = getUniqueFilesFromResults(results);

        // Limit to top 10 files
        const topFiles = uniqueFiles.slice(0, 10);

        // Load full content for selected files
        const kbFiles: (KBFileContent & { semanticScore?: number; semanticReason?: string })[] = [];

        for (const result of topFiles) {
            const file = loadKBFile(result.filePath);
            if (file) {
                kbFiles.push({
                    ...file,
                    semanticScore: result.maxScore,
                    semanticReason: `Relevance: ${(result.maxScore * 100).toFixed(1)}%`,
                });
            }
        }

        if (context.debug) {
            console.log('[KB Semantic] Selected files:', kbFiles.map(f => ({
                path: f.path,
                score: f.semanticScore,
                priority: f.priority,
            })));
        }

        return kbFiles;
    } catch (error) {
        console.error('[KB Semantic] Error:', error);
        // Fallback to traditional selection
        const { selectKB } = await import('./selector');
        const result = selectKB(context);
        return result.files as (KBFileContent & { semanticScore?: number; semanticReason?: string })[];
    }
}

/**
 * Hybrid KB selection: combines semantic search with traditional priority
 * Use this for best results
 */
export async function selectKBHybrid(context: KBSelectionContext) {
    try {
        // Get semantic results
        const semanticFiles = await selectKBSemantic(context);

        // Get traditional results
        const { selectKB } = await import('./selector');
        const traditionalResult = selectKB(context);
        const traditionalFiles = traditionalResult.files;

        // Merge and deduplicate
        const fileMap = new Map<string, KBFileContent & { combinedScore?: number; semanticScore?: number }>();

        // Add semantic files (higher weight)
        semanticFiles.forEach(file => {
            fileMap.set(file.path, {
                ...file,
                combinedScore: (file.semanticScore || 0) * 0.7 + (file.priority / 100) * 0.3,
            });
        });

        // Add traditional files (if not already included)
        traditionalFiles.forEach(file => {
            if (!fileMap.has(file.path)) {
                fileMap.set(file.path, {
                    ...file,
                    combinedScore: file.priority / 100,
                });
            }
        });

        // Sort by combined score and return top results
        const combined = Array.from(fileMap.values())
            .sort((a, b) => (b.combinedScore || 0) - (a.combinedScore || 0))
            .slice(0, 15); // Limit to top 15 files

        if (context.debug) {
            console.log('[KB Hybrid] Combined selection:', combined.map(f => ({
                path: f.path,
                score: f.combinedScore,
                semantic: f.semanticScore,
                priority: f.priority,
            })));
        }

        // Return as KBResult
        return {
            files: combined,
            totalTokens: combined.reduce((sum, f) => sum + f.tokenCount, 0)
        };
    } catch (error) {
        console.error('[KB Hybrid] Error:', error);
        // Fallback to traditional selection
        const { selectKB } = await import('./selector');
        return selectKB(context);
    }
}

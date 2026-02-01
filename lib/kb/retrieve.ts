import { semanticSearch, getUniqueFilesFromResults, SemanticSearchResult } from './semantic-search';
import { KBSelectionContext } from './types';

/**
 * Unified KB Context Retrieval Function
 * This is the main entry point for retrieving relevant KB context
 */

export interface KBContextResult {
    files: Array<{
        filePath: string;
        maxScore: number;
        priority: number;
        chunks: string[];
    }>;
    totalChunks: number;
    avgScore: number;
    debugInfo?: {
        query: string;
        topK: number;
        minScore: number;
        rawResults: number;
    };
}

/**
 * Retrieve KB context for a given user prompt
 * @param prompt - User's prompt/query
 * @param topK - Number of top results to return (default: 5)
 * @param minScore - Minimum confidence score (default: 0.65)
 * @param debug - Include debug information
 */
export async function retrieve_kb_context(
    prompt: string,
    topK: number = 5,
    minScore: number = 0.65,
    debug: boolean = false
): Promise<KBContextResult> {
    try {
        // Perform semantic search
        const searchResults = await semanticSearch(prompt, {
            topK: topK * 2, // Get more results for better aggregation
            minScore,
            includeMetadata: true,
        });

        // Aggregate chunks by file
        const uniqueFiles = getUniqueFilesFromResults(searchResults);

        // Take top K files
        const topFiles = uniqueFiles.slice(0, topK);

        // Calculate statistics
        const totalChunks = topFiles.reduce((sum, f) => sum + f.chunks.length, 0);
        const avgScore = topFiles.length > 0
            ? topFiles.reduce((sum, f) => sum + f.maxScore, 0) / topFiles.length
            : 0;

        const result: KBContextResult = {
            files: topFiles,
            totalChunks,
            avgScore,
        };

        if (debug) {
            result.debugInfo = {
                query: prompt,
                topK,
                minScore,
                rawResults: searchResults.length,
            };
        }

        return result;
    } catch (error) {
        console.error('[retrieve_kb_context] Error:', error);
        // Return empty result on error to prevent agent failures
        return {
            files: [],
            totalChunks: 0,
            avgScore: 0,
        };
    }
}

/**
 * Format KB context for injection into system prompt
 */
export function formatKBContext(kbResult: KBContextResult): string {
    if (kbResult.files.length === 0) {
        return '';
    }

    let formatted = '\n\n=== 📚 KNOWLEDGE BASE CONTEXT ===\n\n';
    formatted += `Retrieved ${kbResult.files.length} relevant KB files (avg confidence: ${(kbResult.avgScore * 100).toFixed(1)}%)\n\n`;

    kbResult.files.forEach((file, index) => {
        formatted += `### Pattern ${index + 1}: ${file.filePath}\n`;
        formatted += `Confidence: ${(file.maxScore * 100).toFixed(1)}% | Priority: ${file.priority}\n\n`;

        // Include all chunks from this file
        file.chunks.forEach((chunk, chunkIndex) => {
            formatted += `${chunk}\n\n`;
        });

        formatted += '---\n\n';
    });

    formatted += '**IMPORTANT**: Follow all patterns and rules from the above KB context in your generated code.\n';
    formatted += 'Include comments like `// KB-pattern: [pattern-name]` where applicable.\n\n';
    formatted += '=== END KNOWLEDGE BASE ===\n\n';

    return formatted;
}

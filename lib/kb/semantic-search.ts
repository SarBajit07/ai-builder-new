import { getPineconeIndex } from '../db/pinecone-config';
import { generateEmbedding } from './embeddings';
import { KBFileContent, KBSelectionContext } from './types';

/**
 * Semantic Search for Knowledge Base
 * Uses vector similarity to find relevant KB files
 */

export interface SemanticSearchResult {
    filePath: string;
    chunkIndex: number;
    text: string;
    score: number;
    priority: number;
    scope?: string;
    metadata?: Record<string, any>;
}

export interface SemanticSearchOptions {
    topK?: number;
    minScore?: number;
    scope?: string;
    includeMetadata?: boolean;
}

/**
 * Perform semantic search on KB files
 */
export const semanticSearch = async (
    query: string,
    options: SemanticSearchOptions = {}
): Promise<SemanticSearchResult[]> => {
    try {
        const {
            topK = 10,
            minScore = 0.7,
            scope,
            includeMetadata = true,
        } = options;

        // Generate embedding for the query
        const { embedding } = await generateEmbedding(query);

        // Query Pinecone
        const index = await getPineconeIndex();
        const queryOptions: any = {
            vector: embedding,
            topK,
            includeMetadata,
        };

        // Add scope filter if provided
        if (scope) {
            queryOptions.filter = { scope: { $eq: scope } };
        }

        const results = await index.query(queryOptions);

        // Format and filter results
        const searchResults: SemanticSearchResult[] = results.matches
            .filter((match) => match.score && match.score >= minScore)
            .map((match) => ({
                filePath: (match.metadata?.filePath || match.metadata?.source) as string,
                chunkIndex: match.metadata?.chunkIndex as number,
                text: match.metadata?.text as string,
                score: match.score || 0,
                priority: match.metadata?.priority as number,
                scope: match.metadata?.scope as string,
                metadata: match.metadata,
            }));

        return searchResults;
    } catch (error) {
        console.error('Error performing semantic search:', error);
        throw error;
    }
};

/**
 * Get unique KB files from search results
 * Aggregates chunks from the same file
 */
export const getUniqueFilesFromResults = (
    results: SemanticSearchResult[]
): Array<{ filePath: string; maxScore: number; priority: number; chunks: string[] }> => {
    const fileMap = new Map<string, { maxScore: number; priority: number; chunks: string[] }>();

    for (const result of results) {
        const existing = fileMap.get(result.filePath);

        if (existing) {
            existing.maxScore = Math.max(existing.maxScore, result.score);
            existing.chunks.push(result.text);
        } else {
            fileMap.set(result.filePath, {
                maxScore: result.score,
                priority: result.priority,
                chunks: [result.text],
            });
        }
    }

    return Array.from(fileMap.entries())
        .map(([filePath, data]) => ({ filePath, ...data }))
        .sort((a, b) => b.maxScore - a.maxScore);
};

/**
 * Hybrid search: Combine semantic search with priority-based filtering
 */
export const hybridSearch = async (
    context: KBSelectionContext,
    options: SemanticSearchOptions = {}
): Promise<SemanticSearchResult[]> => {
    try {
        // Perform semantic search
        const semanticResults = await semanticSearch(context.prompt, {
            ...options,
            topK: options.topK || 20,
        });

        // Apply priority boosting
        const boostedResults = semanticResults.map((result) => ({
            ...result,
            // Boost score based on priority (priority ranges from 1-10)
            score: result.score * (1 + result.priority * 0.05),
        }));

        // Re-sort by boosted score
        boostedResults.sort((a, b) => b.score - a.score);

        return boostedResults.slice(0, options.topK || 10);
    } catch (error) {
        console.error('Error performing hybrid search:', error);
        throw error;
    }
};

/**
 * Find similar KB files to a given file
 * Useful for discovering related documentation
 */
export const findSimilarFiles = async (
    filePath: string,
    topK: number = 5
): Promise<SemanticSearchResult[]> => {
    try {
        const index = await getPineconeIndex();

        // Get a chunk from the target file
        const results = await index.query({
            vector: new Array(384).fill(0), // Dummy vector
            topK: 1,
            filter: { filePath: { $eq: filePath } },
            includeMetadata: true,
        });

        if (results.matches.length === 0) {
            throw new Error(`File ${filePath} not found in index`);
        }

        // Use the first chunk's embedding to find similar files
        const targetChunk = results.matches[0];
        const similarResults = await index.query({
            id: targetChunk.id,
            topK: topK + 5, // Get extra to filter out same file
            includeMetadata: true,
        });

        // Filter out chunks from the same file
        const differentFiles = similarResults.matches
            .filter((match) => match.metadata?.filePath !== filePath)
            .slice(0, topK);

        return differentFiles.map((match) => ({
            filePath: match.metadata?.filePath as string,
            chunkIndex: match.metadata?.chunkIndex as number,
            text: match.metadata?.text as string,
            score: match.score || 0,
            priority: match.metadata?.priority as number,
            scope: match.metadata?.scope as string,
            metadata: match.metadata,
        }));
    } catch (error) {
        console.error('Error finding similar files:', error);
        throw error;
    }
};

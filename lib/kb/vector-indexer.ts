import fs from 'fs/promises';
import path from 'path';
import { getPineconeIndex } from '../db/pinecone-config';
import { generateEmbedding, generateEmbeddingsBatch, chunkText } from './embeddings';
import { KBFileContent } from './types';

/**
 * Vector Indexer for Knowledge Base
 * Indexes KB files into Pinecone for semantic search
 */

export interface IndexedChunk {
    id: string;
    text: string;
    embedding: number[];
    metadata: {
        filePath: string;
        chunkIndex: number;
        totalChunks: number;
        priority: number;
        scope?: string;
        keywords?: string[];
        version: string;
    };
}

/**
 * Index a single KB file into Pinecone
 */
export const indexKBFile = async (
    kbFile: KBFileContent,
    chunkSize: number = 500
): Promise<number> => {
    try {
        const index = await getPineconeIndex();

        // Chunk the content for better retrieval
        const chunks = chunkText(kbFile.content, chunkSize);

        console.log(`Indexing ${kbFile.path}: ${chunks.length} chunks`);

        // Generate embeddings for all chunks
        const embeddings = await generateEmbeddingsBatch(chunks);

        // Prepare vectors for Pinecone
        const vectors = chunks.map((chunk, idx) => ({
            id: `${kbFile.path.replace(/\//g, '-')}-chunk-${idx}`,
            values: embeddings[idx].embedding,
            metadata: {
                filePath: kbFile.path,
                chunkIndex: idx,
                totalChunks: chunks.length,
                priority: kbFile.priority,
                scope: kbFile.scope,
                version: kbFile.version,
                text: chunk, // Store original text for retrieval
            },
        }));

        // Upsert to Pinecone in batches
        const batchSize = 100;
        for (let i = 0; i < vectors.length; i += batchSize) {
            const batch = vectors.slice(i, i + batchSize);
            await index.upsert(batch);
        }

        console.log(`Successfully indexed ${vectors.length} chunks from ${kbFile.path}`);
        return vectors.length;
    } catch (error) {
        console.error(`Error indexing KB file ${kbFile.path}:`, error);
        throw error;
    }
};

/**
 * Index multiple KB files
 */
export const indexKBFiles = async (
    kbFiles: KBFileContent[]
): Promise<{ totalChunks: number; filesIndexed: number }> => {
    let totalChunks = 0;
    let filesIndexed = 0;

    for (const file of kbFiles) {
        try {
            const chunks = await indexKBFile(file);
            totalChunks += chunks;
            filesIndexed++;
        } catch (error) {
            console.error(`Failed to index ${file.path}:`, error);
            // Continue with other files
        }
    }

    return { totalChunks, filesIndexed };
};

/**
 * Delete vectors for a specific KB file
 */
export const deleteKBFileVectors = async (filePath: string): Promise<void> => {
    try {
        const index = await getPineconeIndex();
        const prefix = filePath.replace(/\//g, '-');

        // Delete all chunks for this file
        await index.deleteMany({ prefix });

        console.log(`Deleted vectors for ${filePath}`);
    } catch (error) {
        console.error(`Error deleting vectors for ${filePath}:`, error);
        throw error;
    }
};

/**
 * Re-index a KB file (delete old + index new)
 */
export const reindexKBFile = async (kbFile: KBFileContent): Promise<number> => {
    await deleteKBFileVectors(kbFile.path);
    return await indexKBFile(kbFile);
};

/**
 * Check if a KB file is indexed
 */
export const isKBFileIndexed = async (filePath: string): Promise<boolean> => {
    try {
        const index = await getPineconeIndex();
        const prefix = filePath.replace(/\//g, '-');

        // Query for any vector with this prefix
        const results = await index.query({
            vector: new Array(1024).fill(0), // Dummy vector
            topK: 1,
            filter: { filePath: { $eq: filePath } },
            includeMetadata: true,
        });

        return results.matches.length > 0;
    } catch (error) {
        console.error(`Error checking if ${filePath} is indexed:`, error);
        return false;
    }
};

/**
 * Get indexing statistics
 */
export const getIndexingStats = async (): Promise<{
    totalVectors: number;
    dimension: number;
    indexFullness: number;
}> => {
    try {
        const index = await getPineconeIndex();
        const stats = await index.describeIndexStats();

        return {
            totalVectors: stats.totalRecordCount || 0,
            dimension: stats.dimension || 1024,
            indexFullness: stats.indexFullness || 0,
        };
    } catch (error) {
        console.error('Error getting indexing stats:', error);
        throw error;
    }
};

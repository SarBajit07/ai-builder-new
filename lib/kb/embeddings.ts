import { pipeline, env } from '@xenova/transformers';

/**
 * Embedding Service
 * Generates vector embeddings from text using Transformers.js
 */

// Disable local model cache in development
env.cacheDir = './.cache/transformers';

let embeddingPipeline: any = null;

export interface EmbeddingResult {
    embedding: number[];
    dimensions: number;
}

/**
 * Initialize the embedding model
 * Uses all-MiniLM-L6-v2 by default (384 dimensions)
 */
const initEmbeddingModel = async () => {
    if (embeddingPipeline) {
        return embeddingPipeline;
    }

    const modelName = process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2';

    console.log(`Loading embedding model: ${modelName}`);
    embeddingPipeline = await pipeline('feature-extraction', modelName);
    console.log('Embedding model loaded successfully');

    return embeddingPipeline;
};

/**
 * Generate embedding for a single text
 */
export const generateEmbedding = async (text: string): Promise<EmbeddingResult> => {
    try {
        const model = await initEmbeddingModel();

        // Generate embedding
        const output = await model(text, { pooling: 'mean', normalize: true });

        // Convert to regular array
        const embedding = Array.from(output.data) as number[];

        return {
            embedding,
            dimensions: embedding.length,
        };
    } catch (error) {
        console.error('Error generating embedding:', error);
        throw new Error(`Failed to generate embedding: ${error}`);
    }
};

/**
 * Generate embeddings for multiple texts in batch
 * More efficient than calling generateEmbedding multiple times
 */
export const generateEmbeddingsBatch = async (
    texts: string[]
): Promise<EmbeddingResult[]> => {
    try {
        const model = await initEmbeddingModel();

        // Process in batches to avoid memory issues
        const batchSize = 10;
        const results: EmbeddingResult[] = [];

        for (let i = 0; i < texts.length; i += batchSize) {
            const batch = texts.slice(i, i + batchSize);

            const embeddings = await Promise.all(
                batch.map(async (text) => {
                    const output = await model(text, { pooling: 'mean', normalize: true });
                    const embedding = Array.from(output.data) as number[];
                    return {
                        embedding,
                        dimensions: embedding.length,
                    };
                })
            );

            results.push(...embeddings);

            // Log progress for large batches
            if (texts.length > batchSize) {
                console.log(`Processed ${Math.min(i + batchSize, texts.length)}/${texts.length} embeddings`);
            }
        }

        return results;
    } catch (error) {
        console.error('Error generating batch embeddings:', error);
        throw new Error(`Failed to generate batch embeddings: ${error}`);
    }
};

/**
 * Chunk text into smaller pieces for better retrieval
 * Useful for large documents
 */
export const chunkText = (
    text: string,
    maxChunkSize: number = 500,
    overlap: number = 50
): string[] => {
    const words = text.split(/\s+/);
    const chunks: string[] = [];

    for (let i = 0; i < words.length; i += maxChunkSize - overlap) {
        const chunk = words.slice(i, i + maxChunkSize).join(' ');
        if (chunk.trim()) {
            chunks.push(chunk);
        }
    }

    return chunks.length > 0 ? chunks : [text];
};

/**
 * Calculate cosine similarity between two vectors
 * Useful for local similarity comparison
 */
export const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
    if (vecA.length !== vecB.length) {
        throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

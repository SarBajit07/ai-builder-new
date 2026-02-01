/**
 * Embedding Service
 * Generates vector embeddings using Ollama's nomic-embed-text model (768 dimensions)
 * This ensures consistency with the KB sync script
 */

export interface EmbeddingResult {
    embedding: number[];
    dimensions: number;
}

const OLLAMA_API_URL = 'http://localhost:11434/api/embeddings';
const EMBEDDING_MODEL = 'nomic-embed-text';
const EXPECTED_DIMENSIONS = 768;

/**
 * Generate embedding for a single text using Ollama
 */
export const generateEmbedding = async (text: string): Promise<EmbeddingResult> => {
    try {
        const response = await fetch(OLLAMA_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: EMBEDDING_MODEL,
                prompt: text,
            }),
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const embedding = data.embedding as number[];

        if (!embedding || !Array.isArray(embedding)) {
            throw new Error('Invalid embedding response from Ollama');
        }

        if (embedding.length !== EXPECTED_DIMENSIONS) {
            console.warn(
                `Warning: Expected ${EXPECTED_DIMENSIONS} dimensions, got ${embedding.length}`
            );
        }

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
        // Process in batches to avoid overwhelming Ollama
        const batchSize = 5;
        const results: EmbeddingResult[] = [];

        for (let i = 0; i < texts.length; i += batchSize) {
            const batch = texts.slice(i, i + batchSize);

            const embeddings = await Promise.all(
                batch.map(async (text) => {
                    return await generateEmbedding(text);
                })
            );

            results.push(...embeddings);

            // Log progress for large batches
            if (texts.length > batchSize) {
                console.log(
                    `Processed ${Math.min(i + batchSize, texts.length)}/${texts.length} embeddings`
                );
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

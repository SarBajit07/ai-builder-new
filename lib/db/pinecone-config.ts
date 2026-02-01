import { Pinecone } from '@pinecone-database/pinecone';

/**
 * Pinecone Vector Database Configuration
 * Manages connection to Pinecone and index operations
 */

let pineconeClient: Pinecone | null = null;

export interface PineconeConfig {
    apiKey: string;
    environment?: string;
    indexName: string;
}

/**
 * Initialize Pinecone client
 */
export const initPinecone = async (): Promise<Pinecone> => {
    if (pineconeClient) {
        return pineconeClient;
    }

    const apiKey = process.env.PINECONE_API_KEY;

    if (!apiKey) {
        throw new Error('PINECONE_API_KEY is not set in environment variables');
    }

    pineconeClient = new Pinecone({
        apiKey,
    });

    return pineconeClient;
};

/**
 * Get Pinecone index for KB storage
 */
export const getPineconeIndex = async () => {
    const client = await initPinecone();
    const indexName = process.env.PINECONE_INDEX_NAME || 'ai-builder-kb';

    return client.index(indexName);
};

/**
 * Create index if it doesn't exist
 * Note: Index creation can take several minutes
 */
export const ensureIndexExists = async () => {
    const client = await initPinecone();
    const indexName = process.env.PINECONE_INDEX_NAME || 'ai-builder-kb';

    try {
        const indexes = await client.listIndexes();
        const indexExists = indexes.indexes?.some(idx => idx.name === indexName);

        if (!indexExists) {
            console.log(`Creating Pinecone index: ${indexName}`);
            await client.createIndex({
                name: indexName,
                dimension: 768, // Dimension for Ollama nomic-embed-text model
                metric: 'cosine',
                spec: {
                    serverless: {
                        cloud: 'aws',
                        region: 'us-east-1'
                    }
                }
            });

            console.log(`Index ${indexName} created successfully`);
            // Wait for index to be ready
            await new Promise(resolve => setTimeout(resolve, 60000));
        }

        return true;
    } catch (error) {
        console.error('Error ensuring index exists:', error);
        throw error;
    }
};

/**
 * Get index stats
 */
export const getIndexStats = async () => {
    const index = await getPineconeIndex();
    return await index.describeIndexStats();
};

/**
 * Delete all vectors from index (use with caution!)
 */
export const clearIndex = async () => {
    const index = await getPineconeIndex();
    await index.deleteAll();
};

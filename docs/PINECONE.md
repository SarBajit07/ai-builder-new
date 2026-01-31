# Pinecone Vector Database Integration

This project uses Pinecone as a vector database to enable semantic search for the Knowledge Base (KB). This allows the AI agent to understand the "meaning" of your request and find relevant documentation even if you don't use exact keywords.

## Features

- **Semantic Search**: Find KB files by meaning (e.g., "style button" finds Tailwind docs)
- **Hybrid Search**: Combines semantic relevance with project priority limits
- **Agent Integration**: Automatically used by the AI agent during planning and code generation
- **Automatic Indexing**: KB files are chunked and indexed automatically

## Agent Integration

The AI agent (`/api/agent`) now uses **Hybrid Semantic Search** to select context:

1. **Semantic Layer**: Finds the top 20 most relevant file chunks based on your prompt
2. **Priority Layer**: Boosts files that are core to the project stack (e.g., Next.js, React)
3. **Deduplication**: Aggregates chunks to find the most relevant unique files
4. **Context Window**: Selects the best files that fit within the token budget

This means you can give the agent vague instructions like "make it look modern" and it will automatically pull in:
- Design guidelines
- Tailwind configuration
- Component best practices

## Setup

### 1. Get Pinecone API Key

1. Sign up at [pinecone.io](https://www.pinecone.io/)
2. Create a new project (free tier available)
3. Get your API key from the dashboard

### 2. Configure Environment Variables

Update `.env.local`:

```env
PINECONE_API_KEY=your-actual-api-key-here
PINECONE_INDEX_NAME=ai-builder-kb
EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2
```

### 3. Install Dependencies

Dependencies are already installed:
- `@pinecone-database/pinecone` - Pinecone SDK
- `@xenova/transformers` - Local embeddings

## Usage

### Indexing KB Files

Index all KB files into Pinecone:

```bash
# Using the API
curl -X POST http://localhost:3000/api/kb/index \
  -H "Content-Type: application/json" \
  -d '{}'
```

Or programmatically:

```typescript
import { loadKBFiles } from '@/lib/kb/loader';
import { indexKBFiles } from '@/lib/kb/vector-indexer';

const kbFiles = await loadKBFiles();
const result = await indexKBFiles(kbFiles);
console.log(`Indexed ${result.filesIndexed} files, ${result.totalChunks} chunks`);
```

### Semantic Search

Search for relevant KB content:

```typescript
import { semanticSearch } from '@/lib/kb/semantic-search';

const results = await semanticSearch('How do I use React hooks?', {
  topK: 10,
  minScore: 0.7,
  scope: 'framework', // optional
});

results.forEach(result => {
  console.log(`${result.filePath} (score: ${result.score})`);
  console.log(result.text);
});
```

### Hybrid Search

Combine semantic search with priority-based ranking:

```typescript
import { hybridSearch } from '@/lib/kb/semantic-search';

const results = await hybridSearch({
  prompt: 'How to style components?',
  agentRole: 'coder',
  projectStack: ['react', 'tailwind'],
  mode: 'generation',
}, {
  topK: 10,
});
```

### API Endpoints

#### POST /api/kb/index
Index KB files into Pinecone

**Request:**
```json
{
  "files": ["kb/frameworks/react.md"], // optional, index specific files
  "forceReindex": false // optional
}
```

**Response:**
```json
{
  "success": true,
  "filesIndexed": 10,
  "totalChunks": 245,
  "stats": {
    "totalVectors": 245,
    "dimension": 384,
    "indexFullness": 0.001
  }
}
```

#### GET /api/kb/index
Get indexing statistics

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalVectors": 245,
    "dimension": 384,
    "indexFullness": 0.001
  }
}
```

#### POST /api/kb/search
Perform semantic search

**Request:**
```json
{
  "query": "How to use React hooks?",
  "topK": 10,
  "minScore": 0.7,
  "scope": "framework", // optional
  "hybrid": true, // use hybrid search
  "context": {
    "agentRole": "coder",
    "projectStack": ["react"],
    "mode": "generation"
  }
}
```

**Response:**
```json
{
  "success": true,
  "query": "How to use React hooks?",
  "results": [
    {
      "filePath": "kb/frameworks/react.md",
      "chunkIndex": 5,
      "text": "React hooks allow you to...",
      "score": 0.92,
      "priority": 8
    }
  ],
  "uniqueFiles": [
    {
      "filePath": "kb/frameworks/react.md",
      "maxScore": 0.92,
      "priority": 8,
      "chunks": ["..."]
    }
  ],
  "totalResults": 10,
  "uniqueFileCount": 3
}
```

## Testing

Run the test script to verify everything is working:

```bash
npx ts-node scripts/test-pinecone.ts
```

This will test:
- ✅ Pinecone connection
- ✅ Embedding generation
- ✅ Index creation
- ✅ KB file indexing
- ✅ Semantic search

## How It Works

### 1. Text to Vectors

When you index a KB file:
1. File content is split into chunks (~500 words each)
2. Each chunk is converted to a 384-dimensional vector using `all-MiniLM-L6-v2`
3. Vectors are stored in Pinecone with metadata (file path, priority, scope, etc.)

### 2. Semantic Search

When you search:
1. Your query is converted to a vector
2. Pinecone finds the most similar vectors (cosine similarity)
3. Results are ranked by similarity score
4. Hybrid mode also considers priority and scope

### 3. Hybrid Search

Combines semantic similarity with your existing KB system:
- Semantic score: How relevant is the content?
- Priority boost: High-priority files get a score boost
- Scope filtering: Only include files matching the scope

## Best Practices

1. **Index Once**: Index your KB files once, then only re-index when they change
2. **Use Hybrid Search**: Better results than pure semantic search
3. **Adjust minScore**: Lower for broader results (0.5-0.6), higher for precision (0.8+)
4. **Monitor Usage**: Check Pinecone dashboard for usage and costs
5. **Cache Embeddings**: The embedding model is cached after first use

## Troubleshooting

### "PINECONE_API_KEY is not set"
- Make sure `.env.local` has your API key
- Restart the dev server after adding the key

### "Index not found"
- The index is created automatically on first use
- Wait ~60 seconds for index creation to complete

### "Embedding model download slow"
- First run downloads the model (~90MB)
- Subsequent runs use cached model from `.cache/transformers`

### "Out of memory"
- Reduce batch size in `embeddings.ts` (currently 10)
- Index fewer files at once

## Architecture

```
KB Files (.md)
    ↓
Text Chunking (500 words)
    ↓
Embedding Generation (Transformers.js)
    ↓
Vector Storage (Pinecone)
    ↓
Semantic Search (Cosine Similarity)
    ↓
Relevant Results
```

## Next Steps

- Integrate semantic search into your KB selector
- Add automatic re-indexing when KB files change
- Create a UI for managing the vector database
- Implement caching for frequently searched queries

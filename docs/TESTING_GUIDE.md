# Quick Start: Testing Pinecone Integration

Follow these steps to test your Pinecone vector database:

## Step 1: Verify Dev Server is Running

Make sure your dev server is running:
```bash
npm run dev
```

You should see: `✓ Ready in XXXXms` and `Local: http://localhost:3000`

---

## Step 2: Test Pinecone Connection

Open a new terminal and run:

```bash
# Windows PowerShell
Invoke-RestMethod -Uri http://localhost:3000/api/kb/index -Method GET
```

**Expected Response:**
```json
{
  "success": true,
  "stats": {
    "totalVectors": 0,
    "dimension": 384,
    "indexFullness": 0
  }
}
```

✅ If you see this, Pinecone is connected!  
❌ If you get an error, check your API key in `.env.local`

---

## Step 3: Index Your KB Files

This will read all your KB files and store them in Pinecone:

```bash
# Windows PowerShell
Invoke-RestMethod -Uri http://localhost:3000/api/kb/index -Method POST -ContentType "application/json" -Body "{}"
```

**Expected Response:**
```json
{
  "success": true,
  "filesIndexed": 10,
  "totalChunks": 245,
  "stats": {
    "totalVectors": 245,
    "dimension": 384
  }
}
```

**Note:** This may take 2-5 minutes depending on how many KB files you have. The first run also downloads the embedding model (~90MB).

---

## Step 4: Test Semantic Search

Now try searching for relevant KB content:

```bash
# Windows PowerShell
$body = @{
    query = "How to use React hooks?"
    topK = 5
    minScore = 0.7
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:3000/api/kb/search -Method POST -ContentType "application/json" -Body $body
```

**Expected Response:**
```json
{
  "success": true,
  "query": "How to use React hooks?",
  "results": [
    {
      "filePath": "kb/frameworks/react.md",
      "chunkIndex": 2,
      "text": "React hooks allow you to...",
      "score": 0.92,
      "priority": 8
    }
  ],
  "totalResults": 5,
  "uniqueFileCount": 2
}
```

---

## Step 5: Try Different Queries

Test semantic understanding:

```bash
# Query 1: Styling
$body = @{ query = "How to make components look modern?" } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3000/api/kb/search -Method POST -ContentType "application/json" -Body $body

# Query 2: Authentication
$body = @{ query = "User login and authentication" } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3000/api/kb/search -Method POST -ContentType "application/json" -Body $body

# Query 3: Planning
$body = @{ query = "How should I structure my project?" } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3000/api/kb/search -Method POST -ContentType "application/json" -Body $body
```

---

## Alternative: Use the Test Script

I've created a batch file that runs all tests automatically:

```bash
# Run the test script
.\test-pinecone.bat
```

This will:
1. ✅ Test Pinecone connection
2. ✅ Index KB files
3. ✅ Test semantic search
4. ✅ Show statistics

---

## Using Browser/Postman

If you prefer a GUI, you can use:

### **Postman / Thunder Client / Bruno**

**1. Get Stats:**
- Method: `GET`
- URL: `http://localhost:3000/api/kb/index`

**2. Index Files:**
- Method: `POST`
- URL: `http://localhost:3000/api/kb/index`
- Body: `{}`

**3. Search:**
- Method: `POST`
- URL: `http://localhost:3000/api/kb/search`
- Body:
  ```json
  {
    "query": "How to use React hooks?",
    "topK": 5,
    "minScore": 0.7
  }
  ```

---

## Troubleshooting

### Error: "PINECONE_API_KEY is not set"
- Check `.env.local` has your API key
- Restart dev server: `Ctrl+C` then `npm run dev`

### Error: "Index not found"
- First time setup takes ~60 seconds to create index
- Wait a minute and try again

### Error: "Failed to generate embedding"
- First run downloads model (~90MB)
- Check internet connection
- Wait for download to complete

### Slow Indexing
- Normal: ~10-20 chunks per second
- First run is slower (downloading model)
- Subsequent runs are faster (model cached)

---

## What to Expect

### **First Run (Indexing)**
```
Loading embedding model: Xenova/all-MiniLM-L6-v2
Downloading model... (90MB)
Model loaded successfully
Indexing kb/agents/planner.md: 3 chunks
Indexing kb/agents/coder.md: 4 chunks
Indexing kb/frameworks/react.md: 12 chunks
...
Successfully indexed 10 files, 245 chunks
```

### **Search Results**
```json
{
  "results": [
    {
      "filePath": "kb/frameworks/react.md",
      "score": 0.92,  // High score = very relevant
      "text": "React hooks are functions that..."
    },
    {
      "filePath": "kb/agents/coder.md",
      "score": 0.78,  // Lower score = less relevant
      "text": "When writing React components..."
    }
  ]
}
```

**Score Guide:**
- `0.9+` = Extremely relevant
- `0.8-0.9` = Very relevant
- `0.7-0.8` = Relevant
- `< 0.7` = Somewhat relevant (filtered out by default)

---

## Next Steps

Once testing is successful:

1. ✅ **Integrate with your AI agent** - Use semantic search in your agent's KB selector
2. ✅ **Monitor usage** - Check Pinecone dashboard for vector count and queries
3. ✅ **Re-index on changes** - When you update KB files, re-index them
4. ✅ **Tune parameters** - Adjust `topK` and `minScore` for better results

See [`VECTOR_SEARCH_BENEFITS.md`](./VECTOR_SEARCH_BENEFITS.md) for integration examples.

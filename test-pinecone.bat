@echo off
echo ========================================
echo Testing Pinecone Vector Database
echo ========================================
echo.

echo [1/4] Testing Pinecone Connection...
powershell -Command "try { $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/kb/index' -Method GET; Write-Host 'SUCCESS: Connected to Pinecone' -ForegroundColor Green; $response | ConvertTo-Json } catch { Write-Host 'FAILED: Could not connect' -ForegroundColor Red; $_.Exception.Message }"
echo.

echo [2/4] Indexing KB Files...
powershell -Command "try { $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/kb/index' -Method POST -ContentType 'application/json' -Body '{}'; Write-Host 'SUCCESS: KB files indexed' -ForegroundColor Green; $response | ConvertTo-Json } catch { Write-Host 'FAILED: Could not index files' -ForegroundColor Red; $_.Exception.Message }"
echo.

echo [3/4] Testing Semantic Search...
powershell -Command "try { $body = @{ query = 'How to use React hooks?'; topK = 5 } | ConvertTo-Json; $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/kb/search' -Method POST -ContentType 'application/json' -Body $body; Write-Host 'SUCCESS: Semantic search working' -ForegroundColor Green; $response | ConvertTo-Json -Depth 3 } catch { Write-Host 'FAILED: Search failed' -ForegroundColor Red; $_.Exception.Message }"
echo.

echo [4/4] Getting Index Statistics...
powershell -Command "try { $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/kb/index' -Method GET; Write-Host 'SUCCESS: Retrieved stats' -ForegroundColor Green; Write-Host ('Total Vectors: ' + $response.stats.totalVectors); Write-Host ('Dimension: ' + $response.stats.dimension) } catch { Write-Host 'FAILED: Could not get stats' -ForegroundColor Red; $_.Exception.Message }"
echo.

echo ========================================
echo Testing Complete!
echo ========================================
pause

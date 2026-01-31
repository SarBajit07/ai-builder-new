import { NextRequest, NextResponse } from 'next/server';
import { ensureIndexExists } from '@/lib/db/pinecone-config';
import { loadKBFiles } from '@/lib/kb/loader';
import { indexKBFiles, getIndexingStats } from '@/lib/kb/vector-indexer';

/**
 * POST /api/kb/index
 * Index KB files into Pinecone
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { files, forceReindex } = body;

        // Ensure Pinecone index exists
        await ensureIndexExists();

        // Load KB files
        const kbFiles = await loadKBFiles();

        // Filter files if specific ones requested
        const filesToIndex = files
            ? kbFiles.filter((f) => files.includes(f.path))
            : kbFiles;

        if (filesToIndex.length === 0) {
            return NextResponse.json(
                { error: 'No KB files found to index' },
                { status: 404 }
            );
        }

        console.log(`Indexing ${filesToIndex.length} KB files...`);

        // Index files
        const result = await indexKBFiles(filesToIndex);

        // Get updated stats
        const stats = await getIndexingStats();

        return NextResponse.json({
            success: true,
            filesIndexed: result.filesIndexed,
            totalChunks: result.totalChunks,
            stats,
        });
    } catch (error: any) {
        console.error('Error indexing KB files:', error);
        return NextResponse.json(
            {
                error: 'Failed to index KB files',
                details: error.message,
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/kb/index
 * Get indexing statistics
 */
export async function GET() {
    try {
        const stats = await getIndexingStats();

        return NextResponse.json({
            success: true,
            stats,
        });
    } catch (error: any) {
        console.error('Error getting index stats:', error);
        return NextResponse.json(
            {
                error: 'Failed to get index stats',
                details: error.message,
            },
            { status: 500 }
        );
    }
}

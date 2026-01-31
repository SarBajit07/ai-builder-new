import { NextRequest, NextResponse } from 'next/server';
import { semanticSearch, hybridSearch, getUniqueFilesFromResults } from '@/lib/kb/semantic-search';
import { KBSelectionContext } from '@/lib/kb/types';

/**
 * POST /api/kb/search
 * Perform semantic search on KB files
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            query,
            topK = 10,
            minScore = 0.7,
            scope,
            hybrid = true,
            context,
        } = body;

        if (!query) {
            return NextResponse.json(
                { error: 'Query is required' },
                { status: 400 }
            );
        }

        let results;

        if (hybrid && context) {
            // Use hybrid search with context
            const selectionContext: KBSelectionContext = {
                prompt: query,
                agentRole: context.agentRole || 'coder',
                projectStack: context.projectStack || [],
                mode: context.mode || 'generation',
            };

            results = await hybridSearch(selectionContext, {
                topK,
                minScore,
                scope,
            });
        } else {
            // Use pure semantic search
            results = await semanticSearch(query, {
                topK,
                minScore,
                scope,
            });
        }

        // Get unique files
        const uniqueFiles = getUniqueFilesFromResults(results);

        return NextResponse.json({
            success: true,
            query,
            results,
            uniqueFiles,
            totalResults: results.length,
            uniqueFileCount: uniqueFiles.length,
        });
    } catch (error: any) {
        console.error('Error performing semantic search:', error);
        return NextResponse.json(
            {
                error: 'Failed to perform semantic search',
                details: error.message,
            },
            { status: 500 }
        );
    }
}

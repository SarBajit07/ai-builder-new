import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
    try {
        const { filePath, content, projectId } = await req.json();

        if (!filePath || typeof content !== 'string') {
            return NextResponse.json({
                success: false,
                error: 'Invalid file path or content'
            }, { status: 400 });
        }

        // Security: Only allow saving to ai-preview directory
        const previewDir = path.join(process.cwd(), 'ai-preview', projectId || 'default');
        const fullPath = path.join(previewDir, filePath);

        // Prevent path traversal attacks
        const normalizedPath = path.normalize(fullPath);
        if (!normalizedPath.startsWith(previewDir)) {
            return NextResponse.json({
                success: false,
                error: 'Invalid file path - path traversal detected'
            }, { status: 403 });
        }

        // Create directory if it doesn't exist
        await fs.mkdir(path.dirname(fullPath), { recursive: true });

        // Write file to disk
        await fs.writeFile(fullPath, content, 'utf-8');

        console.log(`[FILE SAVE] Saved ${filePath} to ${fullPath}`);

        return NextResponse.json({
            success: true,
            message: `Saved ${filePath}`,
            path: fullPath
        });
    } catch (error: any) {
        console.error('[FILE SAVE ERROR]', error);
        return NextResponse.json({
            success: false,
            error: error.message || 'Failed to save file'
        }, { status: 500 });
    }
}

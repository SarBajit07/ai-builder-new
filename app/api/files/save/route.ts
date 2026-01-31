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

        if (!projectId || projectId === 'default') {
            // In a real app, you might want to require a ProjectID. 
            // For now, if no ID we just save to disk as a fallback.
            console.warn("[FILE SAVE] No valid ProjectID provided, skipping DB sync.");
        }

        // Security: Only allow saving to ai-preview directory
        const previewDir = path.join(process.cwd(), 'ai-preview');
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
        console.log(`[FILE SAVE] Saved ${filePath} to disk.`);

        // --- DATABASE SYNC ---
        if (projectId && projectId !== 'default') {
            try {
                const { AppDataSource } = await import("@/lib/db/data-source");
                const { Project } = await import("@/lib/db/entities/Project");

                const db = await AppDataSource();
                const repo = db.getRepository(Project);

                const project = await repo.findOne({ where: { id: projectId } });
                if (project) {
                    project.frontendFiles = {
                        ...(project.frontendFiles || {}),
                        [filePath]: content
                    };
                    await repo.save(project);
                    console.log(`[FILE SAVE] Synced ${filePath} to DB for project ${projectId}`);
                }
            } catch (dbErr) {
                console.error("[FILE SAVE] DB Sync failed:", dbErr);
                // We don't fail the whole request if DB sync fails, but we log it.
            }
        }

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

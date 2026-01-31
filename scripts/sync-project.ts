import "reflect-metadata";
import fs from "fs/promises";
import path from "path";
import { DataSource } from "typeorm";
import { Project } from "../lib/db/entities/Project";
import { User } from "../lib/db/entities/User";

async function sync() {
    const projectId = process.argv[2];
    if (!projectId) {
        console.error("Usage: ts-node scripts/sync-project.ts <projectId>");
        process.exit(1);
    }

    console.log(`[SYNC] Starting sync for project: ${projectId}`);

    const AppDataSource = new DataSource({
        type: "sqlite",
        database: "db.sqlite",
        synchronize: false,
        entities: [Project, User],
    });

    await AppDataSource.initialize();
    const repo = AppDataSource.getRepository(Project);

    const project = await repo.findOne({ where: { id: projectId } });
    if (!project) {
        console.error(`[SYNC] Project ${projectId} not found in DB.`);
        process.exit(1);
    }

    const previewDir = path.join(process.cwd(), "ai-preview");

    const walk = async (dir: string, fileList: string[] = []) => {
        const files = await fs.readdir(dir);
        for (const file of files) {
            const name = path.join(dir, file);
            const stat = await fs.stat(name);
            if (stat.isDirectory()) {
                if (file === "node_modules" || file === ".next") continue;
                await walk(name, fileList);
            } else {
                fileList.push(name);
            }
        }
        return fileList;
    };

    const allFiles = await walk(previewDir);
    const frontendFiles: Record<string, string> = {};

    for (const fullPath of allFiles) {
        const relativePath = path.relative(previewDir, fullPath).replace(/\\/g, "/");

        // Skip some files we don't want in the DB project object
        if (relativePath.startsWith(".next/") || relativePath.includes("node_modules")) continue;

        const content = await fs.readFile(fullPath, "utf-8");
        frontendFiles[relativePath] = content;
        console.log(`[SYNC] Found: ${relativePath}`);
    }

    project.frontendFiles = frontendFiles;
    await repo.save(project);

    console.log(`[SYNC] Successfully synced ${Object.keys(frontendFiles).length} files to database.`);
    await AppDataSource.destroy();
}

sync().catch(console.error);

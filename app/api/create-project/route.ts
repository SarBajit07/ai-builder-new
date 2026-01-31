import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { AppDataSource } from "@/lib/db/data-source";
import { Project } from "@/lib/db/entities/Project";
import { User } from "@/lib/db/entities/User";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as { id?: string })?.id;
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const db = await AppDataSource();

        const userRepo = db.getRepository(User);
        const user = await userRepo.findOne({ where: { id: userId } });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const repo = db.getRepository(Project);

        const project = repo.create({
            name: body.name || "Untitled Project",
            frontendFiles: body.files || {},
            backendFiles: {},
            user: user,
        });

        await repo.save(project);

        return NextResponse.json(project);
    } catch (error) {
        console.error("Error creating project:", error);
        return NextResponse.json(
            { error: "Failed to create project" },
            { status: 500 }
        );
    }
}

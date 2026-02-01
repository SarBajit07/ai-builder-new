import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AppDataSource } from "@/lib/db/data-source";
import { ChatHistory } from "@/lib/db/entities/ChatHistory";
import { Project } from "@/lib/db/entities/Project";

export async function GET(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as { id?: string })?.id;
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const projectId = params.id;
        if (!projectId || projectId === "undefined") {
            return NextResponse.json([]);
        }

        const db = await AppDataSource();
        const chatRepo = db.getRepository(ChatHistory);

        // EXTRA STRICT RAW SQL for isolation
        const history = await chatRepo.query(
            "SELECT * FROM chat_history WHERE projectId = ? ORDER BY createdAt ASC",
            [projectId]
        );

        // Transform database records to ChatPanel format
        const transformedHistory = history
            .filter((msg: any) => {
                const text = msg.message || "";
                const isRestored = text.includes("Restored project to version");
                const isSaved = text.includes("Project saved successfully!");
                return !isRestored && !isSaved;
            })
            .map((msg: any) => ({
                type: msg.role === "user" ? "user" : "agent",
                content: msg.message,
                id: msg.id,
            }));

        return NextResponse.json(transformedHistory);
    } catch (error: any) {
        console.error("GET CHAT ERROR:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

export async function POST(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as { id?: string })?.id;
        if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const projectId = params.id;
        if (!projectId || projectId === "undefined") {
            return NextResponse.json({ error: "Invalid Project" }, { status: 400 });
        }

        const { role, message } = await req.json();

        const db = await AppDataSource();
        const projectRepo = db.getRepository(Project);
        const chatRepo = db.getRepository(ChatHistory);

        const project = await projectRepo.findOne({
            where: { id: projectId, user: { id: userId } },
        });

        if (!project) {
            return NextResponse.json({ error: "Not Found" }, { status: 404 });
        }

        const entry = chatRepo.create({ projectId, role, message });
        await chatRepo.save(entry);

        return NextResponse.json(entry);
    } catch (error: any) {
        console.error("POST CHAT ERROR:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as { id?: string })?.id;
        if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const projectId = params.id;
        const db = await AppDataSource();
        const chatRepo = db.getRepository(ChatHistory);

        const result = await chatRepo
            .createQueryBuilder()
            .delete()
            .from(ChatHistory)
            .where("projectId = :projectId", { projectId })
            .andWhere("(message LIKE :restorePattern OR message LIKE :savePattern)", {
                restorePattern: "%Restored project to version%",
                savePattern: "%Project saved successfully!%"
            })
            .execute();

        return NextResponse.json({ success: true, deletedCount: result.affected });
    } catch (error) {
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

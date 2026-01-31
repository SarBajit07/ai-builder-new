
import { AppDataSource } from "../lib/db/data-source";
import { User } from "../lib/db/entities/User";

async function main() {
    try {
        console.log("Initializing DB...");
        const db = await AppDataSource();
        console.log("DB Initialized:", db.isInitialized);

        const userRepo = db.getRepository(User);
        const count = await userRepo.count();
        console.log("User count:", count);
    } catch (error) {
        console.error("DB Error:", error);
        process.exit(1);
    }
}

main();

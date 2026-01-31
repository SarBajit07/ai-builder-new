
import { AppDataSource } from "../lib/db/data-source";
import { User } from "../lib/db/entities/User";

async function main() {
    try {
        const db = await AppDataSource();
        const headers = ["ID", "Email", "Role"];
        const users = await db.getRepository(User).find();

        console.log(`Found ${users.length} users:`);
        console.log(JSON.stringify(users.map(u => ({ id: u.id, email: u.email })), null, 2));

    } catch (error) {
        console.error("DB Error:", error);
    }
}

main();

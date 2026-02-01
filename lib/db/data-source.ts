import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "./entities/User";
import { Project } from "./entities/Project";
import { ChatHistory } from "./entities/ChatHistory";

const globalForDataSource = globalThis as unknown as {
  dataSource: DataSource | undefined;
};

export const AppDataSource = async () => {
  if (globalForDataSource.dataSource?.isInitialized) {
    return globalForDataSource.dataSource;
  }

  if (globalForDataSource.dataSource) {
    if (!globalForDataSource.dataSource.isInitialized) {
      await globalForDataSource.dataSource.initialize();
    }
    return globalForDataSource.dataSource;
  }

  console.log("[DB] Initializing new DataSource...");
  const ds = new DataSource({
    type: "sqlite",
    database: "db.sqlite",
    synchronize: true,
    logging: false, // Disabled logging to reduce terminal noise
    entities: [User, Project, ChatHistory],
  });

  try {
    await ds.initialize();
    console.log("[DB] DataSource initialized successfully.");
  } catch (err) {
    console.error("[DB] Failed to initialize DataSource:", err);
    throw err;
  }

  if (process.env.NODE_ENV !== "production") {
    globalForDataSource.dataSource = ds;
  }

  return ds;
};

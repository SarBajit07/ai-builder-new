import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "./entities/User";
import { Project } from "./entities/Project";

<<<<<<< HEAD
let dataSource: DataSource;

export const AppDataSource = async () => {
  if (dataSource && dataSource.isInitialized) {
    return dataSource;
  }

  dataSource = new DataSource({
    type: "sqlite",
    database: "db.sqlite",
    synchronize: true,
    logging: false,
    entities: [User, Project],
  });

  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  return dataSource;
=======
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

  const ds = new DataSource({
    type: "sqlite",
    database: "db.sqlite",
    synchronize: true,
    logging: false, // set to true only when experimental debugging needed
    entities: [User, Project],
  });

  await ds.initialize();

  if (process.env.NODE_ENV !== "production") {
    globalForDataSource.dataSource = ds;
  }

  return ds;
>>>>>>> rajni
};

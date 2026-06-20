import { Knex } from "knex";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.join(__dirname, "../../../.env") });

const config: { [key: string]: Knex.Config } = {
  development: {
    client: "pg",
    connection: process.env.DATABASE_URL || "postgres://postgres:supersecretpassword@localhost:5432/url_shortener",
    migrations: {
      directory: path.join(__dirname, "migrations"),
      tableName: "knex_migrations",
      extension: "ts"
    }
  },
  production: {
    client: "pg",
    connection: process.env.DATABASE_URL,
    migrations: {
      directory: path.join(__dirname, "migrations"),
      tableName: "knex_migrations",
      extension: "js"
    }
  }
};

export default config;
export { config };

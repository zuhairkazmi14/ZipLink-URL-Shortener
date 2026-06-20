import knex from "knex";
import config from "./knexfile";

const environment = process.env.NODE_ENV || "development";
const connectionConfig = config[environment];

if (!connectionConfig) {
  throw new Error(`Knex configuration for environment '${environment}' not found.`);
}

export const db = knex(connectionConfig);
export default db;

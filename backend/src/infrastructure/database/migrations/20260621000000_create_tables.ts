import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Enable UUID extension
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

  // Users table
  await knex.schema.createTable("users", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("uuid_generate_v4()"));
    table.string("email", 255).unique().notNullable();
    table.string("password_hash", 255).notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now()).notNullable();
  });

  // URLs table
  await knex.schema.createTable("urls", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("uuid_generate_v4()"));
    table.string("short_code", 50).unique().notNullable();
    table.text("original_url").notNullable();
    table.uuid("user_id").references("id").inTable("users").onDelete("SET NULL");
    table.timestamp("expiration_date");
    table.timestamp("created_at").defaultTo(knex.fn.now()).notNullable();

    // Index for quick short_code resolutions
    table.index(["short_code"], "idx_urls_short_code");
    // Index for dashboard query speed
    table.index(["user_id"], "idx_urls_user_id");
  });

  // Analytics table
  await knex.schema.createTable("analytics", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("uuid_generate_v4()"));
    table.uuid("url_id").references("id").inTable("urls").onDelete("CASCADE").notNullable();
    table.timestamp("timestamp").defaultTo(knex.fn.now()).notNullable();
    table.string("ip_address", 45).notNullable();
    table.string("country", 100).defaultTo("Unknown");
    table.string("device", 100).defaultTo("Unknown");

    // Index for dashboard analytics loading
    table.index(["url_id", "timestamp"], "idx_analytics_url_id_timestamp");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("analytics");
  await knex.schema.dropTableIfExists("urls");
  await knex.schema.dropTableIfExists("users");
}

import { URLRepository } from "../../../application/interfaces/URLRepository";
import { URL } from "../../../domain/entities/URL";
import { db } from "../connection";

export class KnexURLRepository implements URLRepository {
  private mapRowToEntity(row: any): URL {
    return new URL(
      row.short_code,
      row.original_url,
      row.user_id,
      row.expiration_date ? new Date(row.expiration_date) : undefined,
      row.id,
      new Date(row.created_at)
    );
  }

  async create(url: URL): Promise<URL> {
    const [row] = await db("urls")
      .insert({
        short_code: url.shortCode,
        original_url: url.originalUrl,
        user_id: url.userId || null,
        expiration_date: url.expirationDate || null
      })
      .returning(["id", "short_code", "original_url", "user_id", "expiration_date", "created_at"]);

    return this.mapRowToEntity(row);
  }

  async findByShortCode(shortCode: string): Promise<URL | null> {
    const row = await db("urls").where({ short_code: shortCode }).first();
    if (!row) return null;
    return this.mapRowToEntity(row);
  }

  async findById(id: string): Promise<URL | null> {
    const row = await db("urls").where({ id }).first();
    if (!row) return null;
    return this.mapRowToEntity(row);
  }

  async findByUserId(userId: string): Promise<URL[]> {
    const rows = await db("urls").where({ user_id: userId }).orderBy("created_at", "desc");
    return rows.map((row) => this.mapRowToEntity(row));
  }

  async delete(id: string): Promise<boolean> {
    const deletedCount = await db("urls").where({ id }).del();
    return deletedCount > 0;
  }

  async update(url: URL): Promise<URL> {
    const [row] = await db("urls")
      .where({ id: url.id })
      .update({
        short_code: url.shortCode,
        original_url: url.originalUrl,
        expiration_date: url.expirationDate || null
      })
      .returning(["id", "short_code", "original_url", "user_id", "expiration_date", "created_at"]);

    return this.mapRowToEntity(row);
  }
}

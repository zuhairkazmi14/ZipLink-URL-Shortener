import { UserRepository } from "../../../application/interfaces/UserRepository";
import { User } from "../../../domain/entities/User";
import { db } from "../connection";

export class KnexUserRepository implements UserRepository {
  async create(user: User): Promise<User> {
    const [row] = await db("users")
      .insert({
        email: user.email,
        password_hash: user.passwordHash
      })
      .returning(["id", "email", "password_hash", "created_at"]);

    return new User(row.email, row.password_hash, row.id, new Date(row.created_at));
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await db("users").where({ email }).first();
    if (!row) return null;
    return new User(row.email, row.password_hash, row.id, new Date(row.created_at));
  }

  async findById(id: string): Promise<User | null> {
    const row = await db("users").where({ id }).first();
    if (!row) return null;
    return new User(row.email, row.password_hash, row.id, new Date(row.created_at));
  }
}

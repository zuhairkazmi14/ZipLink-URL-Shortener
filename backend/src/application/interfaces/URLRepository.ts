import { URL } from "../../domain/entities/URL";

export interface URLRepository {
  create(url: URL): Promise<URL>;
  findByShortCode(shortCode: string): Promise<URL | null>;
  findById(id: string): Promise<URL | null>;
  findByUserId(userId: string): Promise<URL[]>;
  delete(id: string): Promise<boolean>;
  update(url: URL): Promise<URL>;
}

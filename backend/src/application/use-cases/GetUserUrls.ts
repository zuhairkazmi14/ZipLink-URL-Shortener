import { URLRepository } from "../interfaces/URLRepository";
import { URL } from "../../domain/entities/URL";

export class GetUserUrls {
  constructor(private urlRepository: URLRepository) {}

  async execute(userId: string): Promise<URL[]> {
    return this.urlRepository.findByUserId(userId);
  }
}

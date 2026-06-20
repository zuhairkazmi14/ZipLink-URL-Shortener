import { URLRepository } from "../interfaces/URLRepository";
import { CacheService } from "../interfaces/CacheService";

export interface DeleteURLDTO {
  id: string;
  userId: string;
}

export class DeleteURL {
  constructor(
    private urlRepository: URLRepository,
    private cacheService: CacheService
  ) {}

  async execute(dto: DeleteURLDTO): Promise<boolean> {
    const url = await this.urlRepository.findById(dto.id);
    if (!url) {
      throw new Error("Short URL not found");
    }

    if (url.userId !== dto.userId) {
      throw new Error("Unauthorized to delete this URL");
    }

    const success = await this.urlRepository.delete(dto.id);
    if (success) {
      // Clear cache to prevent stale redirects
      const cacheKey = `url:${url.shortCode}`;
      await this.cacheService.del(cacheKey);
    }

    return success;
  }
}

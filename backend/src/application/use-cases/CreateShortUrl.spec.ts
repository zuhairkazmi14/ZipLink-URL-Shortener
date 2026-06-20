import { CreateShortUrl } from "./CreateShortUrl";
import { URLRepository } from "../interfaces/URLRepository";
import { CacheService } from "../interfaces/CacheService";
import { ShortCodeGenerator } from "../interfaces/ShortCodeGenerator";
import { URL } from "../../domain/entities/URL";

describe("CreateShortUrl Use Case", () => {
  let mockUrlRepo: jest.Mocked<URLRepository>;
  let mockCacheService: jest.Mocked<CacheService>;
  let mockCodeGenerator: jest.Mocked<ShortCodeGenerator>;
  let useCase: CreateShortUrl;

  beforeEach(() => {
    mockUrlRepo = {
      create: jest.fn().mockImplementation((url: URL) => Promise.resolve(url)),
      findByShortCode: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      delete: jest.fn(),
      update: jest.fn()
    } as any;

    mockCacheService = {
      set: jest.fn().mockResolvedValue(undefined),
      get: jest.fn(),
      del: jest.fn(),
      incr: jest.fn(),
      expire: jest.fn(),
      lPush: jest.fn(),
      rPop: jest.fn()
    } as any;

    mockCodeGenerator = {
      generate: jest.fn().mockReturnValue("gen1234")
    };

    useCase = new CreateShortUrl(mockUrlRepo, mockCacheService, mockCodeGenerator);
  });

  it("should shorten a URL with a generated code", async () => {
    const res = await useCase.execute({ originalUrl: "https://example.com" });

    expect(res.shortCode).toBe("gen1234");
    expect(res.originalUrl).toBe("https://example.com");
    expect(mockUrlRepo.create).toHaveBeenCalled();
    expect(mockCacheService.set).toHaveBeenCalledWith(
      "url:gen1234",
      expect.any(String),
      expect.any(Number)
    );
  });

  it("should shorten a URL with a custom alias", async () => {
    const res = await useCase.execute({
      originalUrl: "https://example.com",
      customAlias: "custom-code"
    });

    expect(res.shortCode).toBe("custom-code");
    expect(mockUrlRepo.create).toHaveBeenCalled();
  });

  it("should throw error if custom alias has invalid characters", async () => {
    await expect(
      useCase.execute({
        originalUrl: "https://example.com",
        customAlias: "invalid code!"
      })
    ).rejects.toThrow();
  });
});

import { URL } from "./URL";

describe("URL Entity", () => {
  it("should create a valid URL instance", () => {
    const url = new URL("abc1234", "https://deepmind.google/technologies/gemini/");
    expect(url.shortCode).toBe("abc1234");
    expect(url.originalUrl).toBe("https://deepmind.google/technologies/gemini/");
    expect(url.isExpired()).toBe(false);
  });

  it("should throw error for invalid original URL formats", () => {
    expect(() => new URL("abc1234", "not-a-url")).toThrow("Invalid original URL format");
    expect(() => new URL("abc1234", "ftp://host.com")).toThrow("Invalid original URL format");
  });

  it("should detect expiration status correctly", () => {
    const expiredDate = new Date(Date.now() - 10000); // 10 seconds ago
    const activeDate = new Date(Date.now() + 10000); // 10 seconds in future

    const expiredUrl = new URL("abc1234", "https://google.com", undefined, expiredDate);
    const activeUrl = new URL("abc1234", "https://google.com", undefined, activeDate);

    expect(expiredUrl.isExpired()).toBe(true);
    expect(activeUrl.isExpired()).toBe(false);
  });
});

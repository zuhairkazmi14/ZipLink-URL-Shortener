import { User } from "./User";

describe("User Entity", () => {
  it("should create a valid User instance", () => {
    const user = new User("test@example.com", "hashedpassword123");
    expect(user.email).toBe("test@example.com");
    expect(user.passwordHash).toBe("hashedpassword123");
  });

  it("should throw error for invalid email formats", () => {
    expect(() => new User("invalidemail", "hash")).toThrow("Invalid email format");
    expect(() => new User("test@com", "hash")).toThrow("Invalid email format");
  });

  it("should throw error if password hash is empty", () => {
    expect(() => new User("test@example.com", "")).toThrow("Password hash is required");
  });
});

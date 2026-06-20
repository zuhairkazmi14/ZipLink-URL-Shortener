export class User {
  public readonly id?: string;
  public readonly email: string;
  public readonly passwordHash: string;
  public readonly createdAt?: Date;

  constructor(email: string, passwordHash: string, id?: string, createdAt?: Date) {
    if (!this.isValidEmail(email)) {
      throw new Error("Invalid email format");
    }
    if (!passwordHash) {
      throw new Error("Password hash is required");
    }

    this.email = email;
    this.passwordHash = passwordHash;
    this.id = id;
    this.createdAt = createdAt;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

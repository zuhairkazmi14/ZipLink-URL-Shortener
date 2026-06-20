import { UserRepository } from "../interfaces/UserRepository";
import { PasswordService } from "../interfaces/PasswordService";
import { User } from "../../domain/entities/User";

export interface RegisterUserDTO {
  email: string;
  password: string;
}

export class RegisterUser {
  constructor(
    private userRepository: UserRepository,
    private passwordService: PasswordService
  ) {}

  async execute(dto: RegisterUserDTO): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new Error("Email is already registered");
    }

    if (!dto.password || dto.password.length < 8) {
      throw new Error("Password must be at least 8 characters long");
    }

    const passwordHash = await this.passwordService.hash(dto.password);
    const user = new User(dto.email, passwordHash);

    return this.userRepository.create(user);
  }
}

import crypto from "crypto";
import { ShortCodeGenerator } from "../../application/interfaces/ShortCodeGenerator";

export class Base62ShortCodeGenerator implements ShortCodeGenerator {
  private readonly alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  private readonly codeLength = 7;

  generate(): string {
    let result = "";
    for (let i = 0; i < this.codeLength; i++) {
      const randomIndex = crypto.randomInt(0, this.alphabet.length);
      result += this.alphabet.charAt(randomIndex);
    }
    return result;
  }
}

import { Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class PasswordService {
  private readonly passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
  private readonly minLength = 8;
  private readonly maxLength = 128;

  validatePasswordStrength(password: string): void {
    if (!password) {
      throw new BadRequestException('Password is required');
    }

    if (password.length < this.minLength) {
      throw new BadRequestException(`Password must be at least ${this.minLength} characters long`);
    }

    if (password.length > this.maxLength) {
      throw new BadRequestException(`Password must not exceed ${this.maxLength} characters`);
    }

    if (!this.passwordRegex.test(password)) {
      throw new BadRequestException(
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      );
    }

    // Check for common passwords
    if (this.isCommonPassword(password)) {
      throw new BadRequestException('Password is too common. Please choose a more secure password');
    }

    // Check for repeated characters
    if (this.hasRepeatedCharacters(password)) {
      throw new BadRequestException('Password cannot contain more than 3 consecutive repeated characters');
    }
  }

  private isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password',
      'password123',
      '123456789',
      'qwerty123',
      'admin123',
      'welcome123',
      'letmein123'
    ];

    return commonPasswords.some(common => 
      password.toLowerCase().includes(common.toLowerCase())
    );
  }

  private hasRepeatedCharacters(password: string): boolean {
    let consecutiveCount = 1;
    
    for (let i = 1; i < password.length; i++) {
      if (password[i] === password[i - 1]) {
        consecutiveCount++;
        if (consecutiveCount > 3) {
          return true;
        }
      } else {
        consecutiveCount = 1;
      }
    }
    
    return false;
  }

  generateSecurePassword(length: number = 16): string {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const allChars = lowercase + uppercase + numbers + symbols;
    
    let password = '';
    
    // Ensure at least one character from each type
    password += this.getRandomChar(lowercase);
    password += this.getRandomChar(uppercase);
    password += this.getRandomChar(numbers);
    password += this.getRandomChar(symbols);
    
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      password += this.getRandomChar(allChars);
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  private getRandomChar(charset: string): string {
    return charset.charAt(Math.floor(Math.random() * charset.length));
  }
}
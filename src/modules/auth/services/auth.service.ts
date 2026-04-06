import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PasswordService } from './password.service';
import { ErrorService } from '../../../common/services/error.service';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../../../constants';
import { User } from '../../../database/entities';
import { LoginUserDto } from '../dto/LoginUser.dto';
import { RegisterUserDto } from '../dto/RegisterUser.dto';
import { ResetPasswordDto } from '../dto/ResetPassword.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly errorService: ErrorService,
  ) {}

  async register(registerUserDto: RegisterUserDto) {
    const { email, password, firstName, lastName } = registerUserDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      this.errorService.conflict(ERROR_MESSAGES.USER_ALREADY_EXISTS);
    }

    // Hash password
    const hashedPassword = await this.passwordService.hashPassword(password);

    // Create new user
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    await this.userRepository.save(user);

    return {
      message: SUCCESS_MESSAGES.USER_REGISTERED,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async login(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;

    // Find user by email
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      this.errorService.unauthorized(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    // Validate password
    const isPasswordValid = await this.passwordService.comparePassword(
      password,
      user.password,
    );
    if (!isPasswordValid) {
      this.errorService.unauthorized(ERROR_MESSAGES.INCORRECT_PASSWORD);
    }

    // Generate JWT token
    const token = this.jwtService.sign(
      { sub: user.id, email: user.email },
      { secret: process.env.JWT_SECRET || 'your-secret-key' },
    );

    return {
      message: SUCCESS_MESSAGES.LOGIN_SUCCESSFUL,
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, currentPassword, newPassword } = resetPasswordDto;

    // Find user by email
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      this.errorService.notFound(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    // Validate current password
    const isPasswordValid = await this.passwordService.comparePassword(
      currentPassword,
      user.password,
    );
    if (!isPasswordValid) {
      this.errorService.unauthorized(ERROR_MESSAGES.INCORRECT_PASSWORD);
    }

    // Hash new password
    const hashedNewPassword =
      await this.passwordService.hashPassword(newPassword);

    // Update user password
    user.password = hashedNewPassword;
    await this.userRepository.save(user);

    return {
      message: SUCCESS_MESSAGES.PASSWORD_RESET,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }
}

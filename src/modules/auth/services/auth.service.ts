import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { ErrorService } from '../../../common/services/error.service';
import { User } from '../../../database/entities/user.entity';
import { LoginUserDto } from '../dto/LoginUser.dto';
import { RegisterUserDto } from '../dto/RegisterUser.dto';
import { ResetPasswordDto } from '../dto/ResetPassword.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly errorService: ErrorService,
  ) {}

  // REGISTER
  async register(registerUserDto: RegisterUserDto) {
    const { email, password, firstName, lastName } = registerUserDto;

    // 1. Verificar si el usuario ya existe
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      this.errorService.conflict('El usuario ya existe');
    }

    // 2. Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Crear usuario
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    await this.userRepository.save(user);

    // 4. No devolver password
    const { password: _, ...userWithoutPassword } = user;

    return {
      message: 'Usuario registrado correctamente',
      user: userWithoutPassword,
    };
  }

  // LOGIN
  async login(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;

    // Buscar usuario
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      this.errorService.notFound('Usuario no encontrado');
    }

    // Comparar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      this.errorService.unauthorized('Contraseña incorrecta');
    }

    // Generar JWT
    const payload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = this.jwtService.sign(payload);

    // No devolver password
    const { password: _, ...userWithoutPassword } = user;

    return {
      message: 'Login exitoso',
      accessToken,
      user: userWithoutPassword,
    };
  }

  // RESET PASSWORD
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, newPassword } = resetPasswordDto;

    // Buscar usuario
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      this.errorService.notFound('Usuario no encontrado');
    }

    // Hashear nueva contraseña
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Guardar
    user.password = hashedPassword;
    await this.userRepository.save(user);

    return {
      message: 'Contraseña actualizada correctamente',
    };
  }
}

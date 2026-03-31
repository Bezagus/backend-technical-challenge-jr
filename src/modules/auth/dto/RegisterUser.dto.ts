import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Santi' })
  @IsString()
  @MinLength(2)
  firstName: string;

  @ApiProperty({ example: 'Perez' })
  @IsString()
  @MinLength(2)
  lastName: string;
}

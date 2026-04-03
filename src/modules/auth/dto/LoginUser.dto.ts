import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

import { IsPassword } from '../../../common/decorators/is-password.decorator';

export class LoginUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsPassword()
  password: string;
}

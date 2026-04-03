import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

import { IsPassword } from '../../../common/decorators/is-password.decorator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'newPassword123' })
  @IsPassword()
  newPassword: string;
}

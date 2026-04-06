import { Injectable } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';

import { APP_CONSTANTS } from '../../../constants';

@Injectable()
export class PasswordService {
  async hashPassword(password: string): Promise<string> {
    return hash(password, APP_CONSTANTS.BCRYPT_SALT_ROUNDS);
  }

  async comparePassword(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return compare(password, hashedPassword);
  }
}

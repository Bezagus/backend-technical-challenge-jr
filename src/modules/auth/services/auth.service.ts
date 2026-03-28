import { Injectable } from '@nestjs/common';

import { LoginUserDto } from '../dto/LoginUser.dto';

@Injectable()
export class AuthService {
  login(loginUserDto: LoginUserDto) {
    // TODO: implement login logic
    return { message: 'Login endpoint', email: loginUserDto.email };
  }
}

import { Injectable } from '@nestjs/common';

import { ErrorService } from '../../../common/services/error.service';
import { LoginUserDto } from '../dto/LoginUser.dto';

@Injectable()
export class AuthService {
  constructor(private readonly errorService: ErrorService) {}

  login(loginUserDto: LoginUserDto) {
    // TODO: implement login logic
    // Ejemplo de uso del ErrorService:
    //
    // if (!user) {
    //   this.errorService.notFound(ERROR_MESSAGES.USER_NOT_FOUND);
    // }
    //
    // if (!isPasswordValid) {
    //   this.errorService.unauthorized(ERROR_MESSAGES.INCORRECT_PASSWORD);
    // }
    //
    // También se puede usar con status code custom:
    // this.errorService.throw('Mensaje custom', HttpStatus.CONFLICT);

    return { message: 'Login endpoint', email: loginUserDto.email };
  }
}

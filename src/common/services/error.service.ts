import { HttpStatus, Injectable } from '@nestjs/common';

import { ERROR_MESSAGES } from '../../constants';
import { BusinessException } from '../exceptions/business.exception';

@Injectable()
export class ErrorService {
  /**
   * Lanza un error controlado con mensaje y status code custom.
   *
   * @example
   * this.errorService.throw(ERROR_MESSAGES.INCORRECT_PASSWORD, HttpStatus.UNAUTHORIZED);
   * this.errorService.throw('Email ya registrado', HttpStatus.CONFLICT);
   */
  throw(
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
  ): never {
    throw new BusinessException(message, statusCode);
  }

  badRequest(message: string): never {
    throw new BusinessException(message, HttpStatus.BAD_REQUEST);
  }

  unauthorized(message: string = ERROR_MESSAGES.UNAUTHORIZED): never {
    throw new BusinessException(message, HttpStatus.UNAUTHORIZED);
  }

  forbidden(message: string = ERROR_MESSAGES.FORBIDDEN): never {
    throw new BusinessException(message, HttpStatus.FORBIDDEN);
  }

  notFound(message: string = ERROR_MESSAGES.NOT_FOUND): never {
    throw new BusinessException(message, HttpStatus.NOT_FOUND);
  }

  conflict(message: string = ERROR_MESSAGES.CONFLICT): never {
    throw new BusinessException(message, HttpStatus.CONFLICT);
  }
}

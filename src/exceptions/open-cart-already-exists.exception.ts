import { DomainException } from './domain.exception';

export class OpenCartAlreadyExistsException extends DomainException {
  readonly errorCode = 'OPEN_CART_ALREADY_EXISTS';
  readonly httpStatus = 409;

  constructor(userId: string) {
    super(`User already has an open cart.`, { userId });
  }
}

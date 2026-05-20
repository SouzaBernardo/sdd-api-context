import { DomainException } from './domain.exception';

export class InvalidCartIdException extends DomainException {
  readonly errorCode = 'INVALID_CART_ID';
  readonly httpStatus = 400;

  constructor(cartId: string) {
    super(`Invalid cart ID format.`, { cartId });
  }
}

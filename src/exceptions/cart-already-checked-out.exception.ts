import { DomainException } from './domain.exception';

export class CartAlreadyCheckedOutException extends DomainException {
  readonly errorCode = 'CART_ALREADY_CHECKED_OUT';
  readonly httpStatus = 409;

  constructor(cartId: string) {
    super(`Cart has already been checked out.`, { cartId });
  }
}

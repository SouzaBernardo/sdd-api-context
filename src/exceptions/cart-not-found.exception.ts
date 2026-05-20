import { DomainException } from './domain.exception';

export class CartNotFoundException extends DomainException {
  readonly errorCode = 'CART_NOT_FOUND';
  readonly httpStatus = 404;

  constructor(cartId: string) {
    super(`Cart not found.`, { cartId });
  }
}

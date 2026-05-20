import { DomainException } from './domain.exception';

export class CartExpiredException extends DomainException {
  readonly errorCode = 'CART_EXPIRED';
  readonly httpStatus = 410;

  constructor(cartId: string) {
    super(`Cart has expired.`, { cartId });
  }
}

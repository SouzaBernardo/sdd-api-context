import { DomainException } from './domain.exception';

export class EmptyCartException extends DomainException {
  readonly errorCode = 'EMPTY_CART';
  readonly httpStatus = 409;

  constructor(cartId: string) {
    super(`Cart is empty.`, { cartId });
  }
}

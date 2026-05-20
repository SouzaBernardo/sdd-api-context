import { DomainException } from './domain.exception';

export class CartItemLimitExceededException extends DomainException {
  readonly errorCode = 'CART_ITEM_LIMIT_EXCEEDED';
  readonly httpStatus = 409;

  constructor(limit: number) {
    super(`Cart item limit of ${limit} has been exceeded.`, { limit });
  }
}

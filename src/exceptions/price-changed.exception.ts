import { DomainException } from './domain.exception';

export class PriceChangedException extends DomainException {
  readonly errorCode = 'PRICE_CHANGED';
  readonly httpStatus = 409;

  constructor(productId: string, oldPrice: number, newPrice: number) {
    super(`Product price has changed.`, { productId, oldPrice, newPrice });
  }
}

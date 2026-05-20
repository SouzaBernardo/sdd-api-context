import { DomainException } from './domain.exception';

export class ProductUnavailableException extends DomainException {
  readonly errorCode = 'PRODUCT_UNAVAILABLE';
  readonly httpStatus = 409;

  constructor(productId: string) {
    super(`Product is not available.`, { productId });
  }
}

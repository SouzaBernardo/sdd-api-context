import { DomainException } from './domain.exception';

export class ProductNotFoundException extends DomainException {
  readonly errorCode = 'PRODUCT_NOT_FOUND';
  readonly httpStatus = 404;

  constructor(productId: string) {
    super(`Product not found.`, { productId });
  }
}

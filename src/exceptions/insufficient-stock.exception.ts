import { DomainException } from './domain.exception';

export class InsufficientStockException extends DomainException {
  readonly errorCode = 'INSUFFICIENT_STOCK';
  readonly httpStatus = 409;

  constructor(productId: string, available: number, requested: number) {
    super(`Insufficient stock for product.`, { productId, available, requested });
  }
}

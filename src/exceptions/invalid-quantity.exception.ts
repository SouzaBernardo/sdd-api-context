import { DomainException } from './domain.exception';

export class InvalidQuantityException extends DomainException {
  readonly errorCode = 'INVALID_QUANTITY';
  readonly httpStatus: number;

  constructor(httpStatus: 400 | 422 = 400) {
    super('Quantity must be a positive integer.');
    this.httpStatus = httpStatus;
  }
}

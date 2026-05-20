import { DomainException } from './domain.exception';

export class CartNotEditableException extends DomainException {
  readonly errorCode = 'CART_NOT_EDITABLE';
  readonly httpStatus = 409;

  constructor(status: string) {
    super(`Cart is not editable. Current status: ${status}.`, { status });
  }
}

import { DomainException } from './domain.exception';

export class InvalidCartStateException extends DomainException {
  readonly errorCode = 'INVALID_CART_STATE';
  readonly httpStatus = 422;

  constructor(message: string, details?: Record<string, unknown>) {
    super(message, details);
  }
}

import { DomainException } from './domain.exception';

export class UserNotFoundException extends DomainException {
  readonly errorCode = 'USER_NOT_FOUND';
  readonly httpStatus = 404;

  constructor(userId: string) {
    super(`User not found.`, { userId });
  }
}

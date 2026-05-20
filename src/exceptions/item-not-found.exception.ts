import { DomainException } from './domain.exception';

export class ItemNotFoundException extends DomainException {
  readonly errorCode = 'ITEM_NOT_FOUND';
  readonly httpStatus = 404;

  constructor(itemId: string) {
    super(`Item not found.`, { itemId });
  }
}

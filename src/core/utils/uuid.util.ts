import { InvalidCartIdException } from '../../exceptions/invalid-cart-id.exception';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUUID(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function validateCartId(cartId: string): void {
  if (!isValidUUID(cartId)) {
    throw new InvalidCartIdException(cartId);
  }
}

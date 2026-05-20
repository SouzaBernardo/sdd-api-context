import { InMemoryCartRepository } from '../../src/repositories/in-memory-cart.repository';
import { Cart } from '../../src/domain/cart.entity';
import { CartStatus } from '../../src/domain/cart-status.enum';

describe('InMemoryCartRepository', () => {
  let repository: InMemoryCartRepository;
  const userId = 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001';
  const userId2 = 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0002';

  beforeEach(() => {
    repository = new InMemoryCartRepository();
  });

  describe('save and findById', () => {
    it('should save a cart and retrieve it by id', async () => {
      const cart = new Cart({ userId });
      await repository.save(cart);

      const found = await repository.findById(cart.id);
      expect(found).not.toBeNull();
      expect(found?.id).toBe(cart.id);
      expect(found?.userId).toBe(userId);
    });

    it('should return null for non-existent cart id', async () => {
      const found = await repository.findById('non-existent-id');
      expect(found).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return all carts for a user', async () => {
      const cart1 = new Cart({ userId });
      const cart2 = new Cart({ userId });
      cart2.status = CartStatus.CHECKED_OUT;
      const cart3 = new Cart({ userId: userId2 });

      await repository.save(cart1);
      await repository.save(cart2);
      await repository.save(cart3);

      const carts = await repository.findByUserId(userId);
      expect(carts).toHaveLength(2);
      expect(carts.every((c) => c.userId === userId)).toBe(true);
    });

    it('should return empty array if user has no carts', async () => {
      const carts = await repository.findByUserId('unknown-user');
      expect(carts).toHaveLength(0);
    });
  });

  describe('findOpenCartByUserId', () => {
    it('should return the open cart for a user', async () => {
      const openCart = new Cart({ userId });
      const checkedOutCart = new Cart({ userId });
      checkedOutCart.status = CartStatus.CHECKED_OUT;

      await repository.save(openCart);
      await repository.save(checkedOutCart);

      const found = await repository.findOpenCartByUserId(userId);
      expect(found).not.toBeNull();
      expect(found?.id).toBe(openCart.id);
      expect(found?.status).toBe(CartStatus.OPEN);
    });

    it('should return null if user has no open cart', async () => {
      const checkedOutCart = new Cart({ userId });
      checkedOutCart.status = CartStatus.CHECKED_OUT;
      await repository.save(checkedOutCart);

      const found = await repository.findOpenCartByUserId(userId);
      expect(found).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete a cart', async () => {
      const cart = new Cart({ userId });
      await repository.save(cart);

      await repository.delete(cart.id);

      const found = await repository.findById(cart.id);
      expect(found).toBeNull();
    });

    it('should not throw when deleting non-existent cart', async () => {
      await expect(repository.delete('non-existent-id')).resolves.not.toThrow();
    });
  });
});

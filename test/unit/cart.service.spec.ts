import { Test, TestingModule } from '@nestjs/testing';
import { CartService } from '../../src/services/cart.service';
import { CART_REPOSITORY, PRODUCT_REPOSITORY, USER_REPOSITORY } from '../../src/repositories/tokens';
import { ICartRepository } from '../../src/repositories/cart.repository.interface';
import { IProductRepository } from '../../src/repositories/product.repository.interface';
import { IUserRepository } from '../../src/repositories/user.repository.interface';
import { Cart } from '../../src/domain/cart.entity';
import { CartStatus } from '../../src/domain/cart-status.enum';
import {
  CartNotFoundException,
  UserNotFoundException,
  OpenCartAlreadyExistsException,
  ProductNotFoundException,
  ItemNotFoundException,
  EmptyCartException,
} from '../../src/exceptions';
import { Product } from '../../src/models/product.model';
import { User } from '../../src/models/user.model';

const mockUser: User = {
  id: 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001',
  name: 'Test User',
  email: 'test@example.com',
};

const mockProduct: Product = {
  id: 'prod-1',
  name: 'Test Product',
  description: 'Test description',
  price: 100.0,
  available: true,
  stockQuantity: 10,
};

describe('CartService', () => {
  let service: CartService;
  let cartRepository: jest.Mocked<ICartRepository>;
  let productRepository: jest.Mocked<IProductRepository>;
  let userRepository: jest.Mocked<IUserRepository>;

  beforeEach(async () => {
    const mockCartRepository: jest.Mocked<ICartRepository> = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findOpenCartByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      clearAll: jest.fn(),
    };

    const mockProductRepository: jest.Mocked<IProductRepository> = {
      findById: jest.fn(),
      findAll: jest.fn(),
      updateForTest: jest.fn(),
      resetToDefaults: jest.fn(),
    };

    const mockUserRepository: jest.Mocked<IUserRepository> = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: CART_REPOSITORY, useValue: mockCartRepository },
        { provide: PRODUCT_REPOSITORY, useValue: mockProductRepository },
        { provide: USER_REPOSITORY, useValue: mockUserRepository },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    cartRepository = module.get(CART_REPOSITORY);
    productRepository = module.get(PRODUCT_REPOSITORY);
    userRepository = module.get(USER_REPOSITORY);
  });

  describe('createCart', () => {
    it('should create a cart successfully', async () => {
      userRepository.findById.mockResolvedValue(mockUser);
      cartRepository.findOpenCartByUserId.mockResolvedValue(null);
      cartRepository.save.mockImplementation(async (cart) => cart);

      const result = await service.createCart(mockUser.id);

      expect(result.userId).toBe(mockUser.id);
      expect(result.status).toBe(CartStatus.OPEN);
      expect(result.items).toHaveLength(0);
      expect(result.totalAmount).toBe(0);
    });

    it('should throw UserNotFoundException if user not found', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.createCart('unknown-user')).rejects.toThrow(
        UserNotFoundException,
      );
    });

    it('should throw OpenCartAlreadyExistsException if open cart exists', async () => {
      userRepository.findById.mockResolvedValue(mockUser);
      const existingCart = new Cart({ userId: mockUser.id });
      cartRepository.findOpenCartByUserId.mockResolvedValue(existingCart);

      await expect(service.createCart(mockUser.id)).rejects.toThrow(
        OpenCartAlreadyExistsException,
      );
    });
  });

  describe('getCart', () => {
    it('should return a cart successfully', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);

      const result = await service.getCart(cart.id);

      expect(result.id).toBe(cart.id);
      expect(result.userId).toBe(mockUser.id);
    });

    it('should throw CartNotFoundException if cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(
        service.getCart('f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001'),
      ).rejects.toThrow(CartNotFoundException);
    });
  });

  describe('addItem', () => {
    it('should add an item to the cart successfully', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);
      productRepository.findById.mockResolvedValue(mockProduct);
      cartRepository.save.mockImplementation(async (c) => c);

      await service.addItem(cart.id, mockProduct.id, 2);

      expect(cartRepository.save).toHaveBeenCalled();
    });

    it('should throw CartNotFoundException if cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(
        service.addItem(
          'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001',
          mockProduct.id,
          1,
        ),
      ).rejects.toThrow(CartNotFoundException);
    });

    it('should throw ProductNotFoundException if product not found', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);
      productRepository.findById.mockResolvedValue(null);

      await expect(
        service.addItem(cart.id, 'unknown-product', 1),
      ).rejects.toThrow(ProductNotFoundException);
    });

    it('should throw CartNotEditableException if cart is checked out', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cart.status = CartStatus.CHECKED_OUT;
      cartRepository.findById.mockResolvedValue(cart);
      productRepository.findById.mockResolvedValue(mockProduct);

      const { CartNotEditableException } = await import('../../src/exceptions');
      await expect(
        service.addItem(cart.id, mockProduct.id, 1),
      ).rejects.toThrow(CartNotEditableException);
    });

    it('should throw InsufficientStockException if quantity exceeds stock', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);
      const lowStockProduct: Product = { ...mockProduct, stockQuantity: 2 };
      productRepository.findById.mockResolvedValue(lowStockProduct);

      const { InsufficientStockException } = await import('../../src/exceptions');
      await expect(service.addItem(cart.id, mockProduct.id, 5)).rejects.toThrow(
        InsufficientStockException,
      );
    });
  });

  describe('updateItemQuantity', () => {
    it('should update item quantity successfully', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cart.addItem(mockProduct, 1);
      const itemId = cart.items[0].id;
      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.save.mockImplementation(async (c) => c);

      await service.updateItemQuantity(cart.id, itemId, 3);

      expect(cart.items[0].quantity).toBe(3);
    });

    it('should throw CartNotFoundException if cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(
        service.updateItemQuantity(
          'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001',
          'some-item-id',
          2,
        ),
      ).rejects.toThrow(CartNotFoundException);
    });

    it('should throw ItemNotFoundException if item not found', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);

      await expect(
        service.updateItemQuantity(cart.id, 'nonexistent-item-id', 2),
      ).rejects.toThrow(ItemNotFoundException);
    });
  });

  describe('removeItem', () => {
    it('should remove an item successfully', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cart.addItem(mockProduct, 1);
      const itemId = cart.items[0].id;
      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.save.mockImplementation(async (c) => c);

      await service.removeItem(cart.id, itemId);

      expect(cart.items).toHaveLength(0);
    });

    it('should throw CartNotFoundException if cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(
        service.removeItem(
          'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001',
          'some-item-id',
        ),
      ).rejects.toThrow(CartNotFoundException);
    });

    it('should throw ItemNotFoundException if item not found', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);

      await expect(
        service.removeItem(cart.id, 'nonexistent-item-id'),
      ).rejects.toThrow(ItemNotFoundException);
    });
  });

  describe('clearCart', () => {
    it('should clear cart successfully', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cart.addItem(mockProduct, 2);
      cartRepository.findById.mockResolvedValue(cart);
      cartRepository.save.mockImplementation(async (c) => c);

      await service.clearCart(cart.id);

      expect(cart.items).toHaveLength(0);
    });
  });

  describe('checkout', () => {
    it('should checkout successfully', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cart.addItem(mockProduct, 1);
      cartRepository.findById.mockResolvedValue(cart);
      productRepository.findById.mockResolvedValue(mockProduct);
      cartRepository.save.mockImplementation(async (c) => c);

      const result = await service.checkout(cart.id);

      expect(result.cartId).toBe(cart.id);
      expect(result.status).toBe(CartStatus.CHECKED_OUT);
      expect(result.checkedOutAt).toBeDefined();
    });

    it('should throw CartNotFoundException if cart not found', async () => {
      cartRepository.findById.mockResolvedValue(null);

      await expect(
        service.checkout('f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001'),
      ).rejects.toThrow(CartNotFoundException);
    });

    it('should throw EmptyCartException if cart is empty', async () => {
      const cart = new Cart({ userId: mockUser.id });
      cartRepository.findById.mockResolvedValue(cart);

      await expect(service.checkout(cart.id)).rejects.toThrow(EmptyCartException);
    });
  });
});

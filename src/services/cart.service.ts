import { Inject, Injectable } from '@nestjs/common';
import { Cart } from '../domain/cart.entity';
import { CartStatus } from '../domain/cart-status.enum';
import { ICartRepository } from '../repositories/cart.repository.interface';
import { IProductRepository } from '../repositories/product.repository.interface';
import { IUserRepository } from '../repositories/user.repository.interface';
import {
  CART_REPOSITORY,
  PRODUCT_REPOSITORY,
  USER_REPOSITORY,
} from '../repositories/tokens';
import {
  CartNotFoundException,
  CartExpiredException,
  UserNotFoundException,
  OpenCartAlreadyExistsException,
  ProductNotFoundException,
  InvalidQuantityException,
} from '../exceptions';
import { validateCartId } from '../core/utils/uuid.util';
import {
  CartResponseDto,
  CartItemResponseDto,
  CheckoutResponseDto,
} from '../dtos';
import { Product } from '../models/product.model';

@Injectable()
export class CartService {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly cartRepository: ICartRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async createCart(userId: string): Promise<CartResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundException(userId);
    }

    const existingOpenCart =
      await this.cartRepository.findOpenCartByUserId(userId);
    if (existingOpenCart) {
      throw new OpenCartAlreadyExistsException(userId);
    }

    const cart = new Cart({ userId });
    await this.cartRepository.save(cart);
    return this.toCartResponseDto(cart);
  }

  async getCart(cartId: string): Promise<CartResponseDto> {
    validateCartId(cartId);

    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }
    if (cart.status === CartStatus.EXPIRED) {
      throw new CartExpiredException(cartId);
    }

    return this.toCartResponseDto(cart);
  }

  async addItem(
    cartId: string,
    productId: string,
    quantity: number,
  ): Promise<void> {
    if (quantity <= 0) throw new InvalidQuantityException(400);

    validateCartId(cartId);

    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    cart.addItem(product, quantity);
    await this.cartRepository.save(cart);
  }

  async updateItemQuantity(
    cartId: string,
    itemId: string,
    quantity: number,
  ): Promise<void> {
    if (quantity === 0) throw new InvalidQuantityException(400);
    if (quantity < 0) throw new InvalidQuantityException(422);

    validateCartId(cartId);

    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }

    const item = cart.items.find((i) => i.id === itemId);
    const product = item
      ? await this.productRepository.findById(item.productId)
      : undefined;

    cart.updateItemQuantity(itemId, quantity, product ?? undefined);
    await this.cartRepository.save(cart);
  }

  async removeItem(cartId: string, itemId: string): Promise<void> {
    validateCartId(cartId);

    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }

    cart.removeItem(itemId);
    await this.cartRepository.save(cart);
  }

  async clearCart(cartId: string): Promise<void> {
    validateCartId(cartId);

    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }

    cart.clearItems();
    await this.cartRepository.save(cart);
  }

  async checkout(cartId: string): Promise<CheckoutResponseDto> {
    validateCartId(cartId);

    const cart = await this.cartRepository.findById(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }

    const productMap = new Map<string, Product>();
    for (const item of cart.items) {
      const product = await this.productRepository.findById(item.productId);
      if (product) {
        productMap.set(item.productId, product);
      }
    }

    const result = cart.checkout(productMap);
    await this.cartRepository.save(cart);

    return {
      cartId: cart.id,
      status: cart.status,
      totalAmount: cart.totalAmount,
      checkedOutAt: result.checkedOutAt.toISOString(),
    };
  }

  private toCartResponseDto(cart: Cart): CartResponseDto {
    const items: CartItemResponseDto[] = cart.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
    }));

    return {
      id: cart.id,
      userId: cart.userId,
      status: cart.status,
      items,
      totalAmount: cart.totalAmount,
    };
  }
}

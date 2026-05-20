import { Injectable } from '@nestjs/common';
import { Cart } from '../domain/cart.entity';
import { CartStatus } from '../domain/cart-status.enum';
import { ICartRepository } from './cart.repository.interface';

@Injectable()
export class InMemoryCartRepository implements ICartRepository {
  private readonly carts: Map<string, Cart> = new Map();

  async findById(id: string): Promise<Cart | null> {
    return this.carts.get(id) ?? null;
  }

  async findByUserId(userId: string): Promise<Cart[]> {
    return Array.from(this.carts.values()).filter(
      (cart) => cart.userId === userId,
    );
  }

  async findOpenCartByUserId(userId: string): Promise<Cart | null> {
    for (const cart of this.carts.values()) {
      if (cart.userId === userId && cart.status === CartStatus.OPEN) {
        return cart;
      }
    }
    return null;
  }

  async save(cart: Cart): Promise<Cart> {
    this.carts.set(cart.id, cart);
    return cart;
  }

  async delete(id: string): Promise<void> {
    this.carts.delete(id);
  }

  async clearAll(): Promise<void> {
    this.carts.clear();
  }
}

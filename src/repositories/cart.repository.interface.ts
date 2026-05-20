import { Cart } from '../domain/cart.entity';

export interface ICartRepository {
  findById(id: string): Promise<Cart | null>;
  findByUserId(userId: string): Promise<Cart[]>;
  findOpenCartByUserId(userId: string): Promise<Cart | null>;
  save(cart: Cart): Promise<Cart>;
  delete(id: string): Promise<void>;
  clearAll(): Promise<void>;
}

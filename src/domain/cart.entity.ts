import { v4 as uuidv4 } from 'uuid';
import { CartStatus } from './cart-status.enum';
import { CartItem } from './cart-item.entity';
import { Product } from '../models/product.model';
import {
  CartNotEditableException,
  CartItemLimitExceededException,
  InsufficientStockException,
  ProductUnavailableException,
  ItemNotFoundException,
  EmptyCartException,
  PriceChangedException,
  CartAlreadyCheckedOutException,
  InvalidCartStateException,
} from '../exceptions';

export interface CheckoutResult {
  checkedOutAt: Date;
}

const MAX_ITEMS = 20;

export class Cart {
  id: string;
  userId: string;
  status: CartStatus;
  items: CartItem[];
  totalAmount: number;
  version: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(params: { userId: string }) {
    this.id = uuidv4();
    this.userId = params.userId;
    this.status = CartStatus.OPEN;
    this.items = [];
    this.totalAmount = 0;
    this.version = 1;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  addItem(product: Product, quantity: number): void {
    if (this.status !== CartStatus.OPEN) {
      throw new CartNotEditableException(this.status);
    }

    if (!product.available) {
      throw new ProductUnavailableException(product.id);
    }

    const existingItem = this.items.find(
      (item) => item.productId === product.id,
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.stockQuantity) {
        throw new InsufficientStockException(product.id, product.stockQuantity, newQuantity);
      }
      existingItem.quantity = newQuantity;
      existingItem.recalculateTotalPrice();
    } else {
      if (this.items.length >= MAX_ITEMS) {
        throw new CartItemLimitExceededException(MAX_ITEMS);
      }
      if (quantity > product.stockQuantity) {
        throw new InsufficientStockException(product.id, product.stockQuantity, quantity);
      }
      const newItem = new CartItem({
        cartId: this.id,
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice: product.price,
      });
      this.items.push(newItem);
    }

    this.recalculateTotal();
    this.version++;
    this.updatedAt = new Date();
  }

  updateItemQuantity(itemId: string, quantity: number, product?: Product): void {
    if (this.status !== CartStatus.OPEN) {
      throw new CartNotEditableException(this.status);
    }

    const item = this.items.find((i) => i.id === itemId);
    if (!item) {
      throw new ItemNotFoundException(itemId);
    }

    if (product && quantity > product.stockQuantity) {
      throw new InsufficientStockException(product.id, product.stockQuantity, quantity);
    }

    item.quantity = quantity;
    item.recalculateTotalPrice();

    this.recalculateTotal();
    this.version++;
    this.updatedAt = new Date();
  }

  removeItem(itemId: string): void {
    if (this.status !== CartStatus.OPEN) {
      throw new CartNotEditableException(this.status);
    }

    const itemIndex = this.items.findIndex((i) => i.id === itemId);
    if (itemIndex === -1) {
      throw new ItemNotFoundException(itemId);
    }

    this.items.splice(itemIndex, 1);
    this.recalculateTotal();
    this.version++;
    this.updatedAt = new Date();
  }

  clearItems(): void {
    if (this.status !== CartStatus.OPEN) {
      throw new CartNotEditableException(this.status);
    }

    this.items = [];
    this.totalAmount = 0;
    this.version++;
    this.updatedAt = new Date();
  }

  checkout(products: Map<string, Product>): CheckoutResult {
    if (this.status === CartStatus.CHECKED_OUT) {
      throw new CartAlreadyCheckedOutException(this.id);
    }

    if (this.status !== CartStatus.OPEN) {
      throw new CartNotEditableException(this.status);
    }

    if (this.items.length === 0) {
      throw new EmptyCartException(this.id);
    }

    for (const item of this.items) {
      if (!item.unitPrice || item.unitPrice <= 0) {
        throw new InvalidCartStateException(
          `Item ${item.id} has an invalid unit price: ${item.unitPrice}`,
        );
      }

      const product = products.get(item.productId);
      if (!product) {
        throw new ProductUnavailableException(item.productId);
      }

      if (!product.available) {
        throw new ProductUnavailableException(product.id);
      }

      if (item.quantity > product.stockQuantity) {
        throw new InsufficientStockException(
          product.id,
          product.stockQuantity,
          item.quantity,
        );
      }

      if (item.unitPrice !== product.price) {
        throw new PriceChangedException(product.id, item.unitPrice, product.price);
      }
    }

    this.status = CartStatus.CHECKED_OUT;
    this.version++;
    this.updatedAt = new Date();

    const checkedOutAt = new Date();
    return { checkedOutAt };
  }

  recalculateTotal(): void {
    this.totalAmount = this.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
  }
}

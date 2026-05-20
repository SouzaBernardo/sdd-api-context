import { v4 as uuidv4 } from 'uuid';

export class CartItem {
  id: string;
  cartId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;

  constructor(params: {
    cartId: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }) {
    this.id = uuidv4();
    this.cartId = params.cartId;
    this.productId = params.productId;
    this.productName = params.productName;
    this.quantity = params.quantity;
    this.unitPrice = params.unitPrice;
    this.totalPrice = params.quantity * params.unitPrice;
  }

  recalculateTotalPrice(): void {
    this.totalPrice = this.quantity * this.unitPrice;
  }
}

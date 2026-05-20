import { Product } from '../models/product.model';

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  findAll(): Promise<Product[]>;
  updateForTest(id: string, data: Partial<Product>): Promise<void>;
  resetToDefaults(): Promise<void>;
}

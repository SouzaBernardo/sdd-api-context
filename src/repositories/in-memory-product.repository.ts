import { Injectable } from '@nestjs/common';
import { Product } from '../models/product.model';
import { IProductRepository } from './product.repository.interface';

const DEFAULT_PRODUCTS: [string, Product][] = [
  [
    'prod-1',
    {
      id: 'prod-1',
      name: 'Teclado Mecânico',
      description: 'Teclado mecânico de alta qualidade',
      price: 300.0,
      available: true,
      stockQuantity: 50,
    },
  ],
  [
    'prod-2',
    {
      id: 'prod-2',
      name: 'Mouse Gamer',
      description: 'Mouse gamer de alta precisão',
      price: 150.0,
      available: true,
      stockQuantity: 100,
    },
  ],
  [
    'prod-3',
    {
      id: 'prod-3',
      name: 'Monitor 4K',
      description: 'Monitor 4K de alta resolução',
      price: 2500.0,
      available: true,
      stockQuantity: 10,
    },
  ],
  [
    'prod-4',
    {
      id: 'prod-4',
      name: 'Headset USB',
      description: 'Headset USB sem estoque',
      price: 200.0,
      available: false,
      stockQuantity: 0,
    },
  ],
  [
    'prod-5',
    {
      id: 'prod-5',
      name: 'Webcam HD',
      description: 'Webcam HD de alta qualidade',
      price: 350.0,
      available: true,
      stockQuantity: 5,
    },
  ],
];

@Injectable()
export class InMemoryProductRepository implements IProductRepository {
  private readonly products: Map<string, Product> = new Map(
    DEFAULT_PRODUCTS.map(([k, v]) => [k, { ...v }]),
  );

  async findById(id: string): Promise<Product | null> {
    return this.products.get(id) ?? null;
  }

  async findAll(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async updateForTest(id: string, data: Partial<Product>): Promise<void> {
    const product = this.products.get(id);
    if (product) {
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined) {
          (product as unknown as Record<string, unknown>)[key] = value;
        }
      }
    }
  }

  async resetToDefaults(): Promise<void> {
    this.products.clear();
    for (const [k, v] of DEFAULT_PRODUCTS) {
      this.products.set(k, { ...v });
    }
  }
}

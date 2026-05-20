import { Injectable } from '@nestjs/common';
import { User } from '../models/user.model';
import { IUserRepository } from './user.repository.interface';

@Injectable()
export class InMemoryUserRepository implements IUserRepository {
  private readonly users: Map<string, User> = new Map([
    [
      'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001',
      {
        id: 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001',
        name: 'João Silva',
        email: 'joao@example.com',
      },
    ],
    [
      'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0002',
      {
        id: 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0002',
        name: 'Maria Santos',
        email: 'maria@example.com',
      },
    ],
  ]);

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }
}

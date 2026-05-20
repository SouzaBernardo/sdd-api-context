import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateCartDto {
  @ApiProperty({ description: 'User ID (UUID)', example: 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001' })
  @IsUUID()
  userId!: string;
}

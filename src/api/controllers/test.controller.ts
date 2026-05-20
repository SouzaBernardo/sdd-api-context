import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { Inject } from '@nestjs/common';
import { ICartRepository } from '../../repositories/cart.repository.interface';
import { IProductRepository } from '../../repositories/product.repository.interface';
import { CART_REPOSITORY, PRODUCT_REPOSITORY } from '../../repositories/tokens';
import { CartStatus } from '../../domain/cart-status.enum';

class UpdateProductTestDto {
  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsNumber()
  stockQuantity?: number;

  @IsOptional()
  @IsBoolean()
  available?: boolean;

  @IsOptional()
  @IsString()
  name?: string;
}

class UpdateCartTestDto {
  @IsString()
  status!: string;
}

class UpdateCartItemTestDto {
  @IsNumber()
  unitPrice!: number;
}

@ApiTags('test')
@Controller('test')
export class TestController {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly cartRepository: ICartRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: IProductRepository,
  ) {}

  @Post('reset')
  @HttpCode(HttpStatus.OK)
  async reset(): Promise<{ message: string }> {
    await this.cartRepository.clearAll();
    await this.productRepository.resetToDefaults();
    return { message: 'State reset.' };
  }

  @Patch('products/:productId')
  @HttpCode(HttpStatus.OK)
  async updateProduct(
    @Param('productId') productId: string,
    @Body() dto: UpdateProductTestDto,
  ): Promise<{ message: string }> {
    await this.productRepository.updateForTest(productId, dto);
    return { message: 'Product updated.' };
  }

  @Patch('carts/:cartId')
  @HttpCode(HttpStatus.OK)
  async updateCart(
    @Param('cartId') cartId: string,
    @Body() dto: UpdateCartTestDto,
  ): Promise<{ message: string }> {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    cart.status = dto.status as CartStatus;
    await this.cartRepository.save(cart);
    return { message: 'Cart updated.' };
  }

  @Patch('carts/:cartId/items/:itemId')
  @HttpCode(HttpStatus.OK)
  async updateCartItem(
    @Param('cartId') cartId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemTestDto,
  ): Promise<{ message: string }> {
    const cart = await this.cartRepository.findById(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundException('Item not found');
    item.unitPrice = dto.unitPrice;
    item.recalculateTotalPrice();
    await this.cartRepository.save(cart);
    return { message: 'Cart item updated.' };
  }
}

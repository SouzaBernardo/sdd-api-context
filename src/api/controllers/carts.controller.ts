import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CartService } from '../../services/cart.service';
import {
  CreateCartDto,
  AddItemDto,
  UpdateItemQuantityDto,
  CartResponseDto,
  CheckoutResponseDto,
} from '../../dtos';

@ApiTags('carts')
@Controller('carts')
export class CartsController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new cart' })
  @ApiBody({ type: CreateCartDto })
  @ApiResponse({ status: 201, description: 'Cart created', type: CartResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Open cart already exists' })
  async createCart(@Body() dto: CreateCartDto): Promise<CartResponseDto> {
    return this.cartService.createCart(dto.userId);
  }

  @Get(':cartId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get cart by ID' })
  @ApiParam({ name: 'cartId', description: 'Cart UUID' })
  @ApiResponse({ status: 200, description: 'Cart retrieved', type: CartResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid cart ID' })
  @ApiResponse({ status: 404, description: 'Cart not found' })
  @ApiResponse({ status: 410, description: 'Cart expired' })
  async getCart(@Param('cartId') cartId: string): Promise<CartResponseDto> {
    return this.cartService.getCart(cartId);
  }

  @Post(':cartId/items')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add item to cart' })
  @ApiParam({ name: 'cartId', description: 'Cart UUID' })
  @ApiBody({ type: AddItemDto })
  @ApiResponse({ status: 201, description: 'Item added' })
  @ApiResponse({ status: 404, description: 'Cart or product not found' })
  @ApiResponse({ status: 409, description: 'Business rule violation' })
  async addItem(
    @Param('cartId') cartId: string,
    @Body() dto: AddItemDto,
  ): Promise<{ message: string }> {
    await this.cartService.addItem(cartId, dto.productId, dto.quantity);
    return { message: 'Item added successfully.' };
  }

  @Put(':cartId/items/:itemId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update item quantity' })
  @ApiParam({ name: 'cartId', description: 'Cart UUID' })
  @ApiParam({ name: 'itemId', description: 'Item UUID' })
  @ApiBody({ type: UpdateItemQuantityDto })
  @ApiResponse({ status: 200, description: 'Item quantity updated' })
  @ApiResponse({ status: 404, description: 'Cart or item not found' })
  @ApiResponse({ status: 409, description: 'Business rule violation' })
  async updateItemQuantity(
    @Param('cartId') cartId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateItemQuantityDto,
  ): Promise<{ message: string }> {
    await this.cartService.updateItemQuantity(cartId, itemId, dto.quantity);
    return { message: 'Item quantity updated successfully.' };
  }

  @Delete(':cartId/items/:itemId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiParam({ name: 'cartId', description: 'Cart UUID' })
  @ApiParam({ name: 'itemId', description: 'Item UUID' })
  @ApiResponse({ status: 200, description: 'Item removed' })
  @ApiResponse({ status: 404, description: 'Cart or item not found' })
  @ApiResponse({ status: 409, description: 'Cart not editable' })
  async removeItem(
    @Param('cartId') cartId: string,
    @Param('itemId') itemId: string,
  ): Promise<{ message: string }> {
    await this.cartService.removeItem(cartId, itemId);
    return { message: 'Item removed successfully.' };
  }

  @Delete(':cartId/items')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Clear all items from cart' })
  @ApiParam({ name: 'cartId', description: 'Cart UUID' })
  @ApiResponse({ status: 200, description: 'Cart cleared' })
  @ApiResponse({ status: 404, description: 'Cart not found' })
  @ApiResponse({ status: 409, description: 'Cart not editable' })
  async clearCart(@Param('cartId') cartId: string): Promise<{ message: string }> {
    await this.cartService.clearCart(cartId);
    return { message: 'Cart cleared successfully.' };
  }

  @Post(':cartId/checkout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Checkout cart' })
  @ApiParam({ name: 'cartId', description: 'Cart UUID' })
  @ApiResponse({ status: 200, description: 'Checkout successful', type: CheckoutResponseDto })
  @ApiResponse({ status: 404, description: 'Cart not found' })
  @ApiResponse({ status: 409, description: 'Business rule violation' })
  @ApiResponse({ status: 422, description: 'Invalid cart state' })
  async checkout(
    @Param('cartId') cartId: string,
  ): Promise<CheckoutResponseDto> {
    return this.cartService.checkout(cartId);
  }
}

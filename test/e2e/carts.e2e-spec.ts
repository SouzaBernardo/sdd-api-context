import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { GlobalExceptionFilter } from '../../src/filters/global-exception.filter';

describe('Carts API (e2e)', () => {
  let app: INestApplication;
  const validUserId = 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0001';
  const validUserId2 = 'f3b8f1f2-8b88-4f67-bf1e-0a9a8a9f0002';
  const validProductId = 'prod-1';
  let cartId: string;
  let itemId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('should return 200 with status ok', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('POST /carts', () => {
    it('should create a cart and return 201', async () => {
      const response = await request(app.getHttpServer())
        .post('/carts')
        .send({ userId: validUserId })
        .expect(201);

      expect(response.body.id).toBeDefined();
      expect(response.body.userId).toBe(validUserId);
      expect(response.body.status).toBe('OPEN');
      expect(response.body.items).toHaveLength(0);
      expect(response.body.totalAmount).toBe(0);

      cartId = response.body.id;
    });

    it('should return 404 if user not found', async () => {
      const response = await request(app.getHttpServer())
        .post('/carts')
        .send({ userId: 'unknown-user' })
        .expect(404);

      expect(response.body.code).toBe('USER_NOT_FOUND');
    });

    it('should return 409 if user already has open cart', async () => {
      const response = await request(app.getHttpServer())
        .post('/carts')
        .send({ userId: validUserId })
        .expect(409);

      expect(response.body.code).toBe('OPEN_CART_ALREADY_EXISTS');
    });

    it('should return 400 if userId is missing', async () => {
      const response = await request(app.getHttpServer())
        .post('/carts')
        .send({})
        .expect(400);

      expect(response.body.code).toBe('INVALID_REQUEST');
    });
  });

  describe('GET /carts/:cartId', () => {
    it('should return the cart', async () => {
      const response = await request(app.getHttpServer())
        .get(`/carts/${cartId}`)
        .expect(200);

      expect(response.body.id).toBe(cartId);
      expect(response.body.userId).toBe(validUserId);
    });

    it('should return 400 if cartId is not a valid UUID', async () => {
      const response = await request(app.getHttpServer())
        .get('/carts/not-a-valid-uuid')
        .expect(400);

      expect(response.body.code).toBe('INVALID_CART_ID');
    });

    it('should return 404 if cart not found', async () => {
      const response = await request(app.getHttpServer())
        .get('/carts/f3b8f1f2-8b88-4f67-bf1e-000000000000')
        .expect(404);

      expect(response.body.code).toBe('CART_NOT_FOUND');
    });
  });

  describe('POST /carts/:cartId/items', () => {
    it('should add an item and return 201', async () => {
      const response = await request(app.getHttpServer())
        .post(`/carts/${cartId}/items`)
        .send({ productId: validProductId, quantity: 2 })
        .expect(201);

      expect(response.body.message).toBe('Item added successfully.');
    });

    it('should return 404 if product not found', async () => {
      const response = await request(app.getHttpServer())
        .post(`/carts/${cartId}/items`)
        .send({ productId: 'unknown-product', quantity: 1 })
        .expect(404);

      expect(response.body.code).toBe('PRODUCT_NOT_FOUND');
    });

    it('should return 409 if insufficient stock', async () => {
      const response = await request(app.getHttpServer())
        .post(`/carts/${cartId}/items`)
        .send({ productId: validProductId, quantity: 1000 })
        .expect(409);

      expect(response.body.code).toBe('INSUFFICIENT_STOCK');
    });

    it('should return 400 if quantity is invalid', async () => {
      const response = await request(app.getHttpServer())
        .post(`/carts/${cartId}/items`)
        .send({ productId: validProductId, quantity: 0 })
        .expect(400);

      expect(response.body.code).toBe('INVALID_REQUEST');
    });
  });

  describe('PUT /carts/:cartId/items/:itemId', () => {
    beforeAll(async () => {
      // Get the current cart to find the item ID
      const cartResponse = await request(app.getHttpServer())
        .get(`/carts/${cartId}`)
        .expect(200);
      itemId = cartResponse.body.items[0].id;
    });

    it('should update item quantity and return 200', async () => {
      const response = await request(app.getHttpServer())
        .put(`/carts/${cartId}/items/${itemId}`)
        .send({ quantity: 3 })
        .expect(200);

      expect(response.body.message).toBe('Item quantity updated successfully.');
    });

    it('should return 404 if item not found', async () => {
      const response = await request(app.getHttpServer())
        .put(`/carts/${cartId}/items/nonexistent-item`)
        .send({ quantity: 1 })
        .expect(404);

      expect(response.body.code).toBe('ITEM_NOT_FOUND');
    });
  });

  describe('DELETE /carts/:cartId/items/:itemId', () => {
    it('should remove an item and return 200', async () => {
      // First add another item so we can delete one while keeping at least one for later tests
      await request(app.getHttpServer())
        .post(`/carts/${cartId}/items`)
        .send({ productId: 'prod-2', quantity: 1 })
        .expect(201);

      const cartResponse = await request(app.getHttpServer())
        .get(`/carts/${cartId}`)
        .expect(200);
      const lastItemId = cartResponse.body.items[cartResponse.body.items.length - 1].id;

      const response = await request(app.getHttpServer())
        .delete(`/carts/${cartId}/items/${lastItemId}`)
        .expect(200);

      expect(response.body.message).toBe('Item removed successfully.');
    });

    it('should return 404 if item not found', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/carts/${cartId}/items/nonexistent-item`)
        .expect(404);

      expect(response.body.code).toBe('ITEM_NOT_FOUND');
    });
  });

  describe('DELETE /carts/:cartId/items', () => {
    it('should clear the cart and return 200', async () => {
      // Create a new cart for this test
      const createResponse = await request(app.getHttpServer())
        .post('/carts')
        .send({ userId: validUserId2 })
        .expect(201);
      const clearCartId = createResponse.body.id;

      await request(app.getHttpServer())
        .post(`/carts/${clearCartId}/items`)
        .send({ productId: validProductId, quantity: 1 })
        .expect(201);

      const response = await request(app.getHttpServer())
        .delete(`/carts/${clearCartId}/items`)
        .expect(200);

      expect(response.body.message).toBe('Cart cleared successfully.');
    });

    it('should return 404 if cart not found', async () => {
      const response = await request(app.getHttpServer())
        .delete('/carts/f3b8f1f2-8b88-4f67-bf1e-000000000000/items')
        .expect(404);

      expect(response.body.code).toBe('CART_NOT_FOUND');
    });
  });

  describe('POST /carts/:cartId/checkout', () => {
    it('should checkout the cart and return 200', async () => {
      const response = await request(app.getHttpServer())
        .post(`/carts/${cartId}/checkout`)
        .expect(200);

      expect(response.body.cartId).toBe(cartId);
      expect(response.body.status).toBe('CHECKED_OUT');
      expect(response.body.totalAmount).toBeDefined();
      expect(response.body.checkedOutAt).toBeDefined();
    });

    it('should return 409 if cart is already checked out', async () => {
      const response = await request(app.getHttpServer())
        .post(`/carts/${cartId}/checkout`)
        .expect(409);

      expect(response.body.code).toBe('CART_ALREADY_CHECKED_OUT');
    });

    it('should return 409 if cart is empty', async () => {
      // Create a new cart and try to checkout without items
      const createResponse = await request(app.getHttpServer())
        .post('/carts')
        .send({ userId: validUserId })
        .expect(201);

      const emptyCartId = createResponse.body.id;

      const response = await request(app.getHttpServer())
        .post(`/carts/${emptyCartId}/checkout`)
        .expect(409);

      expect(response.body.code).toBe('EMPTY_CART');
    });

    it('should return 404 if cart not found', async () => {
      const response = await request(app.getHttpServer())
        .post('/carts/f3b8f1f2-8b88-4f67-bf1e-000000000000/checkout')
        .expect(404);

      expect(response.body.code).toBe('CART_NOT_FOUND');
    });
  });
});

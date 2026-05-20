import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { CartsController } from './api/controllers/carts.controller';
import { HealthController } from './api/controllers/health.controller';
import { TestController } from './api/controllers/test.controller';
import { CartService } from './services/cart.service';
import { InMemoryCartRepository } from './repositories/in-memory-cart.repository';
import { InMemoryProductRepository } from './repositories/in-memory-product.repository';
import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { CART_REPOSITORY, PRODUCT_REPOSITORY, USER_REPOSITORY } from './repositories/tokens';
import { LoggerMiddleware } from './middleware/logger.middleware';

@Module({
  imports: [],
  controllers: [CartsController, HealthController, TestController],
  providers: [
    CartService,
    {
      provide: CART_REPOSITORY,
      useClass: InMemoryCartRepository,
    },
    {
      provide: PRODUCT_REPOSITORY,
      useClass: InMemoryProductRepository,
    },
    {
      provide: USER_REPOSITORY,
      useClass: InMemoryUserRepository,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(LoggerMiddleware).forRoutes({
      path: '*',
      method: RequestMethod.ALL,
    });
  }
}

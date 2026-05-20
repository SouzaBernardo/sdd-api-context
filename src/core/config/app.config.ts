export const appConfig = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  cartMaxItems: parseInt(process.env.CART_MAX_ITEMS ?? '20', 10),
  cartExpiryHours: parseInt(process.env.CART_EXPIRY_HOURS ?? '72', 10),
};

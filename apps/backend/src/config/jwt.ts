import dotenv from 'dotenv';

dotenv.config();

export const JWT_CONFIG = {
  accessSecret: process.env.JWT_SECRET || 'gravityos_prod_access_secret_2026_super_key',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'gravityos_prod_refresh_secret_2026_super_key',
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
};

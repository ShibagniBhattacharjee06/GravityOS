import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
const secret = (name: string, devFallback: string): string => {
  const v = process.env[name];
  if (v) return v;
  if (isProd) throw new Error(`${name} must be set in production.`);
  return devFallback;
};

export const JWT_CONFIG = {
  accessSecret: secret('JWT_SECRET', 'dev-only-access-secret'),
  refreshSecret: secret('JWT_REFRESH_SECRET', 'dev-only-refresh-secret'),
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
};

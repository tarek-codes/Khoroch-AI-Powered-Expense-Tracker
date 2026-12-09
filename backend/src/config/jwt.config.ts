import { registerAs } from '@nestjs/config';

// No built-in fallback secrets: a default key would let anyone forge tokens.
const need = (name: string): string => {
  const v = process.env[name];
  if (!v) throw new Error(`${name} must be set`);
  if (process.env.NODE_ENV === 'production' && v.length < 32) {
    throw new Error(`${name} must be at least 32 characters in production`);
  }
  return v;
};

export default registerAs('jwt', () => ({
  secret: need('JWT_SECRET'),
  expiresIn: process.env.JWT_EXPIRATION || '15m',
  refreshSecret: need('JWT_REFRESH_SECRET'),
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
}));

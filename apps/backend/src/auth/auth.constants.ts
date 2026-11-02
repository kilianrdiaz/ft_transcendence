import type { CookieOptions } from 'express';

export const COOKIE_NAME = 'access_token';

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días, igual que el JWT
  path: '/',
};
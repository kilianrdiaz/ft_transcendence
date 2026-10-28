// CSRF protection for the 42 OAuth flow.
// store(): saves a random "state" in a short-lived cookie before redirecting to 42.
// verify(): on the callback, checks that the state returned by 42 matches the cookie.

import { randomBytes } from 'node:crypto';
import type { Request } from 'express';

const STATE_COOKIE = 'oauth_state';
const STATE_PATH = '/api/auth/42';

type StoreCallback = (err: Error | null, state?: string) => void;
type VerifyCallback = (err: Error | null, ok: boolean, info?: { message: string }) => void;

export class CookieStateStore {
  store(req: Request, ...args: unknown[]) {
    const callback = args[args.length - 1] as StoreCallback;
    const state = randomBytes(16).toString('hex');
    req.res?.cookie(STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 5 * 60 * 1000, // 5 minutos para completar el login
      path: STATE_PATH,
    });
    callback(null, state);
  }

  verify(req: Request, state: string, ...args: unknown[]) {
    const callback = args[args.length - 1] as VerifyCallback;
    const expected = req.cookies?.[STATE_COOKIE];
    req.res?.clearCookie(STATE_COOKIE, { path: STATE_PATH });
    if (!expected || expected !== state) {
      return callback(null, false, { message: 'Invalid OAuth state' });
    }
    callback(null, true);
  }
}
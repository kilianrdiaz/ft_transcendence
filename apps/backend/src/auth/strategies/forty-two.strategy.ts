// Passport strategy for "Log in with 42" (OAuth 2.0).
// Redirects the user to the 42 intra, exchanges the returned code for an
// access token, then fetches /v2/me and returns a FortyTwoProfile
// (ends up in request.user).

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { CookieStateStore } from './cookie-state.store';

export interface FortyTwoProfile {
    fortyTwoId: number;
    login: string;
    email: string;
    displayName: string;
    avatarUrl: string | null;
}

interface FortyTwoMeResponse {
  id: number;
  login: string;
  email: string;
  displayname?: string;
  usual_full_name?: string;
  image?: { link: string | null };
}

@Injectable()
export class FortyTwoStrategy extends PassportStrategy(Strategy, '42') {
    constructor() {
        super({
            authorizationURL: 'https://api.intra.42.fr/oauth/authorize',
            tokenURL: 'https://api.intra.42.fr/oauth/token',
            clientID: process.env.FT_CLIENT_ID!,
            clientSecret: process.env.FT_CLIENT_SECRET!,
            callbackURL: process.env.FT_CALLBACK_URL!,
            scope: 'public',
            store: new CookieStateStore(),
        });
    }

    async validate(accessToken: string): Promise<FortyTwoProfile> {
    const res = await fetch('https://api.intra.42.fr/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new UnauthorizedException();
    }
    const me = (await res.json()) as FortyTwoMeResponse;
    return {
      fortyTwoId: me.id,
      login: me.login,
      email: me.email.toLowerCase(),
      displayName: me.usual_full_name ?? me.displayname ?? me.login,
      avatarUrl: me.image?.link ?? null,
    };
  }
}
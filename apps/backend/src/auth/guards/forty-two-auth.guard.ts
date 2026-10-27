// Runs the "42" Passport strategy: redirects to the intra on /auth/42
// and handles the code on /auth/42/callback. On failure (user cancelled,
// invalid state...) it leaves request.user empty instead of throwing.
import { Injectable, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class FortyTwoAuthGuard extends AuthGuard('42') {
  private readonly logger = new Logger(FortyTwoAuthGuard.name);

  handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
    if (err || !user) {
      this.logger.warn(`42 login failed: ${err instanceof Error ? err.message : 'cancelled or invalid state'}`);
      return null as TUser;
    }
    return user;
  }
}
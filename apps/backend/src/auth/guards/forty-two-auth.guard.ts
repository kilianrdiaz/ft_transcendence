import { Injectable, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class FortyTwoAuthGuard extends AuthGuard('42') {
  private readonly logger = new Logger(FortyTwoAuthGuard.name);

  handleRequest<TUser>(err: unknown, user: TUser | false): TUser {
    if (err || !user) {
      this.logger.warn(
        `42 login failed: ${err instanceof Error ? err.message : 'cancelled or invalid state'}`,
      );
      return null as TUser;
    }
    return user;
  }
}

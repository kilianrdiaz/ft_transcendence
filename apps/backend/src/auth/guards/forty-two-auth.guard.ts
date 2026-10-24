// Runs the "42" Passport strategy: redirects to the intra on /auth/42
// and handles the code on /auth/42/callback.
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class FortyTwoAuthGuard extends AuthGuard('42') {}
import {
    createParamDecorator,
    ExecutionContext,
    UnauthorizedException
} from '@nestjs/common';
import type { Request } from 'express';

// TODO: TEMPORARY until the auth module exists. It trusts the "x-dev-user-id"
// header, so anyone could impersonate anyone. It must be replaced before the
// project is evaluated.
export const CurrentUser = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): string => {
        const request = ctx.switchToHttp().getRequest<Request>();
        const userId = request.header('x-dev-user-id');
        if (!userId) {
            throw new UnauthorizedException('Missing  x-dev-user-id header');
        }
        return userId;
    }
)
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@rankhub/types';

export interface AuthContext {
  userId: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthContext => {
  const req = ctx.switchToHttp().getRequest<{ user: AuthContext }>();
  return req.user;
});

import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.guard.js';

// Use after AuthGuard: password accounts must confirm their email first
@Injectable()
export class VerifiedGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const { user } = context.switchToHttp().getRequest<AuthRequest>();
    if (user.firebase.sign_in_provider === 'password' && !user.email_verified) {
      throw new ForbiddenException('Verify your email first');
    }
    return true;
  }
}

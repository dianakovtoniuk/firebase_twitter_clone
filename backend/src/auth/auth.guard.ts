import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';

export type AuthRequest = { headers: { authorization?: string }; user: DecodedIdToken };

@Injectable()
export class AuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException();

    try {
      request.user = await getAuth().verifyIdToken(token, true);
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}

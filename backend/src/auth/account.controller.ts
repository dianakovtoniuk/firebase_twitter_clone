import { Controller, Delete, ForbiddenException, HttpCode, Req, UseGuards } from '@nestjs/common';
import { getAuth } from 'firebase-admin/auth';
import { AuthGuard, type AuthRequest } from './auth.guard.js';

const MAX_LOGIN_AGE_SECONDS = 5 * 60;

@Controller('me')
@UseGuards(AuthGuard)
export class AccountController {
  @Delete()
  @HttpCode(204)
  async remove(@Req() { user }: AuthRequest) {
    if (Date.now() / 1000 - user.auth_time > MAX_LOGIN_AGE_SECONDS) {
      throw new ForbiddenException('Recent sign-in required');
    }
    await getAuth().deleteUser(user.uid);
  }
}

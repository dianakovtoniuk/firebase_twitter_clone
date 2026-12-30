import { Controller, Delete, ForbiddenException, HttpCode, Req, UseGuards } from '@nestjs/common';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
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
    // Data first: if this fails, the account still exists and the user can retry
    await getStorage().bucket().deleteFiles({ prefix: `users/${user.uid}/` });
    const db = getFirestore();
    const posts = await db.collection('posts').where('authorId', '==', user.uid).get();
    await Promise.all(posts.docs.map((doc) => db.recursiveDelete(doc.ref)));
    await db.doc(`users/${user.uid}`).delete();
    await getAuth().deleteUser(user.uid);
  }
}

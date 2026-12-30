import { Controller, Get, NotFoundException, Param, UseGuards } from '@nestjs/common';
import { getFirestore } from 'firebase-admin/firestore';
import { AuthGuard } from '../auth/auth.guard.js';
import { findAuthors } from '../common/authors.js';
import { VerifiedGuard } from '../common/verified.guard.js';

@Controller('users')
@UseGuards(AuthGuard, VerifiedGuard)
export class UsersController {
  @Get(':uid')
  async get(@Param('uid') uid: string) {
    const author = uid.length <= 128 ? (await findAuthors([uid])).get(uid) : undefined;
    if (!author) throw new NotFoundException('User not found');
    const saved = (await getFirestore().doc(`users/${uid}`).get()).data();
    return { ...author, bio: (saved?.bio as string | undefined) ?? '' };
  }
}

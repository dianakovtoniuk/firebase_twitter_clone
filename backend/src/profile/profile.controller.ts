import { Body, Controller, ForbiddenException, Get, Put, Req, UseGuards } from '@nestjs/common';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { AuthGuard, type AuthRequest } from '../auth/auth.guard.js';
import { parseProfile, type Profile } from './profile.validation.js';

function assertVerified(user: DecodedIdToken) {
  if (user.firebase.sign_in_provider === 'password' && !user.email_verified) {
    throw new ForbiddenException('Verify your email first');
  }
}

@Controller('profile')
@UseGuards(AuthGuard)
export class ProfileController {
  @Get()
  async get(@Req() { user }: AuthRequest): Promise<Profile> {
    assertVerified(user);
    const saved = (await getFirestore().doc(`users/${user.uid}`).get()).data();
    if (saved) return saved as Profile;

    // First visit: prefill from the sign-in provider (Google gives a name and a photo)
    const [name = '', ...rest] = String(user.name ?? '').split(' ');
    return { name, surname: rest.join(' '), bio: '', photoURL: user.picture ?? null };
  }

  @Put()
  async update(@Req() { user }: AuthRequest, @Body() body: unknown): Promise<Profile> {
    assertVerified(user);
    const input = body as Partial<Profile> | undefined;
    // An untouched Google photo is allowed, any other URL must be our own upload
    const keepsProviderPhoto = !!user.picture && input?.photoURL === user.picture;
    const profile = parseProfile(keepsProviderPhoto ? { ...input, photoURL: null } : input, user.uid);
    if (keepsProviderPhoto) profile.photoURL = user.picture!;

    await getFirestore().doc(`users/${user.uid}`).set(profile);
    await getAuth().updateUser(user.uid, {
      displayName: `${profile.name} ${profile.surname}`.trim(),
      photoURL: profile.photoURL,
    });
    return profile;
  }
}

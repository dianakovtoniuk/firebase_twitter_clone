import { BadRequestException } from '@nestjs/common';

export type Profile = { name: string; surname: string; bio: string; photoURL: string | null };

function text(value: unknown, field: string, max: number, required = false) {
  if (typeof value !== 'string') throw new BadRequestException(`${field} must be a string`);
  const result = value.trim();
  if (result.length > max || (required && !result)) throw new BadRequestException(`Invalid ${field}`);
  return result;
}

// Accept only the avatar that this user uploaded to our Storage
function photo(value: unknown, uid: string) {
  if (value === null) return null;
  const url = typeof value === 'string' ? URL.parse(value) : null;
  const trusted =
    url?.origin === 'https://firebasestorage.googleapis.com' ||
    (process.env.FUNCTIONS_EMULATOR === 'true' && url?.origin === 'http://127.0.0.1:9199');
  if (!url || !trusted || !url.pathname.endsWith(`/o/users%2F${encodeURIComponent(uid)}%2Favatar`)) {
    throw new BadRequestException('Invalid photo');
  }
  return url.href;
}

export function parseProfile(body: unknown, uid: string): Profile {
  const input = (body ?? {}) as Record<string, unknown>;
  return {
    name: text(input.name, 'name', 50, true),
    surname: text(input.surname, 'surname', 50),
    bio: text(input.bio, 'bio', 160),
    photoURL: photo(input.photoURL, uid),
  };
}

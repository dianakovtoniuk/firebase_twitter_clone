import { BadRequestException } from '@nestjs/common';
import { storagePath } from '../common/storage-url.js';

export type PostInput = { title: string; text: string; imageURL: string | null };

function required(value: unknown, field: string, max: number) {
  const result = typeof value === 'string' ? value.trim() : '';
  if (!result || result.length > max) throw new BadRequestException(`Invalid ${field}`);
  return result;
}

function image(value: unknown, uid: string) {
  if (value === null || value === undefined) return null;
  if (!storagePath(value)?.startsWith(`users/${uid}/posts/`)) throw new BadRequestException('Invalid photo');
  return value as string;
}

export function parsePost(body: unknown, uid: string): PostInput {
  const input = (body ?? {}) as Record<string, unknown>;
  return {
    title: required(input.title, 'title', 100),
    text: required(input.text, 'text', 2000),
    imageURL: image(input.imageURL, uid),
  };
}

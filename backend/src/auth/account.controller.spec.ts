import { ForbiddenException } from '@nestjs/common';
import { AccountController } from './account.controller.js';
import type { AuthRequest } from './auth.guard.js';

const deleteUser = vi.hoisted(() => vi.fn());
vi.mock('firebase-admin/firestore', () => ({
  getFirestore: () => ({
    doc: () => ({ delete: vi.fn() }),
    collection: () => ({ where: () => ({ get: async () => ({ docs: [] }) }) }),
  }),
}));
vi.mock('firebase-admin/storage', () => ({ getStorage: () => ({ bucket: () => ({ deleteFiles: vi.fn() }) }) }));
vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ deleteUser }) }));

const request = (age: number) =>
  ({ user: { uid: 'u1', auth_time: Date.now() / 1000 - age } }) as AuthRequest;

describe('AccountController', () => {
  beforeEach(() => deleteUser.mockReset());

  it('deletes only the signed-in user', async () => {
    await new AccountController().remove(request(10));
    expect(deleteUser).toHaveBeenCalledWith('u1');
  });

  it('rejects an old sign-in', async () => {
    await expect(new AccountController().remove(request(3600))).rejects.toThrow(ForbiddenException);
    expect(deleteUser).not.toHaveBeenCalled();
  });
});

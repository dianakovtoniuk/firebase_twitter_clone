import { parseProfile } from './profile.validation.js';

const base = { name: ' Ann ', surname: '', bio: '', photoURL: null };
const avatar = (uid: string) => `https://firebasestorage.googleapis.com/v0/b/x/o/users%2F${uid}%2Favatar?alt=media`;

describe('parseProfile', () => {
  it('trims values and accepts the own avatar', () => {
    expect(parseProfile({ ...base, photoURL: avatar('u1') }, 'u1').name).toBe('Ann');
  });

  it('rejects an empty name and someone else’s photo', () => {
    expect(() => parseProfile({ ...base, name: ' ' }, 'u1')).toThrow();
    expect(() => parseProfile({ ...base, photoURL: avatar('u2') }, 'u1')).toThrow();
    expect(() => parseProfile({ ...base, photoURL: 'https://evil.test/a.png' }, 'u1')).toThrow();
  });
});

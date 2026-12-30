import { parsePost } from './post.validation.js';

const photo = (uid: string) => `https://firebasestorage.googleapis.com/v0/b/x/o/users%2F${uid}%2Fposts%2Fa?alt=media`;

describe('parsePost', () => {
  it('trims input and accepts an own photo', () => {
    expect(parsePost({ title: ' Hi ', text: 'Body', imageURL: photo('u1') }, 'u1').title).toBe('Hi');
  });

  it('rejects empty fields and foreign photos', () => {
    expect(() => parsePost({ title: '', text: 'Body' }, 'u1')).toThrow();
    expect(() => parsePost({ title: 'Hi', text: 'Body', imageURL: photo('u2') }, 'u1')).toThrow();
  });
});

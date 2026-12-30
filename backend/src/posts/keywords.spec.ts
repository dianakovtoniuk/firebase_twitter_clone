import { keywords } from './keywords.js';

describe('keywords', () => {
  it('stores unique lowercase prefixes in any alphabet', () => {
    expect(keywords('Кіт, кіт!', 'Go')).toEqual(['кі', 'кіт', 'go']);
  });
});

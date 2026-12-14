import { editDistance, maxEditsFor } from './fuzzy';
import { hasDevanagari, normalizeText, tokenize } from './normalize';
import { phoneticKey } from './phonetic';
import { transliterate } from './transliterate';

describe('normalizeText', () => {
  it('lower-cases, strips Latin accents and punctuation', () => {
    expect(normalizeText('  Crème-Brûlée, Please!  ')).toBe(
      'creme brulee please',
    );
  });

  it('keeps Devanagari vowel signs, which carry meaning', () => {
    expect(normalizeText('आलु')).toBe('आलु');
    expect(normalizeText('सेल रोटी।')).toBe('सेल रोटी');
  });

  it('treats different Unicode compositions of a word as equal', () => {
    expect(normalizeText('café')).toBe(normalizeText('café'));
  });
});

describe('tokenize', () => {
  it('splits on whitespace and punctuation', () => {
    expect(tokenize("Mom's  aloo/tama")).toEqual(['mom', 's', 'aloo', 'tama']);
  });

  it('returns no tokens for blank input', () => {
    expect(tokenize('  ,. ')).toEqual([]);
  });
});

describe('hasDevanagari', () => {
  it('detects Devanagari anywhere in the text', () => {
    expect(hasDevanagari('momo मोमो')).toBe(true);
    expect(hasDevanagari('momo')).toBe(false);
  });
});

describe('transliterate', () => {
  it.each([
    ['मोमो', 'momo'],
    ['दाल भात', 'daal bhaat'],
    ['गुन्द्रुक', 'gundruk'],
    ['ढिंडो', 'dhindo'],
    ['पनीर', 'paneer'],
    ['योमरी', 'yomaree'],
  ])('%s → %s', (devanagari, latin) => {
    expect(transliterate(devanagari)).toBe(latin);
  });

  it('drops the inherent vowel only at the end of a word', () => {
    expect(transliterate('कमल')).toBe('kamal');
  });

  it('joins consonants written with a virama', () => {
    expect(transliterate('क्वाँटी')).toBe('kvaantee');
  });

  it('handles nukta consonants and Devanagari digits', () => {
    expect(transliterate('ज़ीरा')).toBe('zeeraa');
    expect(transliterate('१२')).toBe('12');
  });

  it('leaves Latin text unchanged', () => {
    expect(transliterate('momo 2')).toBe('momo 2');
  });
});

describe('phoneticKey', () => {
  it.each([
    ['aloo', 'alu'],
    ['aaloo', 'alu'],
    ['alu', 'alu'],
    ['paneer', 'panir'],
    ['bhindi', 'bindi'],
    ['dhal', 'dal'],
    ['daal', 'dal'],
    ['chicken', 'ciken'],
    ['phulka', 'fulka'],
  ])('%s → %s', (word, key) => {
    expect(phoneticKey(word)).toBe(key);
  });

  it('makes transliterated Devanagari meet common spellings', () => {
    expect(phoneticKey(transliterate('आलु'))).toBe(phoneticKey('aloo'));
    expect(phoneticKey(transliterate('दाल'))).toBe(phoneticKey('dal'));
  });
});

describe('editDistance', () => {
  it('counts insertions, deletions and substitutions', () => {
    expect(editDistance('momo', 'momo')).toBe(0);
    expect(editDistance('momo', 'mommo')).toBe(1);
    expect(editDistance('momo', 'mom')).toBe(1);
    expect(editDistance('kitten', 'sitting')).toBe(3);
  });

  it('counts an adjacent transposition as one edit', () => {
    expect(editDistance('biryani', 'biyrani')).toBe(1);
  });

  it('stops early once the limit is exceeded', () => {
    expect(editDistance('abcdef', 'uvwxyz', 2)).toBe(3);
    expect(editDistance('a', 'abcd', 1)).toBe(2);
  });

  it('handles empty strings and code points beyond the BMP', () => {
    expect(editDistance('', 'abc')).toBe(3);
    expect(editDistance('abc', '')).toBe(3);
    expect(editDistance('a🌶', 'a🌶')).toBe(0);
    expect(editDistance('a🌶', 'b🌶')).toBe(1);
  });
});

describe('maxEditsFor', () => {
  it('allows more typos in longer words', () => {
    expect(maxEditsFor(3)).toBe(0);
    expect(maxEditsFor(5)).toBe(1);
    expect(maxEditsFor(8)).toBe(2);
  });
});

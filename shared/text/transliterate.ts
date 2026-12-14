/**
 * A small Devanagari → Latin transliterator tuned for search matching, not
 * for scholarly accuracy. It follows common Nepali/Hindi romanisation
 * (मोमो → momo, दाल → daal, आलु → aalu) including dropping the inherent
 * vowel at the end of a word. Long vowels come out doubled; the phonetic
 * key then folds them, so "daal" and "dal" meet.
 */

const VIRAMA = '्';
const NUKTA = '़';

const INDEPENDENT_VOWELS: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ee',
  उ: 'u',
  ऊ: 'oo',
  ऋ: 'ri',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  ऑ: 'o',
};

const VOWEL_SIGNS: Record<string, string> = {
  'ा': 'aa',
  'ि': 'i',
  'ी': 'ee',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॉ': 'o',
};

const CONSONANTS: Record<string, string> = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'ng',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'ny',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  ळ: 'l',
};

/** Consonant + nukta combinations used for Urdu/Persian loan sounds. */
const NUKTA_CONSONANTS: Record<string, string> = {
  क: 'q',
  ख: 'kh',
  ग: 'g',
  ज: 'z',
  ड: 'r',
  ढ: 'rh',
  फ: 'f',
};

const SIGNS: Record<string, string> = {
  'ं': 'n',
  'ँ': 'n',
  'ः': 'h',
};

const DIGITS = '०१२३४५६७८९';

const isConsonant = (char: string) => char in CONSONANTS;

function transliterateWord(word: string): string {
  const chars = Array.from(word);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i] ?? '';
    if (isConsonant(char)) {
      let sound = CONSONANTS[char] ?? '';
      let next = chars[i + 1];
      if (next === NUKTA) {
        sound = NUKTA_CONSONANTS[char] ?? sound;
        i++;
        next = chars[i + 1];
      }
      out += sound;
      const vowelSign = next === undefined ? undefined : VOWEL_SIGNS[next];
      if (next === VIRAMA) {
        i++;
      } else if (vowelSign !== undefined) {
        out += vowelSign;
        i++;
      } else if (next !== undefined && (isConsonant(next) || next in SIGNS)) {
        // The inherent vowel; dropped at the end of a word (schwa deletion).
        out += 'a';
      }
    } else if (char in INDEPENDENT_VOWELS) {
      out += INDEPENDENT_VOWELS[char] ?? '';
    } else if (char in SIGNS) {
      out += SIGNS[char] ?? '';
    } else if (DIGITS.includes(char)) {
      out += String(DIGITS.indexOf(char));
    } else if (char !== NUKTA && char !== VIRAMA) {
      out += char;
    }
  }
  return out;
}

export function transliterate(text: string): string {
  return text
    .split(/(\s+)/)
    .map((part) => (/\s/.test(part) ? part : transliterateWord(part)))
    .join('');
}

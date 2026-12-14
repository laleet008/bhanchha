/**
 * Reduces a romanised word to a rough phonetic key so that the many ways
 * South Asian words are spelled in Latin script collide:
 * aloo / alu / aaloo → alu, bhindi / bhindee → bindi, paneer / panir → panir.
 */
const RULES: readonly [RegExp, string][] = [
  [/ph/g, 'f'],
  [/([kgcjtdpb])h/g, '$1'],
  [/sh/g, 's'],
  [/z/g, 'j'],
  [/w/g, 'v'],
  [/q/g, 'k'],
  [/ck/g, 'k'],
  [/x/g, 'ks'],
  [/ee|ii|ie|ey/g, 'i'],
  [/oo|uu|ou/g, 'u'],
  [/aa/g, 'a'],
  [/y$/g, 'i'],
  [/(.)\1+/g, '$1'],
  [/h$/g, ''],
];

export function phoneticKey(word: string): string {
  let key = word.toLowerCase();
  for (const [pattern, replacement] of RULES) {
    key = key.replace(pattern, replacement);
  }
  return key;
}

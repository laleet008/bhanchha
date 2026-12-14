import { describe, expect, it } from 'vitest';
import en from './locales/en.json';
import hi from './locales/hi.json';
import ne from './locales/ne.json';

interface Tree {
  [key: string]: string | Tree;
}

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else for (const [k, v] of flatten(value, path)) out.set(k, v);
  }
  return out;
}

/** Plural suffixes differ by language, so compare keys without them. */
const baseKey = (key: string) =>
  key.replace(/_(zero|one|two|few|many|other)$/, '');
const placeholders = (text: string) =>
  [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort();

const english = flatten(en);

describe.each([
  ['ne', ne],
  ['hi', hi],
])('%s translations', (_name, resource) => {
  const other = flatten(resource);

  it('cover every English key', () => {
    const missing = [...new Set([...english.keys()].map(baseKey))].filter(
      (key) => ![...other.keys()].some((k) => baseKey(k) === key),
    );
    expect(missing).toEqual([]);
  });

  it('have no keys English lacks', () => {
    const englishBase = new Set([...english.keys()].map(baseKey));
    const extra = [...other.keys()].filter((k) => !englishBase.has(baseKey(k)));
    expect(extra).toEqual([]);
  });

  it('keep the same interpolation placeholders', () => {
    const mismatched = [...other.entries()].filter(([key, text]) => {
      const source =
        english.get(key) ?? english.get(`${baseKey(key)}_other`) ?? '';
      return placeholders(source).join() !== placeholders(text).join();
    });
    expect(mismatched).toEqual([]);
  });

  it('contain no empty strings', () => {
    expect([...other.values()].filter((v) => v.trim() === '')).toEqual([]);
  });
});

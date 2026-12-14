import type { Catalogue } from '../catalogue';
import { buildSearchIndex, type SearchIndex } from './index';

const indexes = new WeakMap<Catalogue, SearchIndex>();

/** The search index for a catalogue, built on first use. */
export function indexFor(catalogue: Catalogue): SearchIndex {
  let index = indexes.get(catalogue);
  if (!index) {
    index = buildSearchIndex(
      catalogue.recipes,
      (id) => catalogue.ingredientById.get(id)?.aliases ?? [],
    );
    indexes.set(catalogue, index);
  }
  return index;
}

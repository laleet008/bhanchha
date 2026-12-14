/**
 * Ingredient families: choosing the root (e.g. "chicken") in a filter or the
 * pantry also matches its specific forms (boneless, mince...). Choosing a
 * specific form matches only that form.
 */
export const INGREDIENT_FAMILIES: Readonly<Record<string, readonly string[]>> =
  {
    chicken: ['chicken', 'chicken-boneless', 'chicken-mince'],
    lamb: ['lamb', 'lamb-mince'],
    pork: ['pork', 'pork-mince'],
    rice: [
      'rice',
      'basmati-rice',
      'short-grain-rice',
      'glutinous-rice',
      'arborio-rice',
    ],
    potato: ['potato', 'baby-potato'],
    onion: ['onion', 'red-onion', 'shallot'],
    tomato: ['tomato', 'cherry-tomato', 'tomato-puree'],
    chickpeas: ['chickpeas', 'cooked-chickpeas'],
    'cumin-seeds': ['cumin-seeds', 'ground-cumin'],
    'coriander-seeds': ['coriander-seeds', 'ground-coriander'],
    'black-gram': ['black-gram', 'urad-dal'],
    'whole-mung': ['whole-mung', 'mung-dal'],
    cardamom: ['cardamom', 'black-cardamom'],
    fish: ['fish', 'hilsa', 'salmon'],
    'green-chilli': ['green-chilli', 'jalapeno'],
    'all-purpose-flour': ['all-purpose-flour', 'whole-wheat-flour'],
    'vegetable-oil': [
      'vegetable-oil',
      'mustard-oil',
      'olive-oil',
      'coconut-oil',
    ],
  };

const memberToRoot = new Map<string, string>();
for (const [root, members] of Object.entries(INGREDIENT_FAMILIES)) {
  for (const member of members) {
    if (member !== root) memberToRoot.set(member, root);
  }
}

/** The ids an ingredient choice stands for. */
export function expandIngredient(id: string): readonly string[] {
  const members = INGREDIENT_FAMILIES[id];
  return members && members.length > 0 ? members : [id];
}

/** The family root of an ingredient, or the ingredient itself. */
export function familyRoot(id: string): string {
  return memberToRoot.get(id) ?? id;
}

/** True when owning `have` means you also have `needed`. */
export function covers(have: string, needed: string): boolean {
  return have === needed || expandIngredient(have).includes(needed);
}

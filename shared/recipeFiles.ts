import indianEastWest from '../data/recipes/indian-east-west.json';
import indianNorth from '../data/recipes/indian-north.json';
import indianSouth from '../data/recipes/indian-south.json';
import nepali1 from '../data/recipes/nepali-1.json';
import nepali2 from '../data/recipes/nepali-2.json';
import worldAsia from '../data/recipes/world-asia.json';
import worldWest from '../data/recipes/world-west.json';

/** Every recipe data file, in display order. */
export const recipeFiles: readonly unknown[] = [
  nepali1,
  nepali2,
  indianNorth,
  indianSouth,
  indianEastWest,
  worldAsia,
  worldWest,
];

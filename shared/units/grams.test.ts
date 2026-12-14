import { describe, expect, it } from 'vitest';
import { toGrams } from './grams';

const flour = { density: 0.53, gramsPerPiece: undefined };
const potato = { density: 1, gramsPerPiece: 150 };

describe('toGrams', () => {
  it('passes mass through', () => {
    expect(toGrams(250, 'g', flour)).toBe(250);
    expect(toGrams(1.5, 'kg', flour)).toBe(1500);
  });

  it('converts volume using density', () => {
    expect(toGrams(1, 'cup', flour)).toBeCloseTo(127.2);
    expect(toGrams(2, 'tbsp', potato)).toBe(30);
    expect(toGrams(1, 'tsp', potato)).toBe(5);
    expect(toGrams(0.5, 'l', potato)).toBe(500);
    expect(toGrams(100, 'ml', flour)).toBeCloseTo(53);
  });

  it('uses the piece weight for pieces, cloves and slices', () => {
    expect(toGrams(2, 'piece', potato)).toBe(300);
    expect(toGrams(2, undefined, potato)).toBe(300);
    expect(toGrams(3, 'clove', potato)).toBe(450);
    expect(toGrams(1, 'slice', potato)).toBe(150);
  });

  it('cannot weigh pieces without a piece weight', () => {
    expect(toGrams(2, 'piece', flour)).toBeUndefined();
  });

  it('uses fixed weights for pinches, sprigs, leaves and bunches', () => {
    expect(toGrams(2, 'pinch', flour)).toBeCloseTo(0.6);
    expect(toGrams(3, 'sprig', flour)).toBe(6);
    expect(toGrams(10, 'leaf', flour)).toBe(5);
    expect(toGrams(1, 'bunch', flour)).toBe(100);
  });

  it('prefers the piece weight for a bunch when known', () => {
    expect(toGrams(1, 'bunch', potato)).toBe(150);
  });
});

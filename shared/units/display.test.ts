import {
  convertQuantity,
  formatAmount,
  pluralCount,
  roundAmount,
  toFraction,
} from './display';

describe('convertQuantity', () => {
  it('keeps metric weights and volumes, promoting large ones', () => {
    expect(convertQuantity(250, 'g', 'metric')).toEqual({
      amount: 250,
      unit: 'g',
    });
    expect(convertQuantity(1500, 'g', 'metric')).toEqual({
      amount: 1.5,
      unit: 'kg',
    });
    expect(convertQuantity(0.5, 'kg', 'metric')).toEqual({
      amount: 500,
      unit: 'g',
    });
    expect(convertQuantity(1200, 'ml', 'metric')).toEqual({
      amount: 1.2,
      unit: 'l',
    });
    expect(convertQuantity(1, 'cup', 'metric')).toEqual({
      amount: 240,
      unit: 'ml',
    });
  });

  it('converts weights to ounces and pounds for US measures', () => {
    const oz = convertQuantity(100, 'g', 'us');
    expect(oz.unit).toBe('oz');
    expect(oz.amount).toBeCloseTo(3.53, 2);
    const lb = convertQuantity(1, 'kg', 'us');
    expect(lb.unit).toBe('lb');
    expect(lb.amount).toBeCloseTo(2.2, 2);
  });

  it('converts volumes to cups, or spoons when small', () => {
    const cups = convertQuantity(500, 'ml', 'us');
    expect(cups.unit).toBe('cup');
    expect(cups.amount).toBeCloseTo(2.11, 2);
    expect(convertQuantity(30, 'ml', 'us')).toEqual({
      amount: 2,
      unit: 'tbsp',
    });
    expect(convertQuantity(10, 'ml', 'us')).toEqual({ amount: 2, unit: 'tsp' });
  });

  it('leaves spoons and counts alone in both systems', () => {
    for (const system of ['metric', 'us'] as const) {
      expect(convertQuantity(2, 'tsp', system)).toEqual({
        amount: 2,
        unit: 'tsp',
      });
      expect(convertQuantity(3, 'clove', system)).toEqual({
        amount: 3,
        unit: 'clove',
      });
      expect(convertQuantity(2, undefined, system)).toEqual({
        amount: 2,
        unit: undefined,
      });
    }
  });
});

describe('roundAmount', () => {
  it('rounds to what a cook would measure', () => {
    expect(roundAmount(3.2, 'g')).toBe(3);
    expect(roundAmount(0.1, 'g')).toBe(0.5);
    expect(roundAmount(37.4, 'g')).toBe(37);
    expect(roundAmount(433, 'g')).toBe(435);
    expect(roundAmount(1234, 'g')).toBe(1230);
    expect(roundAmount(7.4, 'ml')).toBe(7);
    expect(roundAmount(112, 'ml')).toBe(110);
    expect(roundAmount(1.234, 'kg')).toBeCloseTo(1.25);
    expect(roundAmount(0.2, 'pinch')).toBe(1);
    expect(roundAmount(1.37, 'tsp')).toBe(1.37);
  });
});

describe('toFraction', () => {
  it.each([
    [2, '2'],
    [0.5, '½'],
    [1.5, '1½'],
    [0.33, '⅓'],
    [0.66, '⅔'],
    [2.75, '2¾'],
    [0.125, '⅛'],
    [0.02, '⅛'],
    [1.95, '2'],
    [0, '0'],
  ])('%s → %s', (amount, text) => {
    expect(toFraction(amount)).toBe(text);
  });
});

describe('formatAmount', () => {
  it('uses fractions for spoons and counts, decimals for weights', () => {
    expect(formatAmount(1.5, 'tsp')).toBe('1½');
    expect(formatAmount(1.5, undefined)).toBe('1½');
    expect(formatAmount(1.25, 'kg')).toBe('1.25');
    expect(formatAmount(1234, 'g')).toBe('1,230');
    expect(formatAmount(3.53, 'oz')).toBe('3½');
  });

  it('formats numbers for the locale', () => {
    expect(formatAmount(1234, 'g', 'hi')).toBe('1,230');
    expect(formatAmount(12345, 'g', 'en-IN')).toBe('12,350');
  });
});

describe('pluralCount', () => {
  it('is plural above one', () => {
    expect(pluralCount(1, 'clove')).toBe(1);
    expect(pluralCount(0.5, 'cup')).toBe(1);
    expect(pluralCount(2, 'clove')).toBe(2);
  });
});

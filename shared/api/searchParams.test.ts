import {
  DEFAULT_QUERY,
  idListSchema,
  MAX_LIST_LENGTH,
  pantryParamsSchema,
  parseSearchParams,
  suggestParamsSchema,
  toSearchParams,
} from './searchParams';

const parse = (search: string) =>
  parseSearchParams(new URLSearchParams(search));

describe('parseSearchParams', () => {
  it('returns defaults for an empty query string', () => {
    expect(parse('')).toEqual({ query: DEFAULT_QUERY, issues: [] });
  });

  it('reads every parameter', () => {
    const { query, issues } = parse(
      'q=momo&cuisine=nepali,tibetan&region=hills&diet=vegan&course=snack' +
        '&festival=dashain&difficulty=easy&with=potato&without=onion' +
        '&time=45&spice=2&sort=time-asc&page=3&size=24',
    );
    expect(issues).toEqual([]);
    expect(query).toEqual({
      q: 'momo',
      cuisines: ['nepali', 'tibetan'],
      regions: ['hills'],
      diets: ['vegan'],
      courses: ['snack'],
      festivals: ['dashain'],
      difficulties: ['easy'],
      include: ['potato'],
      exclude: ['onion'],
      maxTime: 45,
      maxSpice: 2,
      sort: 'time-asc',
      page: 3,
      pageSize: 24,
    });
  });

  it('drops invalid values and reports each one', () => {
    const { query, issues } = parse(
      'cuisine=nepali,martian&diet=keto&sort=random&page=-1&size=13' +
        '&spice=9&time=abc&with=Bad%20Id',
    );
    expect(query.cuisines).toEqual(['nepali']);
    expect(query.diets).toEqual([]);
    expect(query.sort).toBe('relevance');
    expect(query.page).toBe(1);
    expect(query.pageSize).toBe(12);
    expect(query.maxSpice).toBeUndefined();
    expect(query.maxTime).toBeUndefined();
    expect(query.include).toEqual([]);
    expect(issues.map((issue) => issue.path)).toEqual([
      'cuisine',
      'diet',
      'with',
      'time',
      'spice',
      'sort',
      'page',
      'size',
    ]);
  });

  it('ignores blanks and duplicates in lists', () => {
    expect(parse('cuisine=nepali,,nepali, indian').query.cuisines).toEqual([
      'nepali',
      'indian',
    ]);
  });

  it('caps long lists and long queries', () => {
    const many = Array.from({ length: MAX_LIST_LENGTH + 5 }, (_, i) => `x${i}`);
    const parsed = parse(`with=${many.join(',')}&q=${'a'.repeat(150)}`);
    expect(parsed.query.include).toHaveLength(MAX_LIST_LENGTH);
    expect(parsed.query.q).toHaveLength(100);
    expect(parsed.issues.map((issue) => issue.path)).toEqual(['q', 'with']);
  });

  it('refuses to include and exclude the same ingredient', () => {
    const { query, issues } = parse('with=onion,garlic&without=onion');
    expect(query.include).toEqual(['onion', 'garlic']);
    expect(query.exclude).toEqual([]);
    expect(issues).toHaveLength(1);
  });

  it('rejects regions that are not real', () => {
    expect(parse('region=atlantis').issues).toHaveLength(1);
  });
});

describe('toSearchParams', () => {
  it('leaves out defaults', () => {
    expect(toSearchParams(DEFAULT_QUERY).toString()).toBe('');
    expect(
      toSearchParams({ q: '  ', page: 1, sort: 'relevance' }).toString(),
    ).toBe('');
  });

  it('round-trips through parseSearchParams', () => {
    const query = {
      ...DEFAULT_QUERY,
      q: 'aloo tama',
      cuisines: ['nepali' as const],
      include: ['potato', 'bamboo-shoot'],
      maxTime: 60,
      maxSpice: 0 as const,
      sort: 'name' as const,
      page: 2,
      pageSize: 48 as const,
    };
    const params = toSearchParams(query);
    expect(params.get('with')).toBe('potato,bamboo-shoot');
    expect(parseSearchParams(params)).toEqual({ query, issues: [] });
  });
});

describe('API schemas', () => {
  it('parses id lists', () => {
    expect(idListSchema.parse('momo, dal-bhat')).toEqual(['momo', 'dal-bhat']);
    expect(idListSchema.safeParse('').success).toBe(false);
    expect(idListSchema.safeParse('Not Valid').success).toBe(false);
  });

  it('parses pantry parameters with defaults', () => {
    expect(pantryParamsSchema.parse({ have: 'rice,potato' })).toEqual({
      have: ['rice', 'potato'],
      page: 1,
      size: 12,
    });
    expect(
      pantryParamsSchema.safeParse({ have: 'rice', size: '13' }).success,
    ).toBe(false);
    expect(pantryParamsSchema.safeParse({ have: '' }).success).toBe(false);
  });

  it('requires a non-blank suggestion query', () => {
    expect(suggestParamsSchema.safeParse({ q: ' ' }).success).toBe(false);
    expect(suggestParamsSchema.parse({ q: ' mo ' })).toEqual({ q: 'mo' });
  });
});

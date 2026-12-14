import type { Course, Cuisine, Diet, Festival } from '../domain';

/**
 * Words people type for each category, in English, Nepali and Hindi, so a
 * query like "नेपाली" or "dasain" finds the right recipes.
 */
export const CUISINE_WORDS: Record<Cuisine, readonly string[]> = {
  nepali: ['nepali', 'nepalese', 'nepal', 'नेपाली', 'नेपाल'],
  indian: ['indian', 'india', 'भारतीय', 'भारत', 'हिन्दुस्तानी'],
  tibetan: ['tibetan', 'tibet', 'तिब्बती', 'भोटे'],
  bhutanese: ['bhutanese', 'bhutan', 'भुटानी'],
  chinese: ['chinese', 'china', 'चिनियाँ', 'चीनी'],
  thai: ['thai', 'thailand', 'थाई'],
  japanese: ['japanese', 'japan', 'जापानी'],
  korean: ['korean', 'korea', 'कोरियाली', 'कोरियाई'],
  'middle-eastern': [
    'middle eastern',
    'arabic',
    'lebanese',
    'levantine',
    'अरबी',
  ],
  italian: ['italian', 'italy', 'इटालियन', 'इतालवी'],
  greek: ['greek', 'greece', 'ग्रीक', 'यूनानी'],
  mexican: ['mexican', 'mexico', 'मेक्सिकन'],
  ethiopian: ['ethiopian', 'ethiopia', 'इथियोपियाली'],
};

export const COURSE_WORDS: Record<Course, readonly string[]> = {
  breakfast: ['breakfast', 'nasta', 'nashta', 'खाजा', 'नाश्ता', 'बिहानको खाना'],
  main: ['main', 'dinner', 'lunch', 'khana', 'खाना', 'भोजन'],
  side: ['side', 'tarkari', 'sabzi', 'तरकारी', 'सब्ज़ी'],
  soup: ['soup', 'jhol', 'झोल', 'सूप', 'शोरबा'],
  snack: ['snack', 'khaja', 'खाजा', 'नमकीन', 'chaat'],
  bread: ['bread', 'roti', 'रोटी', 'flatbread'],
  condiment: ['achar', 'pickle', 'chutney', 'sauce', 'अचार', 'चटनी'],
  dessert: ['dessert', 'sweet', 'mithai', 'मिठाई', 'गुलियो'],
  drink: ['drink', 'beverage', 'पेय', 'पिउने'],
};

export const FESTIVAL_WORDS: Record<Festival, readonly string[]> = {
  dashain: ['dashain', 'dasain', 'vijaya dashami', 'दशैं', 'दसैं', 'दशहरा'],
  tihar: ['tihar', 'deepawali', 'bhai tika', 'तिहार', 'भाइटीका'],
  teej: ['teej', 'tij', 'तीज'],
  'maghe-sankranti': [
    'maghe sankranti',
    'makar sankranti',
    'maghi',
    'माघे संक्रान्ति',
    'मकर संक्रांति',
  ],
  diwali: ['diwali', 'deepavali', 'दिवाली', 'दीपावली'],
  holi: ['holi', 'fagu purnima', 'होली', 'फागु'],
  'yomari-punhi': ['yomari punhi', 'योमरी पुन्ही'],
  losar: ['losar', 'ल्होसार'],
  'janai-purnima': ['janai purnima', 'raksha bandhan', 'जनै पूर्णिमा'],
  chhath: ['chhath', 'छठ'],
  pongal: ['pongal', 'पोंगल'],
  onam: ['onam', 'ओणम'],
  'ganesh-chaturthi': ['ganesh chaturthi', 'गणेश चतुर्थी'],
  navratri: ['navratri', 'navaratri', 'नवरात्रि'],
  eid: ['eid', 'ईद'],
  'lunar-new-year': ['lunar new year', 'chinese new year', 'spring festival'],
};

export const DIET_WORDS: Record<Diet, readonly string[]> = {
  vegetarian: ['vegetarian', 'veg', 'shakahari', 'शाकाहारी'],
  vegan: ['vegan', 'plant based', 'भेगन', 'वीगन'],
  jain: ['jain', 'जैन'],
  'gluten-free': ['gluten free'],
  'dairy-free': ['dairy free'],
  'nut-free': ['nut free'],
};

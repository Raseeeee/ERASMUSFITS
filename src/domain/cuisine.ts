/**
 * Países de origen (cualquiera del mundo) y cocinas regionales: básicos que te resultan
 * familiares, cambios de ingredientes para acercar una receta a lo que comes en casa y
 * un consejo de sabor. Lógica pura.
 *
 * Solo hay recetas y precios de los países de `COUNTRIES` (destinos). Para los demás
 * orígenes se usa la cocina de su región, construida con alimentos de la semilla.
 */
import type { Food } from './foods';
import { COUNTRIES, type CountryCode } from './types';

/** Código ISO 3166-1 alfa-2 de un país de origen. */
export type OriginCode = string;

export const REGIONS = [
  'southEurope',
  'centralEastEurope',
  'northWestEurope',
  'anglo',
  'eastAsia',
  'southeastAsia',
  'southAsia',
  'centralAsia',
  'mena',
  'subSaharan',
  'latam',
  'global',
] as const;
export type Region = (typeof REGIONS)[number];

/** Cocina asociada a un origen: un país con datos propios o una región. */
export type Cuisine = { kind: 'country'; country: CountryCode } | { kind: 'region'; region: Region };

const REGION_COUNTRIES: Record<Exclude<Region, 'global'>, string> = {
  southEurope: 'PT GR MT CY HR SI AD SM VA MC',
  centralEastEurope: 'CZ SK HU RO BG UA BY MD LT LV EE RS ME BA MK AL XK RU GE AM',
  northWestEurope: 'FR BE NL LU AT CH LI DK SE NO FI IS',
  anglo: 'GB IE US CA AU NZ',
  eastAsia: 'JP CN KR KP TW HK MO MN',
  southeastAsia: 'TH VN ID MY PH SG KH LA MM BN TL',
  southAsia: 'IN PK BD LK NP BT MV AF',
  centralAsia: 'KZ UZ KG TJ TM AZ',
  mena: 'MA DZ TN LY EG SD SA AE QA KW BH OM YE JO LB SY IQ IR IL PS MR',
  subSaharan:
    'NG GH SN CI ML BF NE TD CM CF GA CG CD AO ZM ZW MZ MW TZ KE UG RW BI ET ER DJ SO SS ZA NA BW LS SZ MG MU SC KM CV GM GN GW SL LR TG BJ ST GQ',
  latam:
    'MX GT BZ SV HN NI CR PA CU DO HT JM PR TT BS BB AG DM GD KN LC VC AR BO BR CL CO EC GY PY PE SR UY VE',
};
const GLOBAL_COUNTRIES = 'FJ PG WS TO VU SB KI MH FM NR PW TV';

const REGION_OF = new Map<string, Region>();
for (const [region, codes] of Object.entries(REGION_COUNTRIES)) {
  for (const c of codes.split(' ')) REGION_OF.set(c, region as Region);
}
for (const c of GLOBAL_COUNTRIES.split(' ')) REGION_OF.set(c, 'global');

/** Todos los países que se pueden elegir como origen. */
export const ORIGIN_COUNTRIES: readonly OriginCode[] = [...COUNTRIES, ...REGION_OF.keys()];
const ORIGIN_SET = new Set(ORIGIN_COUNTRIES);

export const isOrigin = (c: string): boolean => ORIGIN_SET.has(c);
export const isDataCountry = (c: string): c is CountryCode => (COUNTRIES as readonly string[]).includes(c);

export function cuisineOf(origin: OriginCode): Cuisine {
  if (isDataCountry(origin)) return { kind: 'country', country: origin };
  return { kind: 'region', region: REGION_OF.get(origin) ?? 'global' };
}

/** Regiones europeas que reutilizan los básicos de países con datos. */
export const REGION_LIKE: Partial<Record<Region, CountryCode[]>> = {
  southEurope: ['ES', 'IT'],
  centralEastEurope: ['PL'],
  northWestEurope: ['DE'],
};

/** Básicos de cada región (ids de la semilla). Las regiones de `REGION_LIKE` los toman del país. */
export const REGION_STAPLES: Record<Region, string[]> = {
  southEurope: [],
  centralEastEurope: [],
  northWestEurope: [],
  anglo: [
    'oats', 'bread_whole', 'toast_bread', 'peanut_butter', 'egg', 'chicken_breast', 'potato_boiled', 'cheese_hard',
    'milk_semi', 'apple', 'banana', 'beans_canned', 'tuna_canned', 'broccoli_cooked', 'butter', 'greek_yogurt',
  ],
  eastAsia: [
    'rice_raw', 'rice_cooked', 'egg', 'tofu', 'chicken_thigh', 'pork_loin', 'salmon', 'mackerel', 'shrimp', 'cabbage',
    'mushrooms', 'broccoli_cooked', 'spinach', 'carrot', 'onion', 'cucumber', 'tea_green', 'soy_drink',
  ],
  southeastAsia: [
    'rice_raw', 'rice_cooked', 'egg', 'chicken_thigh', 'tofu', 'shrimp', 'peanuts', 'cucumber', 'cabbage', 'carrot',
    'onion', 'banana', 'sunflower_oil', 'pork_loin', 'green_beans',
  ],
  southAsia: [
    'rice_raw', 'red_lentils_raw', 'lentils_raw', 'chickpeas_raw', 'chickpeas_cooked', 'yogurt_plain', 'potato_boiled',
    'cauliflower_cooked', 'spinach', 'onion', 'tomato', 'pita', 'chicken_thigh', 'egg', 'green_peas', 'milk_whole',
    'sunflower_oil', 'tea_black',
  ],
  centralAsia: [
    'rice_raw', 'bulgur_raw', 'minced_beef', 'chicken_breast', 'yogurt_plain', 'kefir', 'white_cheese', 'bread_white',
    'tomato', 'cucumber', 'onion', 'carrot', 'potato_boiled', 'egg', 'sunflower_oil', 'tea_black',
  ],
  mena: [
    'bulgur_raw', 'couscous_cooked', 'rice_raw', 'chickpeas_raw', 'chickpeas_cooked', 'lentils_raw', 'red_lentils_raw',
    'pita', 'hummus', 'tahini', 'yogurt_plain', 'white_cheese', 'tomato', 'cucumber', 'eggplant', 'onion', 'olive_oil',
    'dates', 'chicken_breast', 'minced_beef', 'egg', 'tea_black',
  ],
  subSaharan: [
    'rice_raw', 'beans_white_raw', 'kidney_beans_canned', 'sweet_potato', 'chicken_thigh', 'egg', 'peanuts', 'onion',
    'tomato', 'cabbage', 'banana', 'sunflower_oil', 'sardines_canned', 'corn_canned',
  ],
  latam: [
    'rice_raw', 'kidney_beans_canned', 'beans_white_raw', 'tortilla_wrap', 'corn_canned', 'avocado', 'chicken_breast',
    'minced_beef', 'egg', 'tomato', 'onion', 'bell_pepper', 'banana', 'potato_boiled', 'cheese_hard', 'sunflower_oil',
  ],
  global: ['rice_raw', 'egg', 'chicken_breast', 'onion', 'tomato', 'banana', 'potato_boiled', 'sunflower_oil'],
};

const BREADS = ['bread_white', 'bread_whole', 'bread_roll', 'toast_bread', 'bread_rye'];
const CURED_PORK = ['serrano_ham', 'chorizo', 'ham_cooked', 'bratwurst', 'kielbasa', 'frankfurter'];
const all = (ids: string[], to: string) => Object.fromEntries(ids.map((id) => [id, to]));

/** Cambios de ingrediente por región: id original → id que te resulta más familiar. */
export const REGION_SWAPS: Record<Region, Record<string, string>> = {
  southEurope: {},
  centralEastEurope: {},
  northWestEurope: {},
  anglo: {},
  global: {},
  eastAsia: {
    ...all(BREADS, 'rice_cooked'),
    pasta_raw: 'rice_raw',
    bulgur_raw: 'rice_raw',
    couscous_cooked: 'rice_cooked',
    potato_boiled: 'rice_cooked',
    olive_oil: 'sunflower_oil',
  },
  southeastAsia: {
    ...all(BREADS, 'rice_cooked'),
    pasta_raw: 'rice_raw',
    bulgur_raw: 'rice_raw',
    couscous_cooked: 'rice_cooked',
    potato_boiled: 'rice_cooked',
    olive_oil: 'sunflower_oil',
  },
  southAsia: {
    ...all(BREADS, 'pita'),
    pasta_raw: 'rice_raw',
    lentils_raw: 'red_lentils_raw',
    pork_loin: 'chicken_breast',
    beef_lean: 'chicken_breast',
    minced_mixed: 'minced_turkey',
    minced_beef: 'minced_turkey',
    ...all(CURED_PORK, 'turkey_slices'),
  },
  centralAsia: {
    pork_loin: 'chicken_breast',
    minced_mixed: 'minced_beef',
    ...all(CURED_PORK, 'sucuk'),
    pasta_raw: 'rice_raw',
  },
  mena: {
    ...all(BREADS, 'pita'),
    pork_loin: 'chicken_breast',
    minced_mixed: 'minced_beef',
    ...all(CURED_PORK, 'sucuk'),
    butter: 'olive_oil',
  },
  subSaharan: {
    potato_boiled: 'sweet_potato',
    pasta_raw: 'rice_raw',
  },
  latam: {
    ...all(BREADS, 'tortilla_wrap'),
    chickpeas_raw: 'beans_white_raw',
    lentils_raw: 'beans_white_raw',
    chickpeas_cooked: 'kidney_beans_canned',
    lentils_cooked: 'kidney_beans_canned',
    olive_oil: 'sunflower_oil',
  },
};

export interface Swap {
  from: string;
  to: string;
  gramsFrom: number;
  gramsTo: number;
}

const round5 = (g: number) => Math.max(5, Math.round(g / 5) * 5);

/**
 * Aplica los cambios de una cocina a una lista de ingredientes, conservando las kcal de
 * cada uno (los gramos se escalan por la densidad energética). Solo cambia a alimentos que
 * existan y que `available` acepte (p. ej., con precio en el país donde compras).
 */
export function adaptIngredients(
  ingredients: { foodId: string; grams: number }[],
  swaps: Record<string, string>,
  foods: Map<string, Food>,
  available: (foodId: string) => boolean = () => true,
): { ingredients: { foodId: string; grams: number }[]; swaps: Swap[] } {
  const out: { foodId: string; grams: number }[] = [];
  const done: Swap[] = [];
  for (const ing of ingredients) {
    const toId = swaps[ing.foodId];
    const from = foods.get(ing.foodId);
    const to = toId ? foods.get(toId) : undefined;
    if (!toId || !from || !to || !available(toId)) {
      out.push({ ...ing });
      continue;
    }
    const grams = to.per100g.kcal > 0 && from.per100g.kcal > 0 ? round5((ing.grams * from.per100g.kcal) / to.per100g.kcal) : ing.grams;
    done.push({ from: ing.foodId, to: toId, gramsFrom: ing.grams, gramsTo: grams });
    out.push({ foodId: toId, grams });
  }
  // Si dos ingredientes acaban siendo el mismo, se suman.
  const merged = new Map<string, number>();
  for (const i of out) merged.set(i.foodId, (merged.get(i.foodId) ?? 0) + i.grams);
  return { ingredients: [...merged].map(([foodId, grams]) => ({ foodId, grams })), swaps: done };
}

/** Bandera emoji de un código ISO alfa-2 (indicadores regionales). */
export function flagOf(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return '';
  return String.fromCodePoint(...[...code].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}

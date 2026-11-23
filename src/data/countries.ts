import type { CountryInfo, PriceTable, SubstitutionGroup } from '../domain/prices';
import type { CountryCode } from '../domain/types';
import countriesJson from './countries.json';
import ES from './prices/ES.json';
import IT from './prices/IT.json';
import DE from './prices/DE.json';
import PL from './prices/PL.json';
import TR from './prices/TR.json';
import { seedFoods } from './foods';
import type { Food } from '../domain/foods';
import { REGION_LIKE, REGION_STAPLES, REGION_SWAPS, cuisineOf, type OriginCode } from '../domain/cuisine';

export const countries = countriesJson.countries as Record<CountryCode, CountryInfo>;
export const substitutionGroups = countriesJson.substitutionGroups as Record<string, SubstitutionGroup>;
export const priceTables = { ES, IT, DE, PL, TR } as Record<CountryCode, PriceTable>;
export const seedFoodMap: Map<string, Food> = new Map(seedFoods.map((f) => [f.id, f]));

/** Básicos del país de origen: los del país si hay datos, si no los de su región. */
export function originStaples(origin: OriginCode): string[] {
  const c = cuisineOf(origin);
  if (c.kind === 'country') return countries[c.country].staples;
  const like = REGION_LIKE[c.region];
  return like ? [...new Set(like.flatMap((k) => countries[k].staples))] : REGION_STAPLES[c.region];
}

/** Cambios de ingredientes para acercar una receta a la cocina del origen (vacío si hay datos propios). */
export function originSwaps(origin: OriginCode): Record<string, string> {
  const c = cuisineOf(origin);
  return c.kind === 'country' ? {} : REGION_SWAPS[c.region];
}

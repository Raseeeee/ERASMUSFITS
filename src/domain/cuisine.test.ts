import { describe, expect, it } from 'vitest';
import seed from '../data/foods.seed.json';
import type { Food } from './foods';
import {
  ORIGIN_COUNTRIES,
  REGIONS,
  REGION_STAPLES,
  REGION_SWAPS,
  adaptIngredients,
  cuisineOf,
  flagOf,
  isOrigin,
} from './cuisine';
import { validateTrip } from './profile';

const foods = new Map((seed as unknown as Food[]).map((f) => [f.id, f]));

describe('países de origen', () => {
  it('incluye los 5 países con datos y el resto del mundo, sin duplicados', () => {
    expect(ORIGIN_COUNTRIES.slice(0, 5)).toEqual(['ES', 'IT', 'DE', 'PL', 'TR']);
    expect(ORIGIN_COUNTRIES.length).toBeGreaterThan(180);
    expect(new Set(ORIGIN_COUNTRIES).size).toBe(ORIGIN_COUNTRIES.length);
    for (const c of ORIGIN_COUNTRIES) expect(c).toMatch(/^[A-Z]{2}$/);
  });

  it('asigna cocina: país con datos o región', () => {
    expect(cuisineOf('ES')).toEqual({ kind: 'country', country: 'ES' });
    expect(cuisineOf('JP')).toEqual({ kind: 'region', region: 'eastAsia' });
    expect(cuisineOf('MX')).toEqual({ kind: 'region', region: 'latam' });
    expect(cuisineOf('MA')).toEqual({ kind: 'region', region: 'mena' });
    expect(cuisineOf('ZZ')).toEqual({ kind: 'region', region: 'global' });
    expect(isOrigin('JP')).toBe(true);
    expect(isOrigin('ZZ')).toBe(false);
  });

  it('validateTrip acepta cualquier origen pero solo destinos con datos', () => {
    expect(validateTrip({ erasmus: true, origin: 'JP', destination: 'TR' })).toBe(true);
    expect(validateTrip({ erasmus: true, origin: 'ZZ', destination: 'TR' })).toBe(false);
    expect(validateTrip({ erasmus: true, origin: 'JP', destination: 'JP' as 'TR' })).toBe(false);
    expect(validateTrip({ erasmus: false, nationality: 'JP' as 'TR' })).toBe(false);
  });

  it('bandera a partir del código', () => {
    expect(flagOf('JP')).toBe('🇯🇵');
    expect(flagOf('es')).toBe('');
  });
});

describe('cocinas regionales', () => {
  it('los básicos y los cambios usan alimentos que existen en la semilla', () => {
    for (const r of REGIONS) {
      for (const id of REGION_STAPLES[r]) expect(foods.has(id), `${r}: ${id}`).toBe(true);
      for (const [from, to] of Object.entries(REGION_SWAPS[r])) {
        expect(foods.has(from), `${r}: ${from}`).toBe(true);
        expect(foods.has(to), `${r}: ${to}`).toBe(true);
      }
    }
  });

  it('adaptar conserva las kcal de cada ingrediente (redondeo a 5 g)', () => {
    const { ingredients, swaps } = adaptIngredients(
      [{ foodId: 'pasta_raw', grams: 100 }, { foodId: 'egg', grams: 120 }],
      REGION_SWAPS.eastAsia,
      foods,
    );
    expect(swaps).toHaveLength(1);
    expect(swaps[0]).toMatchObject({ from: 'pasta_raw', to: 'rice_raw', gramsFrom: 100 });
    const kcal = (id: string, g: number) => (foods.get(id)!.per100g.kcal * g) / 100;
    expect(Math.abs(kcal('rice_raw', swaps[0].gramsTo) - kcal('pasta_raw', 100))).toBeLessThan(25);
    expect(ingredients[1]).toEqual({ foodId: 'egg', grams: 120 });
  });

  it('no cambia a alimentos no disponibles y junta ingredientes repetidos', () => {
    const ings = [{ foodId: 'bread_white', grams: 60 }, { foodId: 'pita', grams: 50 }];
    expect(adaptIngredients(ings, REGION_SWAPS.mena, foods, () => false).swaps).toHaveLength(0);
    const r = adaptIngredients(ings, REGION_SWAPS.mena, foods);
    expect(r.ingredients).toHaveLength(1);
    expect(r.ingredients[0].foodId).toBe('pita');
  });
});

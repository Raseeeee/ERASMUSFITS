import { useMemo } from 'react';
import { originStaples, originSwaps, priceTables, seedFoodMap } from '../../data/countries';
import { recipesByCountry } from '../../data/recipes';
import { adaptIngredients, type Swap } from '../../domain/cuisine';
import { activeCountry } from '../../domain/profile';
import type { PriceTable } from '../../domain/prices';
import { recipeInfo, type Recipe, type RecipeInfo } from '../../domain/recipes';
import type { CountryCode } from '../../domain/types';
import { useAppStore } from '../../store/appStore';

/** País donde se compra (destino o nacionalidad) y país de origen (cualquiera) si es Erasmus. */
export function useCountries(): { buyCountry: CountryCode; origin: string | null } {
  const trip = useAppStore((s) => s.trip);
  if (!trip) return { buyCountry: 'ES', origin: null };
  return { buyCountry: activeCountry(trip), origin: trip.erasmus ? trip.origin : null };
}

/**
 * Versión de la receta adaptada a la cocina del país de origen: cambia ingredientes por
 * otros más familiares que se vendan en el país donde compras. Sin cambios → `swaps` vacío.
 */
export function adaptRecipe(recipe: Recipe, origin: string | null, table: PriceTable): { recipe: Recipe; swaps: Swap[] } {
  if (!origin || origin === recipe.country) return { recipe, swaps: [] };
  const r = adaptIngredients(recipe.ingredients, originSwaps(origin), seedFoodMap, (id) => !!table.items[id]);
  return r.swaps.length ? { recipe: { ...recipe, ingredients: r.ingredients }, swaps: r.swaps } : { recipe, swaps: [] };
}

/**
 * Información de las recetas de `recipeCountry`, con precios del país donde compras.
 * `familiar`: ≥ 50 % de los ingredientes son básicos de tu país (o región) de origen.
 * `adaptable`: se puede acercar a tu cocina cambiando algún ingrediente.
 */
export function useRecipeInfos(recipeCountry: CountryCode): (RecipeInfo & { familiar: boolean; adaptable: boolean })[] {
  const { buyCountry, origin } = useCountries();
  return useMemo(() => {
    const staples = origin ? new Set(originStaples(origin)) : null;
    const table = priceTables[buyCountry];
    return recipesByCountry[recipeCountry].map((r) => {
      const info = recipeInfo(r, seedFoodMap, table);
      const familiar =
        !!staples && r.ingredients.filter((i) => staples.has(i.foodId)).length / r.ingredients.length >= 0.5;
      const adaptable = adaptRecipe(r, origin, table).swaps.length > 0;
      return { ...info, familiar, adaptable };
    });
  }, [recipeCountry, buyCountry, origin]);
}

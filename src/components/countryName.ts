/** Nombre de cualquier país en el idioma de la interfaz (Intl, sin textos propios). */
const cache = new Map<string, Intl.DisplayNames | null>();

export function countryName(code: string, lang: string): string {
  if (!cache.has(lang)) {
    try {
      cache.set(lang, new Intl.DisplayNames([lang], { type: 'region' }));
    } catch {
      cache.set(lang, null);
    }
  }
  const dn = cache.get(lang);
  try {
    return dn?.of(code) ?? code;
  } catch {
    return code;
  }
}

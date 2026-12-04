import { pt } from './pt';
import { CATEGORY_IDS } from '../lib/project-schema';

export const locales = ['pt'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'pt';

const dictionaries = { pt };

/** Dicionário de textos do idioma. Hoje só existe 'pt'. */
export const useT = (locale: Locale = defaultLocale) => dictionaries[locale];

/** Mapa de rotas por idioma, para trocar caminhos sem mexer nos componentes. */
const routes = {
  pt: { home: '/', projects: '/projetos', about: '/sobre' },
} as const;

export const routesFor = (locale: Locale = defaultLocale) => routes[locale];
export const projectUrl = (slug: string, locale: Locale = defaultLocale) => `${routes[locale].projects}/${slug}`;

/** Categorias na ordem de exibição dos filtros. */
export const categoryOrder = CATEGORY_IDS;

export function formatDate(iso: string, locale: Locale = defaultLocale) {
  const map = { pt: 'pt-BR' } as const;
  return new Intl.DateTimeFormat(map[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

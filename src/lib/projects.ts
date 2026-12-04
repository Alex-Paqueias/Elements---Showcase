/**
 * Camada de acesso aos dados. As páginas e componentes usam SOMENTE estas
 * funções — nunca leem os JSONs diretamente. Se um dia a fonte mudar (CMS,
 * banco de dados), basta reescrever este arquivo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { sortByDate, validateProjects, type CategoryId, type Project } from './project-schema';

const realFiles = import.meta.glob('../data/projects/*.json', { eager: true, import: 'default' });
const exampleFiles = import.meta.glob('../data/examples/*.json', { eager: true, import: 'default' });

/**
 * Exemplos fictícios aparecem só no `npm run dev` ou com SHOWCASE_EXAMPLES=true.
 * Em produção, por padrão, nunca são publicados.
 */
const includeExamples = import.meta.env.DEV || process.env.SHOWCASE_EXAMPLES === 'true';

const publicDir = path.join(process.cwd(), 'public');
const fileExists = (p: string) => fs.existsSync(path.join(publicDir, p));

function load(files: Record<string, unknown>, isExample: boolean): Project[] {
  const entries = Object.entries(files).map(([source, raw]) => ({ source: source.replace('../', 'src/'), raw }));
  const { projects, errors } = validateProjects(entries, { fileExists });
  if (errors.length) {
    throw new Error(`\n\nDados de projeto inválidos:\n- ${errors.join('\n- ')}\n`);
  }
  return projects.map((p) => ({ ...p, isExample }));
}

let cache: Project[] | undefined;

export function getAllProjects(): Project[] {
  if (cache) return cache;
  const real = load(realFiles, false);
  const examples = includeExamples ? load(exampleFiles, true) : [];
  const realSlugs = new Set(real.map((p) => p.slug));
  cache = sortByDate([...real, ...examples.filter((p) => !realSlugs.has(p.slug))]);
  return cache;
}

export const getProjectBySlug = (slug: string) => getAllProjects().find((p) => p.slug === slug);
export const getFeaturedProjects = () => getAllProjects().filter((p) => p.featured);
export const getRecentProjects = (limit = 6) => getAllProjects().slice(0, limit);

export function countByCategory(): Record<CategoryId, number> {
  const counts = { jogos: 0, sites: 0, educacionais: 0, outros: 0 };
  for (const p of getAllProjects()) counts[p.category]++;
  return counts;
}

/**
 * Modelo e validação dos projetos do Elements Showcase.
 *
 * Este arquivo não depende de Astro nem de Node: é usado tanto pela camada
 * de dados (no build) quanto pelo script `npm run check:data`.
 * Qualquer erro aqui impede o build — projeto incompleto nunca é publicado.
 */

export const CATEGORY_IDS = ['jogos', 'sites', 'educacionais', 'outros'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Person {
  name: string;
  role: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: CategoryId;
  tags: string[];
  featured: boolean;
  description: string;
  objective: string;
  cover: ProjectImage;
  gallery: ProjectImage[];
  technologies: string[];
  students: Person[];
  teacher: Person;
  /** Data em que o projeto ENTROU no Showcase (AAAA-MM-DD). Ordena o catálogo. */
  publishedAt: string;
  /** Confirma que há autorização para publicar nomes, imagens e o trabalho. */
  publicationAuthorized: true;
  links: {
    /** Demonstração pública (Vercel). Opcional só em casos excepcionais. */
    demo?: string;
    github: string;
  };
  /** Definido pela camada de dados: true para dados fictícios de exemplo. */
  isExample?: boolean;
}

export interface ValidateOptions {
  /** Verifica se um caminho público (ex.: /images/...) existe em /public. */
  fileExists?: (publicPath: string) => boolean;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const LIMITS = {
  title: 80,
  description: 600,
  objective: 400,
  alt: 200,
  name: 80,
  role: 60,
  tag: 30,
  tech: 30,
  tags: 8,
  technologies: 12,
  gallery: 8,
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Valida um projeto bruto (JSON). Retorna o projeto tipado ou a lista de erros. */
export function validateProject(
  raw: unknown,
  source: string,
  opts: ValidateOptions = {},
): { project?: Project; errors: string[] } {
  const errors: string[] = [];
  const err = (field: string, msg: string) => errors.push(`${source} → ${field}: ${msg}`);

  if (!isObj(raw)) return { errors: [`${source}: o arquivo não contém um objeto JSON`] };

  const str = (v: unknown, field: string, max: number): string => {
    if (typeof v !== 'string' || v.trim() === '') {
      err(field, 'obrigatório (texto não vazio)');
      return '';
    }
    if (v.length > max) err(field, `máximo de ${max} caracteres (tem ${v.length})`);
    return v.trim();
  };

  const strList = (v: unknown, field: string, maxItems: number, maxLen: number, min = 0): string[] => {
    if (!Array.isArray(v)) {
      err(field, 'deve ser uma lista');
      return [];
    }
    if (v.length < min) err(field, `precisa de pelo menos ${min} item(ns)`);
    if (v.length > maxItems) err(field, `máximo de ${maxItems} itens`);
    const out = v.map((item, i) => str(item, `${field}[${i}]`, maxLen));
    const dup = out.filter((x, i) => x && out.findIndex((y) => y.toLowerCase() === x.toLowerCase()) !== i);
    if (dup.length) err(field, `itens repetidos: ${[...new Set(dup)].join(', ')}`);
    return out;
  };

  const person = (v: unknown, field: string): Person => {
    if (!isObj(v)) {
      err(field, 'deve ser um objeto { name, role }');
      return { name: '', role: '' };
    }
    return { name: str(v.name, `${field}.name`, LIMITS.name), role: str(v.role, `${field}.role`, LIMITS.role) };
  };

  const allowedKeys = new Set([
    '$comment', 'id', 'slug', 'title', 'category', 'tags', 'featured', 'description', 'objective',
    'cover', 'gallery', 'technologies', 'students', 'teacher', 'publishedAt',
    'publicationAuthorized', 'links',
  ]);
  for (const key of Object.keys(raw)) if (!allowedKeys.has(key)) err(key, 'campo desconhecido');

  const id = str(raw.id, 'id', 60);
  if (id && !SLUG_RE.test(id)) err('id', 'use só letras minúsculas, números e hífens');

  const slug = str(raw.slug, 'slug', 60);
  if (slug && !SLUG_RE.test(slug)) err('slug', 'use só letras minúsculas, números e hífens (ex.: museu-interativo)');

  const image = (v: unknown, field: string): ProjectImage => {
    if (!isObj(v)) {
      err(field, 'deve ser um objeto { src, alt }');
      return { src: '', alt: '' };
    }
    const src = str(v.src, `${field}.src`, 200);
    const alt = str(v.alt, `${field}.alt`, LIMITS.alt);
    if (src) {
      const prefix = `/images/projects/${slug}/`;
      if (slug && !src.startsWith(prefix)) err(`${field}.src`, `deve ficar em ${prefix}`);
      if (!/\.(webp|jpe?g|png|avif|svg)$/i.test(src)) err(`${field}.src`, 'formato aceito: webp, jpg, png, avif ou svg');
      if (src.includes('..')) err(`${field}.src`, 'caminho inválido');
      if (opts.fileExists && !opts.fileExists(src)) err(`${field}.src`, `arquivo não encontrado em public${src}`);
    }
    return { src, alt };
  };

  const title = str(raw.title, 'title', LIMITS.title);

  let category = raw.category as CategoryId;
  if (!CATEGORY_IDS.includes(category)) {
    err('category', `deve ser uma destas: ${CATEGORY_IDS.join(', ')}`);
    category = 'outros';
  }

  const tags = strList(raw.tags ?? [], 'tags', LIMITS.tags, LIMITS.tag);

  if (raw.featured !== undefined && typeof raw.featured !== 'boolean') err('featured', 'deve ser true ou false');
  const featured = raw.featured === true;

  const description = str(raw.description, 'description', LIMITS.description);
  const objective = str(raw.objective, 'objective', LIMITS.objective);

  const cover = image(raw.cover, 'cover');

  let gallery: ProjectImage[] = [];
  if (raw.gallery !== undefined) {
    if (!Array.isArray(raw.gallery)) err('gallery', 'deve ser uma lista');
    else {
      if (raw.gallery.length > LIMITS.gallery) err('gallery', `máximo de ${LIMITS.gallery} imagens`);
      gallery = raw.gallery.map((g, i) => image(g, `gallery[${i}]`));
    }
  }

  const technologies = strList(raw.technologies, 'technologies', LIMITS.technologies, LIMITS.tech, 1);

  let students: Person[] = [];
  if (!Array.isArray(raw.students) || raw.students.length === 0) err('students', 'precisa de pelo menos 1 aluno');
  else students = raw.students.map((s, i) => person(s, `students[${i}]`));

  const teacher = person(raw.teacher, 'teacher');

  const publishedAt = str(raw.publishedAt, 'publishedAt', 10);
  if (publishedAt) {
    const d = new Date(`${publishedAt}T00:00:00Z`);
    if (!DATE_RE.test(publishedAt) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== publishedAt) {
      err('publishedAt', 'use uma data válida no formato AAAA-MM-DD');
    }
  }

  if (raw.publicationAuthorized !== true) {
    err('publicationAuthorized', 'precisa ser true — confirme a autorização de publicação antes de incluir o projeto');
  }

  const links: Project['links'] = { github: '' };
  if (!isObj(raw.links)) err('links', 'obrigatório: { "demo": "...", "github": "..." }');
  else {
    const url = (v: unknown, field: string, hostCheck?: (h: string) => boolean, hostMsg?: string) => {
      const s = str(v, field, 300);
      if (!s) return '';
      try {
        const u = new URL(s);
        if (u.protocol !== 'https:') err(field, 'precisa começar com https://');
        if (hostCheck && !hostCheck(u.hostname)) err(field, hostMsg ?? 'domínio inválido');
      } catch {
        err(field, 'URL inválida');
      }
      return s;
    };
    links.github = url(raw.links.github, 'links.github', (h) => h === 'github.com', 'precisa ser um endereço https://github.com/...');
    if (raw.links.demo !== undefined) links.demo = url(raw.links.demo, 'links.demo');
  }

  if (errors.length) return { errors };
  return {
    errors,
    project: {
      id, slug, title, category, tags, featured, description, objective, cover, gallery,
      technologies, students, teacher, publishedAt, publicationAuthorized: true, links,
    },
  };
}

/** Valida um conjunto de projetos, incluindo ids e slugs duplicados. */
export function validateProjects(
  entries: { source: string; raw: unknown }[],
  opts: ValidateOptions = {},
): { projects: Project[]; errors: string[] } {
  const errors: string[] = [];
  const projects: Project[] = [];
  const ids = new Map<string, string>();
  const slugs = new Map<string, string>();

  for (const { source, raw } of entries) {
    const r = validateProject(raw, source, opts);
    errors.push(...r.errors);
    if (!r.project) continue;
    const p = r.project;
    if (ids.has(p.id)) errors.push(`${source} → id: "${p.id}" já usado em ${ids.get(p.id)}`);
    if (slugs.has(p.slug)) errors.push(`${source} → slug: "${p.slug}" já usado em ${slugs.get(p.slug)}`);
    ids.set(p.id, source);
    slugs.set(p.slug, source);
    projects.push(p);
  }
  return { projects, errors };
}

/** Mais recentes primeiro; empate resolvido pelo título, para ordem estável. */
export function sortByDate(list: Project[]): Project[] {
  return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title, 'pt'));
}

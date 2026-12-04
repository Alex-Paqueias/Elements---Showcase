/**
 * Importa projetos a partir das respostas do Google Forms (planilha exportada em .csv).
 *
 * Uso:
 *   npm run importar -- caminho/respostas.csv
 *   npm run importar -- caminho/respostas.csv --atualizar   (reescreve projetos já publicados)
 *
 * Como funciona:
 * - Cada linha da planilha vira um projeto.
 * - Projetos completos e com "Autorização conferida = Sim" vão para src/data/projects/ (entram no site).
 * - Projetos com pendências vão para src/data/rascunhos/ (NÃO entram no site) com a lista do que falta.
 * - As imagens são detectadas na pasta public/images/projects/<slug>/: o arquivo "capa.*" é a capa,
 *   os demais formam a galeria. Depois de colocar as imagens, rode o comando de novo.
 *
 * Perguntas do formulário: veja FORMULARIO.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORY_IDS, validateProject, type CategoryId } from '../src/lib/project-schema';

const root = process.cwd();
const DIR_PUBLISHED = path.join(root, 'src/data/projects');
const DIR_DRAFTS = path.join(root, 'src/data/rascunhos');
const DIR_IMAGES = path.join(root, 'public/images/projects');
const IMAGE_RE = /\.(webp|jpe?g|png|avif)$/i;

// ---------------------------------------------------------------------------
// Argumentos
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const csvPath = args.find((a) => !a.startsWith('--'));
const forceUpdate = args.includes('--atualizar');

if (!csvPath) {
  console.error('Informe o arquivo .csv. Exemplo:\n  npm run importar -- respostas.csv');
  process.exit(1);
}
if (!fs.existsSync(csvPath)) {
  console.error(`Arquivo não encontrado: ${csvPath}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// CSV (suporta aspas, vírgulas e quebras de linha dentro das respostas)
// ---------------------------------------------------------------------------
function parseCsv(text: string): string[][] {
  text = text.replace(/^﻿/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  // Planilhas em português às vezes exportam com ";".
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim() !== ''));
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slugify = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
const splitList = (s: string) => s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
const isYes = (s: string) => ['sim', 's', 'x', 'yes', 'ok', 'true', 'conferida', 'conferido'].includes(normalize(s));
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Colunas da planilha → campos. Encontra a coluna pelo começo do título da pergunta. */
const COLUMNS = {
  title: ['titulo do projeto', 'nome do projeto'],
  category: ['categoria'],
  description: ['descricao do projeto'],
  objective: ['objetivo'],
  technologies: ['tecnologias'],
  tags: ['tags', 'palavras-chave'],
  students: ['alunos', 'integrantes'],
  teacher: ['professor'],
  demo: ['link da demonstracao', 'link da demo', 'link do projeto'],
  github: ['link do repositorio', 'link do github', 'github'],
  coverAlt: ['descricao da imagem de capa', 'descreva a imagem de capa'],
  authorized: ['autorizacao conferida'],
  featured: ['destaque'],
  slug: ['slug'],
} as const;
type Field = keyof typeof COLUMNS;

const CATEGORY_LABELS: Record<string, CategoryId> = {
  jogos: 'jogos', jogo: 'jogos',
  sites: 'sites', site: 'sites',
  'projetos educacionais': 'educacionais', 'projeto educacional': 'educacionais', educacionais: 'educacionais', educacional: 'educacionais',
  outros: 'outros', outro: 'outros',
};

function parseStudents(s: string) {
  return s
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(.+?)\s+[-–—:]\s+(.+)$/) ?? line.match(/^(.+?)\s*\((.+)\)\s*$/);
      return m ? { name: m[1].trim(), role: m[2].trim() } : { name: line, role: '' };
    });
}

function findImages(slug: string, title: string, coverAlt: string) {
  const dir = path.join(DIR_IMAGES, slug);
  if (!fs.existsSync(dir)) return { cover: undefined, gallery: [] as { src: string; alt: string }[] };
  const files = fs.readdirSync(dir).filter((f) => IMAGE_RE.test(f)).sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
  const coverFile = files.find((f) => /^capa\./i.test(f)) ?? files[0];
  const rest = files.filter((f) => f !== coverFile).slice(0, 8);
  return {
    cover: coverFile ? { src: `/images/projects/${slug}/${coverFile}`, alt: coverAlt || `Imagem de capa do projeto ${title}` } : undefined,
    gallery: rest.map((f, i) => ({ src: `/images/projects/${slug}/${f}`, alt: `Imagem ${i + 1} do projeto ${title}` })),
  };
}

const readJson = (p: string) => (fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')) as Record<string, unknown>) : undefined);
const writeJson = (p: string, data: unknown) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
};

// ---------------------------------------------------------------------------
// Importação
// ---------------------------------------------------------------------------
const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
if (rows.length < 2) {
  console.error('A planilha não tem respostas.');
  process.exit(1);
}
const header = rows[0].map(normalize);
const colIndex = {} as Record<Field, number>;
for (const field of Object.keys(COLUMNS) as Field[]) {
  colIndex[field] = header.findIndex((h) => COLUMNS[field].some((k) => h.startsWith(k)));
}
const required: Field[] = ['title', 'category', 'description', 'objective', 'technologies', 'students', 'teacher', 'github'];
const missingCols = required.filter((f) => colIndex[f] === -1);
if (missingCols.length) {
  console.error(`Colunas não encontradas na planilha: ${missingCols.join(', ')}.\nConfira os títulos das perguntas em FORMULARIO.md.`);
  process.exit(1);
}
if (colIndex.authorized === -1) {
  console.warn('⚠ A planilha não tem a coluna "Autorização conferida". Todos os projetos ficarão como rascunho.\n');
}

const usedSlugs = new Set<string>();
const summary = { published: [] as string[], drafts: [] as string[], kept: [] as string[] };

rows.slice(1).forEach((row, i) => {
  const lineNo = i + 2;
  const get = (f: Field) => (colIndex[f] >= 0 ? (row[colIndex[f]] ?? '').trim() : '');
  const title = get('title');
  if (!title) {
    console.warn(`Linha ${lineNo}: sem título — ignorada.`);
    return;
  }

  let slug = slugify(get('slug') || title) || `projeto-${lineNo}`;
  const base = slug;
  for (let n = 2; usedSlugs.has(slug); n++) slug = `${base}-${n}`;
  usedSlugs.add(slug);

  const publishedPath = path.join(DIR_PUBLISHED, `${slug}.json`);
  const draftPath = path.join(DIR_DRAFTS, `${slug}.json`);
  const existing = readJson(publishedPath) ?? readJson(draftPath);
  const isPublished = fs.existsSync(publishedPath);

  fs.mkdirSync(path.join(DIR_IMAGES, slug), { recursive: true });
  const coverAlt = get('coverAlt');
  const images = findImages(slug, title, coverAlt);

  // Projeto já publicado: sem --atualizar, só atualiza as imagens.
  if (isPublished && !forceUpdate && existing) {
    const updated = { ...existing, ...(images.cover ? { cover: images.cover, gallery: images.gallery } : {}) };
    writeJson(publishedPath, updated);
    summary.kept.push(`${slug} (já publicado — use --atualizar para reescrever com os dados da planilha)`);
    return;
  }

  const rawCategory = normalize(get('category'));
  const teacherName = get('teacher');
  const project: Record<string, unknown> = {
    id: slug,
    slug,
    title,
    category: CATEGORY_LABELS[rawCategory] ?? rawCategory,
    tags: splitList(get('tags')),
    featured: isYes(get('featured')),
    description: get('description'),
    objective: get('objective'),
    cover: images.cover ?? { src: '', alt: coverAlt },
    gallery: images.gallery,
    technologies: splitList(get('technologies')),
    students: parseStudents(get('students')),
    teacher: { name: teacherName, role: 'Orientação' },
    publishedAt: (existing?.publishedAt as string) ?? today(),
    publicationAuthorized: isYes(get('authorized')),
    links: { ...(get('demo') ? { demo: get('demo') } : {}), github: get('github') },
  };

  const imgExists = (p: string) => fs.existsSync(path.join(root, 'public', p));
  const { errors } = validateProject(project, slug, { fileExists: imgExists });
  const problems = errors
    .map((e) => e.replace(`${slug} → `, ''))
    .filter((e) => images.cover || !e.startsWith('cover.src'));
  if (!images.cover) problems.unshift(`cover: coloque a capa (ex.: capa.webp) em public/images/projects/${slug}/`);

  if (problems.length === 0) {
    writeJson(publishedPath, project);
    if (fs.existsSync(draftPath)) fs.rmSync(draftPath);
    summary.published.push(slug);
  } else {
    writeJson(draftPath, { $pendencias: [...new Set(problems)], ...project });
    summary.drafts.push(`${slug}\n      - ${[...new Set(problems)].join('\n      - ')}`);
  }
});

// ---------------------------------------------------------------------------
// Resumo
// ---------------------------------------------------------------------------
console.log('\n=== Importação concluída ===\n');
if (summary.published.length) console.log(`✅ Prontos e publicados no site (${summary.published.length}):\n   ${summary.published.join('\n   ')}\n`);
if (summary.kept.length) console.log(`↺ Mantidos (${summary.kept.length}):\n   ${summary.kept.join('\n   ')}\n`);
if (summary.drafts.length) {
  console.log(`📝 Rascunhos com pendências (${summary.drafts.length}) — NÃO aparecem no site:\n   ${summary.drafts.join('\n   ')}\n`);
  console.log('Corrija na planilha (ou coloque as imagens), exporte de novo e rode o comando outra vez.');
}
console.log('Depois, confira com: npm run dev');

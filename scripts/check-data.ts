/**
 * Valida os JSONs dos projetos sem precisar do Astro.
 * Uso: npm run check:data   (roda automaticamente antes do build)
 */
import fs from 'node:fs';
import path from 'node:path';
import { validateProjects } from '../src/lib/project-schema';

const root = process.cwd();
const fileExists = (p: string) => fs.existsSync(path.join(root, 'public', p));

let failed = false;
for (const dir of ['src/data/projects', 'src/data/examples']) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) continue;
  const files = fs.readdirSync(abs).filter((f) => f.endsWith('.json'));
  const entries = files.map((f) => {
    const source = `${dir}/${f}`;
    try {
      return { source, raw: JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')) as unknown };
    } catch (e) {
      return { source, raw: `JSON malformado: ${(e as Error).message}` };
    }
  });
  const { projects, errors } = validateProjects(entries, { fileExists });
  console.log(`${dir}: ${projects.length} válido(s), ${errors.length} erro(s)`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  if (errors.length) failed = true;
}

if (failed) {
  console.error('\nCorrija os erros acima antes de publicar.');
  process.exit(1);
}
console.log('Dados OK.');

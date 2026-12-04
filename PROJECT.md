# PROJECT.md — Elements Showcase

**Elements Showcase — Repertório Digital** é a galeria digital pública dos projetos desenvolvidos pelos alunos do Instituto Elements. É uma **galeria, não uma rede social**.

## Público e objetivos

- **Público:** alunos, professores e funcionários do Instituto Elements, além de visitantes externos.
- **Objetivos:**
  - divulgar e valorizar os trabalhos dos alunos;
  - facilitar a descoberta dos projetos;
  - formar um acervo institucional.

## Escopo do MVP

- **Início (`/`):** hero com título descritivo (sem slogan), Destaques (`featured: true`, até 3) e Recentes (até 6, sem repetir os destaques).
- **Catálogo (`/projetos`):**
  - busca por título, descrição, tags, tecnologias e nomes;
  - filtro por categoria;
  - ordem do mais recente para o mais antigo;
  - estados vazio e "nenhum resultado";
  - busca e filtro guardados na URL (`?categoria=jogos&q=...`).
- **Projeto (`/projetos/[slug]`):** página gerada a partir do JSON, com capa, categoria, data, descrição, objetivo, galeria, tecnologias, integrantes (nome e função), tags e botões "Acessar projeto" e "Ver código".
- **Sobre (`/sobre`)** e **404**.

### Fora do escopo (não reintroduzir sem aprovação)

- Login.
- Perfis.
- Comentários.
- Curtidas.
- Mensagens.
- Comunidade.
- Painel administrativo.
- Banco de dados.
- Submissão interna.
- Permissões para alunos.

### Possibilidades futuras

- Espanhol e inglês.
- Filtro por tecnologia.
- Paginação.
- Vídeo.
- CMS.
- Páginas por turma.
- Estatísticas sem rastreamento invasivo.

## Regras de negócio

- Cada projeto tem **uma categoria**: `jogos` | `sites` | `educacionais` | `outros`. Tags são complementares (até 8).
- `publishedAt` é a data em que o projeto **entrou no Showcase**, não a data de criação. É ela que ordena o catálogo.
- **Link de demonstração:** os projetos iniciais terão demo na Vercel. `links.demo` é tecnicamente opcional, e só pode faltar em casos excepcionais, sem demo web (decisão do usuário, 04/12/2026). Nesses casos, só "Ver código" aparece.
- **GitHub obrigatório:** `links.github` precisa ser `https://github.com/...`. Todas as URLs precisam usar `https`.
- **Autorização de publicação:** `publicationAuthorized: true` é obrigatório. O documento de autorização **não** vai para o repositório.
- Participantes têm apenas nome e função. Não existe campo de contribuição.
- Se um JSON for inválido, **o build falha** e o projeto não é publicado.

## Arquitetura

- **Stack:** Astro 5 (saída estática), sem framework de UI e sem banco. Hospedagem na Vercel e código no GitHub.
- **Dependências:**
  - `astro`;
  - `@fontsource-variable/plus-jakarta-sans` (fonte auto-hospedada);
  - `tsx` (dev), para rodar a validação sem o Astro.

```text
public/
  favicon.png
  images/logo/instituto-elements-icone.png
  images/projects/<slug>/capa.webp, imagem-01.webp ...
scripts/check-data.ts          validação independente (roda antes do build)
src/
  components/                  Brand, Header, Footer, Icon, ProjectCard, HeroCollage
  data/projects/<slug>.json    PROJETOS REAIS (um arquivo por projeto)
  data/examples/*.json         exemplos fictícios — só em dev
  i18n/pt.ts, i18n/index.ts    todos os textos da interface, rotas e datas
  layouts/BaseLayout.astro
  lib/project-schema.ts        modelo + validação (sem dependências)
  lib/projects.ts              camada de acesso aos dados (única porta de entrada)
  pages/                       index, projetos/index, projetos/[slug], sobre, 404
  styles/global.css            sistema de design
```

- **Camada de dados:** páginas e componentes usam somente as funções de `lib/projects.ts`. Para trocar a fonte de dados (por exemplo, para um CMS), basta reescrever esse arquivo.
- **Exemplos:** os projetos de exemplo aparecem em `npm run dev` ou com `SHOWCASE_EXAMPLES=true`. Em produção, ficam ocultos.

## Modelo de dados

O arquivo fica em `src/data/projects/<slug>.json`. Abaixo, o modelo:

```json
{
  "id": "museu-interativo",
  "slug": "museu-interativo",
  "title": "Título (até 80)",
  "category": "jogos",
  "tags": ["pixel art"],
  "featured": false,
  "description": "Até 600 caracteres.",
  "objective": "Até 400 caracteres.",
  "cover": { "src": "/images/projects/museu-interativo/capa.webp", "alt": "Descrição da imagem" },
  "gallery": [{ "src": "/images/projects/museu-interativo/imagem-01.webp", "alt": "..." }],
  "technologies": ["HTML", "CSS", "JavaScript"],
  "students": [{ "name": "Nome", "role": "Programação" }],
  "teacher": { "name": "Nome", "role": "Orientação" },
  "publishedAt": "2026-12-04",
  "publicationAuthorized": true,
  "links": { "demo": "https://museu-interativo.vercel.app", "github": "https://github.com/org/repo" }
}
```

Em relação à proposta original, há duas mudanças:

- `cover` e `gallery` passaram a ser objetos `{src, alt}`, para garantir texto alternativo (acessibilidade).
- O campo `publicationAuthorized` foi adicionado (privacidade e menores de idade).

O validador também verifica:

- se os arquivos de imagem existem e estão em `/images/projects/<slug>/`;
- se há id ou slug duplicado;
- se há campos desconhecidos;
- se as datas são reais.

## Como publicar um projeto

**Fluxo principal:** Google Forms → planilha → `npm run importar -- respostas.csv`. O passo a passo completo está em **FORMULARIO.md**. Pontos principais:

- **Projeto completo:** vai para `src/data/projects/` e entra no site.
- **Projeto com pendências:** vai para `src/data/rascunhos/`, que fica fora do Git e fora do site, junto com a lista do que falta.
- **Autorização:** a coluna "Autorização conferida", preenchida só pelo mantenedor na planilha, é o que libera a publicação.
- **Imagens:** são detectadas em `public/images/projects/<slug>/`. O arquivo `capa.*` vira a capa e os demais formam a galeria.
- **Reexecução:** o comando pode ser rodado de novo sem problema. Projetos já publicados só têm as imagens atualizadas, a não ser que se use `--atualizar`.

**Fluxo manual (alternativo):**
1. Coloque as imagens em `public/images/projects/<slug>/`.
2. Crie `src/data/projects/<slug>.json`.
3. Rode `npm run check:data`.

Nos dois casos, termine com commit e push. A Vercel publica automaticamente.

## Segurança e privacidade

- Todo o conteúdo é público.
- Não incluir contatos, documentos ou dados pessoais além de nome e função.
- O Astro escapa todo texto vindo dos JSONs; nenhum HTML arbitrário é renderizado.
- Links externos usam `target="_blank" rel="noopener noreferrer"`.
- Sem rastreamento, sem cookies e sem fontes de terceiros.
- Não há segredos no repositório.

## Internacionalização (planejada)

- Textos da interface centralizados em `src/i18n/pt.ts`.
- Rotas centralizadas em `routesFor()`.
- Datas formatadas por idioma.
- `astro.config.mjs` já declara o i18n, com `pt` sem prefixo.
- **Futuro:**
  - criar `es.ts` e `en.ts`;
  - rotas `/es/...` e `/en/...`;
  - os campos de texto do JSON passarão a aceitar `{ "pt": "...", "es": "...", "en": "..." }`. A mudança fica concentrada em `project-schema.ts` e `projects.ts`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Servidor local, com os exemplos |
| `npm run importar -- arquivo.csv` | Cria os projetos a partir das respostas do Google Forms |
| `npm run check:data` | Valida os JSONs |
| `npm run build` | Valida e gera `dist/` |

A Vercel detecta o Astro automaticamente: build `npm run build`, saída `dist`.

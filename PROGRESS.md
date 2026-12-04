# PROGRESS.md — Elements Showcase

## Etapas

| Etapa | Status |
|---|---|
| 1. Concepção | ✅ Aprovada (04/12/2026) |
| 2. Escopo | ✅ Aprovada (04/12/2026) |
| 3–8. Direção artística, UX, mockups, design system, planejamento técnico e documentação | ⏩ Condensadas a pedido do usuário ("pode começar o desenvolvimento"). As decisões estão registradas em DESIGN.md e PROJECT.md |
| 9. Desenvolvimento | 🟡 Tarefa 1 concluída e aguardando validação |
| 10. Uso das IAs | Contínuo |
| 11. Validação | 🟡 Parcial (ver testes) |
| 12. Publicação | ⏳ Pendente |

## Decisões recentes (04/12/2026)

- A referência visual orienta a linguagem; ela não deve ser copiada. As decisões escritas prevalecem.
- O hero usa um título descritivo (sem slogan).
- Categorias: Jogos, Sites, Projetos educacionais, Outros.
- A paleta roxa foi aprovada para o site.
- Os projetos iniciais terão demo na Vercel. Em caso excepcional sem demo web, apenas o GitHub é exigido.

## Tarefa 1 — Estrutura completa do MVP

Concluída em código; aguarda validação.

- **Criados:**
  - `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`;
  - `src/lib/project-schema.ts`, `src/lib/projects.ts`;
  - `src/i18n/pt.ts`, `src/i18n/index.ts`;
  - `src/styles/global.css`;
  - `src/layouts/BaseLayout.astro`;
  - `src/components/` (Brand, Header, Footer, Icon, ProjectCard, HeroCollage);
  - `src/pages/` (index, projetos/index, projetos/[slug], sobre, 404);
  - `scripts/check-data.ts`;
  - 4 exemplos fictícios em `src/data/examples/` com capas SVG;
  - ícone e favicon.
- **Testes executados:**
  - ✅ `check:data`: 4 exemplos válidos.
  - ✅ 10 casos negativos rejeitados corretamente: sem autorização, GitHub inválido, demo sem https, categoria inválida, data inexistente, sem alunos, capa fora da pasta, campo desconhecido, id/slug duplicado. Projeto sem demo foi aceito.
  - ✅ Prévia estática do CSS com a mesma marcação: home em 1440px e 390px e página de projeto em 1440px, sem rolagem horizontal. Corrigido o selo "Exemplo" deformado.
  - ⚠️ **Não executado:** `astro build` e `astro dev`. O ambiente de desenvolvimento não tinha acesso à rede para instalar o Astro.
  - ⚠️ **Não executado:** o catálogo (busca e filtro) e o menu mobile não foram testados no navegador real.

## Tarefa 1b — Importação pelo Google Forms

Concluída em 04/12/2026 e aguardando validação.

- **Decisão do usuário:** cadastrar os projetos a partir das respostas de um Google Forms exportadas em .csv (opção escolhida entre: assistente no terminal, importação por CSV, IA e painel administrativo).
- **Criados:** `scripts/importar.ts` e `FORMULARIO.md`.
- **Alterados:** `package.json` (script `importar`), `.gitignore` (rascunhos e .csv), `PROJECT.md`.
- **Testes executados (✅):**
  - CSV com vírgulas, aspas e quebras de linha dentro das respostas, e com acentos;
  - CSV separado por `;`;
  - projeto completo foi publicado, com capa e galeria detectadas;
  - projetos com pendências viraram rascunho com a lista exata do que falta: sem capa, sem autorização, GitHub inválido, categoria inexistente, aluno sem função, demo com http;
  - segunda execução manteve o projeto já publicado;
  - comando sem arquivo mostra a instrução de uso;
  - `check:data` aceita os projetos importados.
- **Teste pendente (⚠️):** ainda não foi testado com um CSV real exportado do Google Forms.

## Problemas conhecidos e bloqueios

- **`npm run build`:** o usuário relatou que falhou. Aguardando a mensagem de erro (pode ter sido só a digitação `npc`). **Isso bloqueia o deploy.**

- `npm run dev` funcionou no computador do usuário (04/12/2026).
- Falta o logo completo oficial (hoje o wordmark é texto).
- Faltam projetos reais autorizados. Com zero projetos, o site mostra os estados vazios.
- O texto da página Sobre foi derivado do documento do projeto e deve ser revisado pelo Instituto.
- As imagens de exemplo em `public/images/projects/exemplo-*` vão junto no deploy. Apagá-las quando entrarem os projetos reais.

## Próxima tarefa proposta

**Tarefa 2 — Validação local e primeiro deploy:**

1. Rodar `npm install`, `npm run dev` e `npm run build`, e corrigir erros.
2. Testar o catálogo e o menu mobile.
3. Criar o repositório no GitHub e conectá-lo à Vercel.
4. Configurar `site` em `astro.config.mjs` com o domínio final.

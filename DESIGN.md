# DESIGN.md — Elements Showcase

Fonte de verdade da identidade visual e da interface.

## 1. Direção artística

- **Referência de composição:** mockup enviado pelo usuário (home, página de projeto e mobile). Seguimos a *linguagem visual* dela, e não uma cópia literal (decisão do usuário, 04/12/2026), porque ela foi criada antes de decisões posteriores.
- **Mantido da referência:**
  - Fundo claro de papel.
  - Títulos muito pesados, com a palavra final em cor.
  - Botões em paralelogramo.
  - Formas inclinadas atrás de "janelas de navegador".
  - Decorações em listras (`////`), um "+" pixelado, grade nos cantos e traços de brilho.
  - Barra inclinada antes dos títulos de seção.
  - Filtros em pílula e cartões com imagem, selo de categoria, título e seta.
  - Integrantes com marcador em paralelogramo.
- **Alterado em relação à referência:**
  - O azul e o verde-limão foram trocados pela paleta roxa.
  - O slogan saiu e foi substituído por um título descritivo ("Elements Showcase").
  - As categorias seguem as aprovadas.
  - A seção "Integrantes e contribuições" virou "Integrantes", mostrando só a função.
  - O símbolo do cabeçalho foi trocado pelo ícone oficial.

## 2. Marca

- Ícone oficial: `public/images/logo/instituto-elements-icone.png` (PNG 512×512). É usado **sem alterações** e também serve de favicon.
- Wordmark: "Instituto Elements" é escrito em texto na fonte do site, seguido de um divisor e de "Repertório Digital" em roxo. **Pendente:** substituir pelo logo completo oficial, se existir.

## 3. Paleta

| Token | Cor | Uso |
|---|---|---|
| `--c-purple` | `#5D18EA` | Cor principal: botões, links, destaques e formas |
| `--c-lilac` | `#9D70FE` | Selos, decoração e barras de título. **Não usar em texto pequeno sobre branco** (contraste ~3,4:1) |
| `--c-white` | `#FFFFFF` | Superfícies e cartões |
| `--c-deep` | `#24134A` | Textos, rodapé e contornos |
| `--c-bg` | `#F7F4FE` | Fundo off-white (derivado) |
| `--c-muted` | `#554A72` | Texto secundário (derivado) |
| `--c-line` / `--c-lilac-soft` | `#E2D9F7` / `#EDE5FF` | Linhas e fundos suaves (derivados) |

A paleta foi aprovada pelo usuário para o site. Os valores são aproximados, não vêm de um manual oficial.

## 4. Tipografia

- **Plus Jakarta Sans** (variável), auto-hospedada via `@fontsource-variable/plus-jakarta-sans`, sem requisições ao Google.
- Pesos:
  - 800 para títulos, com tracking negativo;
  - 700 para botões e nomes;
  - 600 para navegação;
  - 400 para o texto corrido.
- A escala está em `global.css` (`--fs-*`). O título do hero é fluido, de 44 a 84px.

## 5. Componentes

- **Botão:** paralelogramo (`skewX(-14deg)`), altura mínima de 52px e variante `--outline`.
- **Cartão:** imagem 16:10 com cantos de 10px e sombra suave; selo de categoria no canto inferior esquerdo. O cartão inteiro é clicável e mostra contorno de foco.
- **Pílula de filtro:** contorno escuro; o estado ativo fica com fundo roxo (`aria-pressed`).
- **Chips:** tecnologias em branco com borda; tags em lilás suave com `#`.
- **Janelas da colagem:** borda e barra escuras de 3px com três pontos, levemente rotacionadas.
- **Ícones:** SVG de traço próprio (`Icon.astro`), sem biblioteca externa.

## 6. Responsividade

- Até 900px, o hero passa a ter uma coluna e a página de projeto empilha a lateral.
- Até 820px, a navegação vira menu ("hambúrguer").
- Até 360px, o "Repertório Digital" some do cabeçalho.
- Nenhuma página tem rolagem horizontal; isso foi verificado em 390px e 1440px.

## 7. Acessibilidade

- Link "Pular para o conteúdo".
- Foco visível em todos os elementos interativos.
- `prefers-reduced-motion` desliga as animações.
- `alt` é obrigatório na capa e na galeria (validado).
- Links externos informam ao leitor de tela que abrem em nova aba.

## 8. Recursos gráficos

| Arquivo | Finalidade | Status |
|---|---|---|
| `public/images/logo/instituto-elements-icone.png` | Ícone oficial | Em uso |
| `public/images/projects/exemplo-*/*.svg` | Capas abstratas **fictícias**, só para desenvolvimento | Apagar quando houver projetos reais |
| Capas reais | 1600×1000 (16:10), WebP, no máximo ~300 KB | Aguardando materiais autorizados |

## 9. Mockups

Os mockups formais (Etapa 5) foram substituídos, a pedido do usuário, pela implementação direta. As capturas de validação ficam registradas em PROGRESS.md.

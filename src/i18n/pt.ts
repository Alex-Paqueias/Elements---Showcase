/**
 * Todos os textos da interface em português. Nenhum texto fixo deve ficar
 * espalhado pelos componentes: para traduzir, crie es.ts e en.ts com as
 * mesmas chaves.
 */
export const pt = {
  meta: {
    siteName: 'Elements Showcase — Repertório Digital',
    defaultDescription:
      'Repertório Digital do Instituto Elements: galeria pública de projetos tecnológicos desenvolvidos pelos alunos.',
  },
  brand: {
    institute: 'Instituto Elements',
    product: 'Repertório Digital',
    showcase: 'Elements Showcase',
    iconAlt: 'Ícone do Instituto Elements',
  },
  nav: {
    label: 'Navegação principal',
    home: 'Início',
    projects: 'Projetos',
    about: 'Sobre',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    skip: 'Pular para o conteúdo',
  },
  home: {
    eyebrow: 'Repertório Digital',
    titleStart: 'Elements',
    titleHighlight: 'Showcase',
    lead: 'O Repertório Digital do Instituto Elements reúne os projetos tecnológicos desenvolvidos pelos alunos: jogos, sites e trabalhos educacionais.',
    cta: 'Explorar projetos',
    featured: 'Trabalhos em destaque',
    recent: 'Publicados recentemente',
    seeAll: 'Ver todos os projetos',
    emptyTitle: 'Os primeiros projetos estão chegando',
    emptyText: 'Em breve, os trabalhos dos alunos do Instituto Elements estarão reunidos aqui.',
  },
  catalog: {
    title: 'Projetos',
    lead: 'Todos os projetos publicados, dos mais recentes para os mais antigos.',
    searchLabel: 'Pesquisar projetos',
    searchPlaceholder: 'Pesquise por nome, tecnologia, tag ou integrante',
    filterLabel: 'Filtrar por categoria',
    all: 'Todos',
    resultsOne: '1 projeto',
    resultsMany: '{n} projetos',
    noResultsTitle: 'Nenhum projeto encontrado',
    noResultsText: 'Tente outra palavra ou escolha outra categoria.',
    clear: 'Limpar pesquisa',
    emptyTitle: 'Ainda não há projetos publicados',
    emptyText: 'Os trabalhos aparecerão aqui assim que forem publicados.',
  },
  project: {
    back: 'Projetos',
    publishedOn: 'Publicado em',
    objective: 'Objetivo',
    gallery: 'Galeria',
    technologies: 'Tecnologias',
    tags: 'Tags',
    members: 'Integrantes',
    student: 'Aluno(a)',
    teacher: 'Professor(a)',
    openDemo: 'Acessar projeto',
    openCode: 'Ver código',
    newTab: '(abre em nova aba)',
    example: 'Exemplo fictício',
    viewProject: 'Ver projeto',
  },
  about: {
    title: 'Sobre',
    lead: 'O Elements Showcase — Repertório Digital é a galeria pública dos projetos desenvolvidos pelos alunos do Instituto Elements.',
    blocks: [
      {
        heading: 'Por que existe',
        text: 'Para dar visibilidade às produções dos estudantes, valorizar sua criatividade e seu conhecimento e formar um registro digital das produções do Instituto Elements.',
      },
      {
        heading: 'O que você encontra aqui',
        text: 'Cada projeto tem uma página com descrição, objetivo, tecnologias, integrantes e imagens, além de links para a demonstração publicada e para o código-fonte no GitHub.',
      },
      {
        heading: 'Para quem é',
        text: 'Para alunos, professores e funcionários do Instituto Elements e para qualquer pessoa interessada em conhecer os trabalhos.',
      },
    ],
    cta: 'Explorar projetos',
  },
  notFound: {
    title: 'Página não encontrada',
    text: 'O endereço pode ter mudado ou o projeto não está mais disponível.',
    cta: 'Ver projetos',
  },
  footer: {
    rights: 'Instituto Elements. Projetos publicados com autorização dos participantes.',
  },
  categories: {
    jogos: 'Jogos',
    sites: 'Sites',
    educacionais: 'Projetos educacionais',
    outros: 'Outros',
  },
  categoriesSingular: {
    jogos: 'Jogo',
    sites: 'Site',
    educacionais: 'Educacional',
    outros: 'Outro',
  },
} as const;

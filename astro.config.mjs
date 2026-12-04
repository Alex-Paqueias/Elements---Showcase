// @ts-check
import { defineConfig } from 'astro/config';

// Site estático. O i18n já está declarado para facilitar a entrada de
// espanhol (es) e inglês (en) no futuro; hoje só existe o português, sem
// prefixo na URL (/projetos). Futuro: /es/proyectos, /en/projects.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt'],
    routing: { prefixDefaultLocale: false },
  },
});

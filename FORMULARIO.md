# FORMULARIO.md — Como receber e publicar projetos dos alunos

O fluxo é: **Google Forms → planilha → `npm run importar` → site**.

## 1. Criar o Google Forms (uma vez só)

Crie um formulário com as perguntas abaixo. **Copie os títulos exatamente**: o importador usa o começo de cada título para encontrar a coluna. Pode acrescentar texto de ajuda na descrição da pergunta.

| # | Título da pergunta | Tipo | Obrigatória |
|---|---|---|---|
| 1 | Título do projeto | Resposta curta | Sim |
| 2 | Categoria | Múltipla escolha: **Jogos**, **Sites**, **Projetos educacionais**, **Outros** | Sim |
| 3 | Descrição do projeto | Parágrafo (até 600 caracteres) | Sim |
| 4 | Objetivo do projeto | Parágrafo (até 400 caracteres) | Sim |
| 5 | Tecnologias utilizadas (separe por vírgula) | Resposta curta | Sim |
| 6 | Tags (opcional, separe por vírgula) | Resposta curta | Não |
| 7 | Alunos e funções (um por linha: Nome - Função) | Parágrafo | Sim |
| 8 | Professor(a) responsável | Resposta curta | Sim |
| 9 | Link da demonstração (Vercel) | Resposta curta. Validação: o texto contém `https://` | Sim* |
| 10 | Link do repositório (GitHub) | Resposta curta. Validação: o texto contém `https://github.com/` | Sim |
| 11 | Descrição da imagem de capa | Resposta curta. Ajuda: "Descreva em uma frase o que aparece na imagem" | Sim |
| 12 | Imagem de capa | Upload de arquivo (1 imagem) | Sim |
| 13 | Imagens da galeria | Upload de arquivo (até 8 imagens) | Não |

\* A pergunta 9 só deve ficar opcional se surgir um projeto sem demonstração web.

**Exemplo de resposta para a pergunta 7:**

```
Ana Souza - Game design
Bruno Lima - Programação
```

O upload de arquivos exige que quem responde esteja logado numa conta Google. Os arquivos vão para uma pasta no seu Google Drive.

## 2. Colunas que só você preenche

Clique em **"Vincular ao Planilhas"** no formulário. Na planilha que for criada, acrescente duas colunas no final:

| Coluna | O que escrever |
|---|---|
| **Autorização conferida** | `Sim` depois de conferir a autorização assinada (pelos responsáveis, no caso de menores). Sem `Sim`, o projeto **não vai para o site**. |
| **Destaque** | `Sim` para aparecer em "Trabalhos em destaque" na página inicial. |

Opcional: uma coluna **Slug**, se quiser escolher o endereço do projeto. Sem ela, o slug é gerado a partir do título (por exemplo, "Museu Interativo" vira `museu-interativo`).

## 3. Publicar

1. Na planilha: **Arquivo → Fazer download → Valores separados por vírgula (.csv)**.
   - Salve **fora da pasta do site**, por exemplo em Downloads. O arquivo contém dados dos alunos.
2. No terminal do VS Code:
   ```
   npm run importar -- C:\Users\SEU-USUARIO\Downloads\respostas.csv
   ```
   Dica: digite `npm run importar -- ` e arraste o arquivo .csv para o terminal. O caminho é preenchido sozinho.
3. O comando mostra o resultado de cada projeto:
   - ✅ **Pronto:** já entra no site.
   - 📝 **Rascunho:** tem pendências e **não** entra no site. Ele mostra a lista exata do que falta.
4. **Imagens:** para cada projeto, o comando cria a pasta `public/images/projects/<slug>/`.
   - Baixe as imagens do Drive para essa pasta.
   - Renomeie a capa para `capa` (por exemplo `capa.jpg` ou `capa.webp`).
   - As outras imagens viram a galeria, em ordem alfabética.
   - Depois, rode o comando de novo.
5. Confira no navegador com `npm run dev`.
6. Publique com commit e push para o GitHub.

## Corrigir um projeto

- **Projeto ainda em rascunho:** corrija na planilha, exporte de novo e rode o comando. O rascunho é refeito.
- **Projeto já publicado:** rodar o comando de novo só atualiza as imagens, para não apagar ajustes feitos à mão. Para reescrever com os dados da planilha, use:
  ```
  npm run importar -- respostas.csv --atualizar
  ```
- **Pequenos ajustes:** também dá para editar direto o arquivo `src/data/projects/<slug>.json`.

## Privacidade

- `src/data/rascunhos/` e arquivos `.csv` ficam **fora do Git** (estão no `.gitignore`), porque podem ter dados ainda não autorizados.
- Só vão para o GitHub, e portanto ficam públicos, os projetos em `src/data/projects/`.

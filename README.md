# Sistema Bancário

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-validação-3E67B1?logo=zod&logoColor=white)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)

**Acesse o sistema:** [sistema-bancario-teste.vercel.app](https://sistema-bancario-teste.vercel.app)

Sistema web para consulta e gerenciamento de informações de um banco fictício. A aplicação permite visualizar e organizar dados de **clientes**, suas **contas bancárias** e as **agências**, simulando funcionalidades básicas de um ambiente bancário.

Os dados são lidos **em tempo real** de uma planilha do Google Sheets, então qualquer alteração na planilha aparece no sistema sem precisar de um novo build.

---

## Funcionalidades

- **Listagem de clientes:** exibe os principais dados de cada cliente (nome, CPF/CNPJ, agência, renda e patrimônio), com paginação de até 10 clientes por página.
- **Resumo da carteira:** cartões no topo da listagem com o total de clientes (PF e PJ), o saldo somado das contas, o patrimônio declarado e o número de agências.
- **Busca e filtros:** pesquisa por nome, nome social ou CPF/CNPJ (sem diferenciar maiúsculas, acentos ou máscara), além de filtros por agência, estado civil e tipo de pessoa (PF/PJ) e ordenação por nome, renda ou patrimônio.
- **Filtros na URL:** a busca fica salva no endereço da página, então o botão "voltar" do navegador funciona e o link pode ser compartilhado.
- **Detalhes do cliente:** mostra todas as informações pessoais do cliente, todas as contas bancárias dele (tipo, saldo, limite e crédito disponível) e a agência a que pertence (código, nome e endereço).
- **Cadastro de clientes:** formulário com validação completa, incluindo os dígitos verificadores de CPF e CNPJ. Conforme o enunciado, o registro fica salvo apenas em memória, com id gerado no front-end, até a página ser recarregada.
- **Edição de clientes:** permite alterar os dados de qualquer cliente, também em memória. O CPF/CNPJ não pode ser alterado, porque as contas são vinculadas a ele.
- **Atualização dos dados:** o botão "Atualizar dados" busca a planilha de novo sem recarregar a página.
- **Tratamento de dados inconsistentes:** os dados da planilha são validados e normalizados, e um painel mostra os problemas encontrados e como cada um foi tratado. Quando o problema é de um cliente ou de uma conta, o item vira um link para o cliente.
- **Interface responsiva e acessível:** funciona em celular, tablet e desktop. No celular, a tabela vira uma lista de cartões.

> O botão **"Sair"** no topo da página é apenas um elemento visual, um extra de design. O sistema não tem login, então o botão não executa nenhuma ação, e um aviso explica isso ao passar o mouse ou focar o botão pelo teclado.

---

## Tecnologias

- **[React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)** (modo estrito): interface e tipagem estática
- **[Vite](https://vite.dev/)**: ambiente de desenvolvimento e build
- **[React Router](https://reactrouter.com/)**: navegação entre as páginas e filtros guardados na URL
- **[React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)**: formulário e validação dos dados
- **[PapaParse](https://www.papaparse.com/)**: leitura dos arquivos CSV da planilha
- **Fetch API + Google Sheets**: a planilha funciona como fonte de dados
- **CSS puro** com design tokens (cores, espaçamentos, tipografia e sombras centralizados em `tokens.css`)
- **[Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)** (Google Fonts): tipografia
- **[ESLint](https://eslint.org/)**: padronização e qualidade do código
- **[Vercel](https://vercel.com/)**: hospedagem e deploy

---

## Design e acessibilidade

A interface usa uma paleta de azul-marinho, azul royal e verde. No topo de cada página, um bloco escuro (o *hero*) reúne o título, as ações principais e os indicadores, que aparecem em cartões com efeito de vidro. O restante do conteúdo fica sobre um fundo claro, em cartões arredondados.

A acessibilidade foi tratada como requisito:

- Contraste mínimo **AA (4,5:1)** em todos os textos e de **3:1** nos contornos dos campos.
- Navegação completa por teclado, com link "Pular para o conteúdo" e contorno de foco visível em todos os elementos.
- Ao trocar de página, o foco vai para o conteúdo principal, como acontece num site tradicional.
- Rótulos e textos de apoio para leitores de tela: a tabela tem cabeçalhos e legenda, os ícones são ignorados pelo leitor, e o total de resultados é anunciado ao filtrar.
- Respeito à preferência do sistema por menos animação.

---

## Uso de IA no desenvolvimento

O desenvolvimento contou com o apoio do **Claude Code** como ferramenta de auxílio. A IA foi usada para:

- **Redesign visual:** a partir de imagens de referência de sites, a IA propôs a nova identidade visual (paleta, tipografia, bloco escuro no topo e cartões de vidro).
- **Ícones SVG:** criação dos ícones da interface como SVG embutido no código (traço no estilo *outline*), sem depender de bibliotecas externas, e do favicon do sistema.
- **Comentários explicativos:** escrita de comentários que explicam o porquê de cada decisão no código, como regras de acessibilidade, tratamento dos dados da planilha e escolhas de layout.
- **Organização e limpeza do código:** sugestões para deixar o código mais limpo e organizado, como centralizar cores e medidas em design tokens, remover estilos e variáveis que não eram mais usados e manter os componentes pequenos e com responsabilidade única.
- **Revisão de acessibilidade:** cálculo do contraste das cores e verificação das regras WCAG. A revisão encontrou e corrigiu o contorno fraco dos campos de formulário e o aviso do botão "Sair".

Todas as sugestões foram revisadas antes de entrar no projeto.

---

## Estrutura do projeto

```
src/
├── components/   # componentes de interface (layout, UI e clientes)
├── config/       # endereços da planilha e configurações gerais
├── context/      # estado global dos dados (clientes, contas e agências)
├── hooks/        # hooks reutilizáveis (filtros na URL, título da página)
├── pages/        # páginas da aplicação
├── schemas/      # validação do formulário com Zod
├── services/     # busca, leitura e normalização dos dados da planilha
├── styles/       # design tokens e estilos
├── types/        # interfaces Cliente, Conta e Agencia
└── utils/        # CPF/CNPJ, formatação, conversões e filtros
```

---

## Fonte dos dados

Os dados vêm de uma planilha do Google, lida com a **Fetch API**. Cada aba (`clientes`, `contas` e `agencias`) é baixada em formato CSV e convertida nas interfaces do sistema. As abas são lidas em paralelo, com limite de 15 segundos por requisição.

Como a planilha pode ser editada a qualquer momento, nenhum dado é considerado confiável. Campos ilegíveis, CPFs sem os zeros à esquerda, ids repetidos e contas sem cliente são tratados com regras claras, e cada correção aparece na interface.

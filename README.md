# Folheio

> **Projeto de estudo de Angular.**

Catálogo de livros com login, cadastro de categorias e consulta de livros, criado para
praticar os recursos do Angular 22:

- signals e Signal Forms
- carregamento de dados com `httpResource`
- rotas protegidas e carregadas sob demanda
- interceptors HTTP para autenticação e simulação da API
- testes com Vitest

Minhas anotações sobre cada um estão em [docs/angular.md](docs/angular.md).

Funciona com a [ApiRest-BookCatalog](https://github.com/Cllauberr/ApiRest-BookCatalog) ou
sem backend, com uma API simulada no navegador.

## Como executar

É preciso ter o Node.js 24 (24.15 ou superior).

### Com a API

Com a API rodando em `http://localhost:5000`:

```bash
npm install
npm start
```

A aplicação abre em `http://localhost:4200`. As chamadas a `/api` são encaminhadas
para o backend; para usar outro endereço, altere `proxy.conf.json`.

### Sem a API

```bash
npm install
npm run start:mock
```

Entre com o login `demo` e a senha `demo`. Uma API simulada responde no próprio
navegador, com livros e categorias de exemplo. As alterações ficam no `localStorage`;
para voltar aos dados iniciais, apague a chave `folheio.mock-data`.

O login simulado serve só para demonstração. A API simulada não entra no
`npm run build`; para gerar uma versão com ela, use `npm run build:mock`.

### Outros comandos

`npm test`, `npm run lint`, `npm run format` e `npm run build`.

## Estrutura

```
src/app/
├── core/        API, autenticação, layout e rotas
├── mock-api/    API simulada, usada só no modo sem API
├── shared/      componentes e busca reutilizáveis
└── features/    auth, books e categories
```

Cada feature tem suas próprias rotas e não importa código de outra feature.

## Publicação

O servidor precisa devolver `index.html` para rotas desconhecidas e encaminhar
`/api` para o backend.

# Catálogo de Livros

Interface em Angular 22 para a [ApiRest-BookCatalog](https://github.com/Cllauberr/ApiRest-BookCatalog):
cadastro de categorias e consulta de livros.

## Como executar

É preciso ter o Node.js 24 (24.15 ou superior) e a API rodando em `http://localhost:5000`.

```bash
npm install
npm start
```

A aplicação abre em `http://localhost:4200`. As chamadas a `/api` são encaminhadas
para o backend; para usar outro endereço, altere `proxy.conf.json`.

Outros comandos: `npm test`, `npm run lint`, `npm run format` e `npm run build`.

## Estrutura

```
src/app/
├── core/        API, autenticação, layout e rotas
├── shared/      componentes e busca reutilizáveis
└── features/    auth, books e categories
```

Cada feature tem suas próprias rotas e não importa código de outra feature.

## Publicação

O servidor precisa devolver `index.html` para rotas desconhecidas e encaminhar
`/api` para o backend.

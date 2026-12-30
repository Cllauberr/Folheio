# Anotações de Angular

Fui juntando aqui o que uso no projeto, pra não esquecer e ter onde consultar depois.

## Signals

É uma variável que avisa quando muda. Pra ler tem que chamar como função, `q()` e não `q`.

O que mais uso é o `computed`, que calcula um valor a partir de outros signals. A busca de
livros é assim: junta a lista com o que foi digitado e, quando um dos dois muda, o resultado se
atualiza sem eu fazer nada. Está no [book-list.ts](../src/app/features/books/book-list/book-list.ts).

Tem também o `linkedSignal`, que é tipo um `computed` que dá pra editar. Serviu bem no
[formulário de categoria](../src/app/features/categories/category-form/category-form.ts), porque
o nome vem da API mas a pessoa pode mudar.

## httpResource

Faz o GET e já me dá o valor, o erro e se ainda está carregando, então não preciso controlar
isso na mão.

```ts
return httpResource<Book>(() => `${this.url}/${id()}`);
```

Como o `id` é um signal, se ele muda a busca roda de novo. Só serve pra leitura! Pra salvar ou
excluir continua sendo o `HttpClient`, dá pra ver os dois no
[category-api.ts](../src/app/features/categories/category-api.ts).

## Formulários

Usei o Signal Forms. O formulário fica em cima de um signal e a validação vai no TypeScript, no
HTML só entra o `[formField]`. O [login](../src/app/features/auth/login/login.ts) é o exemplo mais
simples pra olhar primeiro.

## Rotas

As telas são carregadas só quando alguém entra nelas, por causa do `loadComponent` nas
[rotas](../src/app/app.routes.ts).

Quem não fez login é barrado pelo [authGuard](../src/app/core/auth/auth-guards.ts), que manda pra
tela de entrada e lembra qual página a pessoa queria abrir. Mas ele só cuida da navegação, quem
tem que proteger os dados é a API.

Uma coisa pra não esquecer: o `?q=` da URL cai direto no `input()` do componente, mas só se o
nome for igual. Se errar o nome não dá erro nenhum, o valor simplesmente não chega.

## Interceptors

Toda chamada HTTP passa por eles. O [de autenticação](../src/app/core/auth/auth-interceptor.ts)
coloca o token e desloga se a API devolver 401.

O outro é a [API simulada](../src/app/mock-api/mock-api-interceptor.ts), que responde ali mesmo
com dados locais e nem chega na rede. Ele precisa ficar depois do de autenticação, senão a
requisição chega sem o token.

Pra ligar e desligar essa simulação usei o `fileReplacements` do `angular.json`, que troca um
arquivo por outro no build. Assim o código de mentira não vai junto na versão normal.

## inject()

Em vez de dar `new` num serviço, eu peço com `inject()` e o Angular me entrega pronto. Funciona
pra valor simples também, é o caso do [endereço da API](../src/app/core/api/api-base-url.ts), que
usa um `InjectionToken`.

## Testes

Nos testes não tem servidor. O `HttpTestingController` segura a chamada e eu digo o que ele
responde, inclusive erro. O [books.spec.ts](../src/app/features/books/books.spec.ts) mostra bem
isso, abrindo a tela pela rota como se fosse no navegador.

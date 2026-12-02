# Controle Financeiro — Categorias (PTAC4)

**Tema:** controle financeiro pessoal. O app consome a API Express do PTAS3 para cadastrar, listar, editar e excluir **categorias** de receitas e despesas (com limite de gasto em % da receita do mês).

**Opção de API usada:** **A** — API Express própria do PTAS3 (pasta `PTAS/` deste repositório).

## Rotas e campos usados

Base URL: `http://localhost:3000` (configurável em `.env` com `VITE_API_URL` e `VITE_API_PREFIX`).

Todas as rotas de categorias exigem o header `x-user-id` (o app envia o usuário escolhido no topo da tela).

| Ação | Método e rota | Corpo |
| --- | --- | --- |
| Listar | `GET /categorias` | — |
| Cadastrar | `POST /categorias` | `{ nome, tipo, limitePercentual? }` |
| Editar | `PUT /categorias/:id` | `{ nome, limitePercentual }` (`null` remove o limite) |
| Excluir | `DELETE /categorias/:id` | — |
| Listar usuários | `GET /usuarios` | — |
| Criar usuário | `POST /usuarios` | `{ nome, email }` |

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` / `_id` | número ou string | o app usa `_id ?? id` |
| `nome` | string | obrigatório |
| `tipo` | `"receita"` ou `"despesa"` | obrigatório; não muda na edição |
| `limitePercentual` | número 1–100 ou `null` | só para despesas |

O `api.js` aceita listas como array direto **ou** no envelope `{ data, meta }`, e erros como `{ message }` ou `{ erro }`.

## Como rodar

### 1. API (pasta `PTAS/`)

Precisa de Node 18+ e Docker. Siga o README da raiz do repositório e confirme que o servidor está em `http://localhost:3000`.

A API precisa liberar CORS para o front:

```bash
cd PTAS
npm install cors
```

```js
// PTAS/src/app.js
import cors from 'cors';
app.use(cors({ origin: 'http://localhost:5173' }));   // antes das rotas
```

### 2. Cliente (pasta `PTAC/`)

```bash
cd PTAC
npm install
npm run dev
```

Abra http://localhost:5173, crie (ou escolha) um usuário e gerencie as categorias.

Se a API usar o prefixo `/api/v1`, crie `PTAC/.env` com `VITE_API_PREFIX=/api/v1`.

## Como rodar os testes

```bash
npm test
```

- `src/utils/categorias.test.js`: funções puras (busca, validação com `toThrow`, payload, formatação).
- `src/api.test.js`: helper de API com `fetch` simulado.
- `src/components/componentes.test.jsx`: componentes com React Testing Library (sem chamar a API).

`npm run build` gera a versão de produção em `dist/`.

## Estrutura

```
src/
  api.js                  único lugar com fetch (apiGet/apiPost/apiPut/apiDelete, baseUrl, erros)
  utils/categorias.js     funções puras (filtrar, validar, montar payload)
  components/             CategoriaCard, CategoriaForm, ListaCategorias, Busca, UsuarioBar
  App.jsx                 estado, efeitos e CRUD
```

## NoSQL vs SQL

Documento real devolvido pela minha API (`GET /categorias`):

```json
{
  "id": 1,
  "usuarioId": 1,
  "nome": "Lazer",
  "tipo": "despesa",
  "limitePercentual": 10
}
```

> **SUBSTITUA** o JSON acima por um documento copiado da resposta real da sua API (aba Network → Response), com o `_id` ou `id` que ela devolve.

No MongoDB, um **documento** é um registro em formato JSON (como o acima, com campos que podem variar de um para outro) e uma **coleção** é o conjunto de documentos do mesmo tipo, como a coleção `categorias`, equivalente a uma tabela no SQL, mas sem esquema rígido. O `_id` do MongoDB é gerado automaticamente como um `ObjectId` de 24 caracteres hexadecimais, enquanto no SQL (e no JSONPlaceholder) o `id` costuma ser um inteiro sequencial (`1`, `2`, `3`…) criado pelo banco. Por isso o app usa `key={_id ?? id}` e trata o id como valor opaco, sem fazer contas com ele.

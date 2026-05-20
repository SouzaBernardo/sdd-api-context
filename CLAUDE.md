# Ciência e Tec — Cart API

## Arquitetura

### Estrutura de Pastas

```text
/api
 └── src
      ├── api
      │    ├── controllers
      │    └── pipes
      ├── domain
      │    ├── entities
      │    ├── enums
      │    └── value-objects
      ├── services
      ├── repositories
      ├── dtos
      ├── models
      ├── database
      ├── core
      ├── exceptions
      ├── filters
      ├── middleware
      ├── integrations
      └── utils
```

### Responsabilidades por Camada

| Camada | Responsabilidade |
|--------|-----------------|
| `controllers` | Endpoints HTTP — thin, sem lógica de negócio |
| `services` | Regras de negócio |
| `repositories` | Acesso ao banco de dados |
| `dtos` | Request/response models com class-validator |
| `domain` | Entidades e conceitos de domínio |
| `exceptions` | Exceptions customizadas de domínio |
| `filters` | Exception filters globais do NestJS |
| `database` | Configuração e providers de persistência |
| `core` | Configurações globais e settings |

### Convenções

- Tipagem explícita em todos os lugares.
- Dependency injection do NestJS.
- Controllers devem ser finos — toda lógica fica em services.
- DTOs com class-validator para entrada e saída.
- Não expor entidades diretamente na API.
- Exception filters globais para tratamento de erros.
- ValidationPipe global com class-validator.
- UUID como identificador de todas as entidades.

### Persistência

Persistência em memória — foco em arquitetura, não em infraestrutura real.

```typescript
// Opção preferida: repositório com classe encapsulando o Map
const cartsDb = new Map<string, Cart>();
```

### Padrão de Exceptions

```typescript
class CartNotFoundException extends DomainException {}
class InsufficientStockException extends DomainException {}
```

```typescript
@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  // mapeia exception → status code + error code + payload padronizado
}
```

### Requisitos Extras

- Paginação onde necessário.
- Variáveis de ambiente para configuração.
- Documentação Swagger/OpenAPI.
- Healthcheck (`GET /health`).
- Tratamento global de erros.
- Logging estruturado.
- Cache de leitura onde apropriado.

---

## Domínio

### Cart

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID | Identificador único |
| userId | UUID | Referência ao usuário proprietário |
| status | CartStatus | Status atual do carrinho |
| items | CartItem[] | Itens no carrinho |
| totalAmount | number | Valor total calculado |
| createdAt | datetime | Data de criação |
| updatedAt | datetime | Data da última atualização |

### CartItem

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID | Identificador único |
| cartId | UUID | Referência ao carrinho |
| productId | string | Referência ao produto |
| productName | string | Nome do produto no momento da adição |
| quantity | integer | Quantidade (mínimo 1) |
| unitPrice | number | Preço unitário no momento da adição |
| totalPrice | number | `quantity × unitPrice` |

**Invariante:** `totalPrice === quantity × unitPrice`

### User

| Campo | Tipo |
|-------|------|
| id | UUID |
| name | string |
| email | string |

### Product

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | string | Identificador único |
| name | string | Nome do produto |
| description | string | Descrição |
| price | number | Preço atual |
| available | boolean | Se está disponível para compra |
| stockQuantity | integer | Quantidade em estoque |

### CartStatus

| Valor | Descrição |
|-------|-----------|
| `OPEN` | Carrinho aberto e editável |
| `CHECKED_OUT` | Carrinho finalizado |
| `ABANDONED` | Carrinho abandonado |
| `EXPIRED` | Carrinho expirado |

---

## Regras de Negócio

1. Um usuário pode possuir apenas um carrinho com status `OPEN`.
2. Não permitir adicionar itens em carrinhos com status `CHECKED_OUT`, `ABANDONED` ou `EXPIRED`.
3. Carrinhos finalizados não podem ser alterados.
4. Não permitir adicionar itens duplicados — se o produto já existir no carrinho, somar a quantidade.
5. Quantidade mínima de item é `1` (valores devem ser positivos).
6. O estoque disponível do produto deve ser respeitado.
7. Produtos indisponíveis ou removidos do catálogo não podem ser adicionados ao carrinho.
8. Não permitir checkout de carrinho vazio.
9. O total do carrinho deve ser recalculado a cada alteração.
10. IDs inválidos devem retornar erro de validação.
11. Operações idempotentes devem ser consideradas para evitar duplicidade de processamento.

---

## Contratos de API

### Estrutura Padrão de Erro

Toda resposta de erro (4xx/5xx) deve seguir:

```json
{
  "code": "CART_NOT_FOUND",
  "message": "Cart not found.",
  "details": { "cartId": "invalid-id" },
  "timestamp": "2026-05-10T15:00:00Z",
  "traceId": "a1b2c3d4"
}
```

Campos obrigatórios: `code`, `message`, `timestamp`, `traceId`.

---

### POST `/carts` — Criar carrinho

**Request**
```json
{ "userId": "<uuid>" }
```

**201 Created**
```json
{
  "id": "<uuid>",
  "userId": "<uuid>",
  "status": "OPEN",
  "items": [],
  "totalAmount": 0
}
```

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_REQUEST` | Payload inválido, campo ausente ou UUID inválido |
| 404 | `USER_NOT_FOUND` | Usuário inexistente |
| 409 | `OPEN_CART_ALREADY_EXISTS` | Usuário já tem carrinho `OPEN` |

---

### GET `/carts/{cartId}` — Buscar carrinho

**200 OK**
```json
{
  "id": "<uuid>",
  "userId": "<uuid>",
  "status": "OPEN",
  "items": [
    {
      "productId": "prod-1",
      "productName": "Teclado Mecânico",
      "quantity": 2,
      "unitPrice": 300.00,
      "totalPrice": 600.00
    }
  ],
  "totalAmount": 600.00
}
```

**Invariantes de resposta:**
- `totalPrice === quantity × unitPrice` para cada item
- `totalAmount === sum(items[].totalPrice)`

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_CART_ID` | `cartId` não é UUID válido |
| 403 | `ACCESS_DENIED` | Usuário acessando carrinho de outro usuário |
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 410 | `CART_EXPIRED` | Carrinho com status `EXPIRED` |

---

### POST `/carts/{cartId}/items` — Adicionar item

**Request**
```json
{ "productId": "prod-1", "quantity": 2 }
```

**201 Created**
```json
{ "message": "Item added successfully." }
```

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_QUANTITY` | Quantidade zero ou estruturalmente inválida |
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 404 | `PRODUCT_NOT_FOUND` | Produto inexistente |
| 409 | `CART_NOT_EDITABLE` | Carrinho `CHECKED_OUT`, `EXPIRED` ou `ABANDONED` |
| 409 | `INSUFFICIENT_STOCK` | Estoque insuficiente |
| 409 | `PRODUCT_UNAVAILABLE` | Produto indisponível |
| 409 | `CART_ITEM_LIMIT_EXCEEDED` | Limite máximo de itens distintos atingido |
| 422 | `INVALID_QUANTITY` | Quantidade negativa (semanticamente inválida) |

---

### PUT `/carts/{cartId}/items/{itemId}` — Atualizar quantidade

**Request**
```json
{ "quantity": 5 }
```

**200 OK**
```json
{ "message": "Item quantity updated successfully." }
```

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_QUANTITY` | Quantidade zero |
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 404 | `ITEM_NOT_FOUND` | Item inexistente no carrinho |
| 409 | `CART_NOT_EDITABLE` | Carrinho fechado |
| 409 | `INSUFFICIENT_STOCK` | Estoque insuficiente |
| 409 | `ITEM_CONCURRENTLY_MODIFIED` | Atualização concorrente |
| 422 | `INVALID_QUANTITY` | Quantidade negativa |

---

### DELETE `/carts/{cartId}/items/{itemId}` — Remover item

**200 OK**
```json
{ "message": "Item removed successfully." }
```

| Status | Código | Condição |
|--------|--------|----------|
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 404 | `ITEM_NOT_FOUND` | Item inexistente |
| 409 | `CART_NOT_EDITABLE` | Carrinho não editável |
| 409 | `CHECKOUT_IN_PROGRESS` | Checkout em andamento |

---

### DELETE `/carts/{cartId}/items` — Limpar carrinho

**200 OK** (idempotente — carrinho vazio também retorna 200)
```json
{ "message": "Cart cleared successfully." }
```

| Status | Código | Condição |
|--------|--------|----------|
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 409 | `CART_NOT_EDITABLE` | Carrinho fechado |

---

### POST `/carts/{cartId}/checkout` — Finalizar carrinho

**200 OK**
```json
{
  "cartId": "<uuid>",
  "status": "CHECKED_OUT",
  "totalAmount": 600.00,
  "checkedOutAt": "2026-05-10T15:00:00Z"
}
```

**Invariantes:** `status === "CHECKED_OUT"`, `checkedOutAt` em ISO 8601.

| Status | Código | Condição |
|--------|--------|----------|
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 409 | `EMPTY_CART` | Carrinho sem itens |
| 409 | `CART_ALREADY_CHECKED_OUT` | Já finalizado |
| 409 | `INSUFFICIENT_STOCK` | Estoque insuficiente no momento do checkout |
| 409 | `PRODUCT_UNAVAILABLE` | Produto ficou indisponível |
| 409 | `PRICE_CHANGED` | Divergência de preço (inclui `details.productId`, `oldPrice`, `newPrice`) |
| 409 | `CHECKOUT_ALREADY_PROCESSING` | Checkout concorrente |
| 422 | `INVALID_CART_STATE` | Item sem preço, total inválido ou estado inconsistente |

---

### Catálogo de Erros

| Código | HTTP | Origem |
|--------|------|--------|
| `INVALID_REQUEST` | 400 | Payload malformado ou campo ausente |
| `INVALID_CART_ID` | 400 | UUID inválido no path param |
| `INVALID_QUANTITY` | 400 | Quantidade zero ou estruturalmente inválida |
| `UNAUTHORIZED` | 401 | Sem autenticação |
| `ACCESS_DENIED` | 403 | Acesso a recurso de outro usuário |
| `USER_NOT_FOUND` | 404 | Usuário inexistente |
| `CART_NOT_FOUND` | 404 | Carrinho inexistente |
| `PRODUCT_NOT_FOUND` | 404 | Produto inexistente |
| `ITEM_NOT_FOUND` | 404 | Item inexistente no carrinho |
| `CART_EXPIRED` | 410 | Carrinho com status EXPIRED |
| `OPEN_CART_ALREADY_EXISTS` | 409 | Usuário já tem carrinho OPEN |
| `CART_NOT_EDITABLE` | 409 | Carrinho não pode ser modificado |
| `CART_ALREADY_CHECKED_OUT` | 409 | Carrinho já finalizado |
| `EMPTY_CART` | 409 | Checkout de carrinho vazio |
| `INSUFFICIENT_STOCK` | 409 | Estoque insuficiente |
| `PRODUCT_UNAVAILABLE` | 409 | Produto indisponível |
| `PRICE_CHANGED` | 409 | Preço divergiu desde adição ao carrinho |
| `CART_ITEM_LIMIT_EXCEEDED` | 409 | Limite máximo de itens atingido |
| `CHECKOUT_ALREADY_PROCESSING` | 409 | Checkout concorrente |
| `ITEM_CONCURRENTLY_MODIFIED` | 409 | Atualização concorrente de item |
| `CHECKOUT_IN_PROGRESS` | 409 | Checkout em andamento ao tentar remover item |
| `INVALID_QUANTITY` | 422 | Quantidade negativa (semanticamente inválida) |
| `INVALID_CART_STATE` | 422 | Estado inválido para checkout |

---

## Cross-Cutting Concerns

### Idempotência

Aplicar em: checkout, create cart, delete item, clear cart.
Estratégias: `Idempotency-Key` header, optimistic locking, versionamento.

### Concorrência

Cenários: dois requests criando carrinho simultaneamente, checkout simultâneo, `addItem` e `updateItemQuantity` concorrentes.
Soluções: optimistic locking, version field, row locking.

### Observabilidade

Toda resposta de erro deve incluir `traceId` e `timestamp` (ISO 8601).

### Segurança

- `401 Unauthorized` — usuário não autenticado
- `403 Forbidden` — acesso a recurso de outro usuário

### Cache

Invalidar ao adicionar/remover item e após checkout. Evitar stale reads.

### Paginação de itens

```http
GET /carts/{cartId}/items?page=1&pageSize=20
```

---

## Spec-Driven Development

Features são especificadas em `specs/features/` antes de serem implementadas.
Cada spec descreve critérios de aceitação que guiam a implementação e os testes.

---
id: SPEC-003
title: "Adicionar Item ao Carrinho"
status: approved
---

## Descrição

Adiciona um produto ao carrinho. Se o produto já existir, soma a quantidade. Valida estoque, disponibilidade e limite de itens distintos.

---

## Requisitos Funcionais

- RF01: Receber `productId` (string) e `quantity` (inteiro ≥ 1) no body.
- RF02: Validar que o carrinho existe e está com status `OPEN`.
- RF03: Validar que o produto existe e está disponível (`available: true`).
- RF04: Validar que a quantidade solicitada não excede `product.stockQuantity`.
- RF05: Se o produto já estiver no carrinho, somar a quantidade (não duplicar item).
- RF06: Ao somar quantidade de item existente, validar que a quantidade combinada não excede o estoque.
- RF07: Ao adicionar novo produto, verificar se o limite de 20 itens distintos seria excedido.
- RF08: Recalcular `totalAmount` do carrinho após a adição.
- RF09: Retornar 201 com `{ message: "Item added successfully." }`.

## Requisitos Não Funcionais

- RNF01: Quantidade zero retorna 400; quantidade negativa retorna 422.
- RNF02: Limite de itens distintos: máximo 20.

---

## Critérios de Aceitação

### CA01 — Adição bem-sucedida (produto novo)

**Dado** um carrinho `OPEN` e um produto disponível com estoque suficiente
**Quando** `POST /carts/:cartId/items` com `{ productId, quantity }` válidos
**Então** retorna 201 com `{ message: "Item added successfully." }` e item é adicionado ao carrinho

### CA02 — Produto duplicado: soma quantidade

**Dado** um carrinho `OPEN` que já contém o produto `P`
**Quando** `POST /carts/:cartId/items` com `{ productId: P.id, quantity: N }` é chamado
**Então** retorna 201 e a quantidade do item existente é incrementada em `N`

### CA03 — Quantidade zero

**Dado** um carrinho `OPEN` e um produto válido
**Quando** `POST /carts/:cartId/items` com `quantity: 0`
**Então** retorna 400 com `code: "INVALID_QUANTITY"`

### CA04 — Quantidade negativa

**Dado** um carrinho `OPEN` e um produto válido
**Quando** `POST /carts/:cartId/items` com `quantity: -1`
**Então** retorna 422 com `code: "INVALID_QUANTITY"`

### CA05 — Carrinho inexistente

**Dado** um `cartId` que não existe
**Quando** `POST /carts/:cartId/items` é chamado
**Então** retorna 404 com `code: "CART_NOT_FOUND"`

### CA06 — Produto inexistente

**Dado** um carrinho `OPEN` e um `productId` que não existe
**Quando** `POST /carts/:cartId/items` é chamado
**Então** retorna 404 com `code: "PRODUCT_NOT_FOUND"`

### CA07 — Carrinho não editável

**Dado** um carrinho com status `CHECKED_OUT`, `EXPIRED` ou `ABANDONED`
**Quando** `POST /carts/:cartId/items` é chamado
**Então** retorna 409 com `code: "CART_NOT_EDITABLE"` e `details.status`

### CA08 — Produto indisponível

**Dado** um produto com `available: false`
**Quando** `POST /carts/:cartId/items` é chamado com esse produto
**Então** retorna 409 com `code: "PRODUCT_UNAVAILABLE"` e `details.productId`

### CA09 — Estoque insuficiente

**Dado** um produto com `stockQuantity: 3` e `quantity: 5` na requisição
**Quando** `POST /carts/:cartId/items` é chamado
**Então** retorna 409 com `code: "INSUFFICIENT_STOCK"` e `details.{ productId, available, requested }`

### CA10 — Limite de itens atingido

**Dado** um carrinho `OPEN` com 20 produtos distintos
**Quando** `POST /carts/:cartId/items` tenta adicionar um novo produto distinto
**Então** retorna 409 com `code: "CART_ITEM_LIMIT_EXCEEDED"` e `details.limit: 20`

### CA11 — Recalculo de totalAmount

**Dado** um carrinho com `totalAmount` existente
**Quando** um item é adicionado com sucesso
**Então** `totalAmount` do carrinho é recalculado corretamente

---

## Contrato HTTP

**Endpoint:** `POST /carts/:cartId/items`

**Request:**
```json
{ "productId": "prod-1", "quantity": 2 }
```

**Response (201):**
```json
{ "message": "Item added successfully." }
```

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_QUANTITY` | Quantidade zero ou estruturalmente inválida |
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 404 | `PRODUCT_NOT_FOUND` | Produto inexistente |
| 409 | `CART_NOT_EDITABLE` | Carrinho `CHECKED_OUT`, `EXPIRED` ou `ABANDONED` |
| 409 | `PRODUCT_UNAVAILABLE` | Produto indisponível |
| 409 | `INSUFFICIENT_STOCK` | Estoque insuficiente |
| 409 | `CART_ITEM_LIMIT_EXCEEDED` | Limite de 20 itens distintos atingido |
| 422 | `INVALID_QUANTITY` | Quantidade negativa |

---

## Tarefas de Implementação

- [x] DTO `AddItemDto` com validação de `productId` e `quantity`
- [x] Validação de carrinho existente e `OPEN`
- [x] Validação de produto existente e disponível
- [x] Validação de estoque
- [x] Lógica de merge de item duplicado
- [x] Verificação de limite de 20 itens (apenas para produto novo)
- [x] Recalculo de `totalAmount`

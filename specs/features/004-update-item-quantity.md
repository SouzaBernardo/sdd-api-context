---
id: SPEC-004
title: "Atualizar Quantidade de Item"
status: approved
---

## Descrição

Atualiza a quantidade de um item já presente no carrinho. Revalida estoque com base na nova quantidade e recalcula os totais.

---

## Requisitos Funcionais

- RF01: Receber `quantity` (inteiro) no body da requisição.
- RF02: Validar que o carrinho existe e está `OPEN`.
- RF03: Validar que o item existe no carrinho.
- RF04: Rejeitar quantidade zero (400) e quantidade negativa (422).
- RF05: Validar que a nova quantidade não excede o estoque disponível do produto.
- RF06: Recalcular `item.totalPrice` e `cart.totalAmount` após atualização.
- RF07: Retornar 200 com `{ message: "Item quantity updated successfully." }`.

## Requisitos Não Funcionais

- RNF01: Quantidade zero → 400; quantidade negativa → 422 (dois status distintos).
- RNF02: Validação de estoque ocorre mesmo que o produto esteja indisponível (verifica `stockQuantity`).

---

## Critérios de Aceitação

### CA01 — Atualização bem-sucedida

**Dado** um carrinho `OPEN` com item existente e produto com estoque suficiente
**Quando** `PUT /carts/:cartId/items/:itemId` com `{ quantity: 5 }`
**Então** retorna 200 com `{ message: "Item quantity updated successfully." }` e totais recalculados

### CA02 — Quantidade zero

**Dado** um carrinho `OPEN` com item existente
**Quando** `PUT /carts/:cartId/items/:itemId` com `{ quantity: 0 }`
**Então** retorna 400 com `code: "INVALID_QUANTITY"`

### CA03 — Quantidade negativa

**Dado** um carrinho `OPEN` com item existente
**Quando** `PUT /carts/:cartId/items/:itemId` com `{ quantity: -3 }`
**Então** retorna 422 com `code: "INVALID_QUANTITY"`

### CA04 — Carrinho inexistente

**Dado** um `cartId` que não existe
**Quando** `PUT /carts/:cartId/items/:itemId` é chamado
**Então** retorna 404 com `code: "CART_NOT_FOUND"`

### CA05 — Item inexistente no carrinho

**Dado** um carrinho `OPEN` e um `itemId` que não pertence a ele
**Quando** `PUT /carts/:cartId/items/:itemId` é chamado
**Então** retorna 404 com `code: "ITEM_NOT_FOUND"`

### CA06 — Carrinho não editável

**Dado** um carrinho com status diferente de `OPEN`
**Quando** `PUT /carts/:cartId/items/:itemId` é chamado
**Então** retorna 409 com `code: "CART_NOT_EDITABLE"` e `details.status`

### CA07 — Estoque insuficiente

**Dado** um produto com `stockQuantity: 3` e `quantity: 10` na requisição
**Quando** `PUT /carts/:cartId/items/:itemId` é chamado
**Então** retorna 409 com `code: "INSUFFICIENT_STOCK"` e `details.{ productId, available, requested }`

### CA08 — Recalculo de totais

**Dado** um item com `unitPrice: 100` sendo atualizado para `quantity: 4`
**Quando** a atualização é bem-sucedida
**Então** `item.totalPrice === 400` e `cart.totalAmount` reflete o novo total

---

## Contrato HTTP

**Endpoint:** `PUT /carts/:cartId/items/:itemId`

**Request:**
```json
{ "quantity": 5 }
```

**Response (200):**
```json
{ "message": "Item quantity updated successfully." }
```

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_QUANTITY` | Quantidade zero |
| 422 | `INVALID_QUANTITY` | Quantidade negativa |
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 404 | `ITEM_NOT_FOUND` | Item inexistente no carrinho |
| 409 | `CART_NOT_EDITABLE` | Carrinho fechado |
| 409 | `INSUFFICIENT_STOCK` | Estoque insuficiente |

---

## Tarefas de Implementação

- [x] DTO `UpdateItemQuantityDto` com validação de `quantity`
- [x] Validação de carrinho existente e `OPEN`
- [x] Validação de item existente no carrinho
- [x] Validação de quantidade: zero → 400, negativa → 422
- [x] Validação de estoque contra nova quantidade
- [x] Recalculo de `item.totalPrice` e `cart.totalAmount`

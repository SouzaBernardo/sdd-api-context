---
id: SPEC-005
title: "Remover Item do Carrinho"
status: approved
---

## Descrição

Remove um item específico do carrinho e recalcula o total. O carrinho permanece existindo mesmo que fique vazio.

---

## Requisitos Funcionais

- RF01: Receber `cartId` e `itemId` como path parameters.
- RF02: Validar que o carrinho existe e está `OPEN`.
- RF03: Validar que o item existe no carrinho.
- RF04: Remover o item e recalcular `totalAmount`.
- RF05: Retornar 200 com `{ message: "Item removed successfully." }`.
- RF06: Permitir que o carrinho fique com zero itens após remoção.

## Requisitos Não Funcionais

- RNF01: Verificação de carrinho ocorre antes da verificação de item.

---

## Critérios de Aceitação

### CA01 — Remoção bem-sucedida

**Dado** um carrinho `OPEN` com item existente
**Quando** `DELETE /carts/:cartId/items/:itemId` é chamado
**Então** retorna 200 com `{ message: "Item removed successfully." }` e item é removido do carrinho

### CA02 — Carrinho pode ficar vazio

**Dado** um carrinho `OPEN` com apenas um item
**Quando** `DELETE /carts/:cartId/items/:itemId` é chamado para esse item
**Então** retorna 200 e o carrinho fica com `items: []` e `totalAmount: 0`

### CA03 — Carrinho inexistente

**Dado** um `cartId` que não existe
**Quando** `DELETE /carts/:cartId/items/:itemId` é chamado
**Então** retorna 404 com `code: "CART_NOT_FOUND"`

### CA04 — Item inexistente no carrinho

**Dado** um carrinho `OPEN` e um `itemId` que não pertence a ele
**Quando** `DELETE /carts/:cartId/items/:itemId` é chamado
**Então** retorna 404 com `code: "ITEM_NOT_FOUND"`

### CA05 — Carrinho não editável

**Dado** um carrinho com status diferente de `OPEN`
**Quando** `DELETE /carts/:cartId/items/:itemId` é chamado
**Então** retorna 409 com `code: "CART_NOT_EDITABLE"`

### CA06 — Recalculo de totalAmount

**Dado** um carrinho com dois itens e `totalAmount: 700`
**Quando** um item com `totalPrice: 300` é removido com sucesso
**Então** `cart.totalAmount === 400`

---

## Contrato HTTP

**Endpoint:** `DELETE /carts/:cartId/items/:itemId`

**Response (200):**
```json
{ "message": "Item removed successfully." }
```

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 404 | `ITEM_NOT_FOUND` | Item inexistente no carrinho |
| 409 | `CART_NOT_EDITABLE` | Carrinho não editável |

---

## Tarefas de Implementação

- [x] Validação de carrinho existente e `OPEN`
- [x] Validação de item existente no carrinho
- [x] Remoção do item
- [x] Recalculo de `totalAmount`

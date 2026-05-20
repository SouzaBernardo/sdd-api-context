---
id: SPEC-006
title: "Limpar Carrinho"
status: approved
---

## Descrição

Remove todos os itens do carrinho em uma única operação. É idempotente: chamar em um carrinho já vazio retorna 200 normalmente.

---

## Requisitos Funcionais

- RF01: Receber `cartId` como path parameter.
- RF02: Validar que o carrinho existe e está `OPEN`.
- RF03: Definir `items: []` e `totalAmount: 0`.
- RF04: Retornar 200 com `{ message: "Cart cleared successfully." }`.
- RF05: Operação deve ser idempotente — carrinho já vazio também retorna 200.

## Requisitos Não Funcionais

- RNF01: O status do carrinho permanece `OPEN` após a limpeza.

---

## Critérios de Aceitação

### CA01 — Limpeza bem-sucedida

**Dado** um carrinho `OPEN` com itens
**Quando** `DELETE /carts/:cartId/items` é chamado
**Então** retorna 200 com `{ message: "Cart cleared successfully." }` e `items: []`, `totalAmount: 0`

### CA02 — Idempotência: carrinho já vazio

**Dado** um carrinho `OPEN` sem itens
**Quando** `DELETE /carts/:cartId/items` é chamado
**Então** retorna 200 com `{ message: "Cart cleared successfully." }`

### CA03 — Carrinho inexistente

**Dado** um `cartId` que não existe
**Quando** `DELETE /carts/:cartId/items` é chamado
**Então** retorna 404 com `code: "CART_NOT_FOUND"`

### CA04 — Carrinho não editável

**Dado** um carrinho com status diferente de `OPEN`
**Quando** `DELETE /carts/:cartId/items` é chamado
**Então** retorna 409 com `code: "CART_NOT_EDITABLE"`

### CA05 — Status do carrinho preservado

**Dado** um carrinho `OPEN` com itens
**Quando** a limpeza é bem-sucedida
**Então** o status do carrinho permanece `OPEN`

---

## Contrato HTTP

**Endpoint:** `DELETE /carts/:cartId/items`

**Response (200):**
```json
{ "message": "Cart cleared successfully." }
```

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 409 | `CART_NOT_EDITABLE` | Carrinho fechado |

---

## Tarefas de Implementação

- [x] Validação de carrinho existente e `OPEN`
- [x] Reset de `items` e `totalAmount`
- [x] Comportamento idempotente para carrinho vazio

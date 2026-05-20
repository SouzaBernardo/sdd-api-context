---
id: SPEC-007
title: "Checkout do Carrinho"
status: approved
---

## Descrição

Finaliza o carrinho, transitando de `OPEN` para `CHECKED_OUT`. Revalida estoque, disponibilidade de produtos e preços no momento do checkout.

---

## Requisitos Funcionais

- RF01: Receber `cartId` como path parameter.
- RF02: Validar que o carrinho existe.
- RF03: Rejeitar carrinho já `CHECKED_OUT` com erro específico.
- RF04: Rejeitar carrinhos com status `EXPIRED` ou `ABANDONED`.
- RF05: Rejeitar carrinho vazio (sem itens).
- RF06: Validar que todos os itens têm `unitPrice > 0`.
- RF07: Validar que todos os produtos ainda existem no catálogo.
- RF08: Validar que todos os produtos estão disponíveis (`available: true`).
- RF09: Validar que o estoque é suficiente para cada item.
- RF10: Validar que o preço atual do produto não divergiu do `unitPrice` registrado no item.
- RF11: Transitar status para `CHECKED_OUT` e registrar `checkedOutAt` em ISO 8601.
- RF12: Retornar 200 com `{ cartId, status, totalAmount, checkedOutAt }`.

## Requisitos Não Funcionais

- RNF01: Todas as validações de negócio ocorrem em sequência definida (ver CA).
- RNF02: `PRICE_CHANGED` inclui `details.{ productId, oldPrice, newPrice }`.
- RNF03: `checkedOutAt` em ISO 8601.

---

## Critérios de Aceitação

### CA01 — Checkout bem-sucedido

**Dado** um carrinho `OPEN` com itens, estoque disponível, produtos disponíveis e preços inalterados
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 200 com `{ cartId, status: "CHECKED_OUT", totalAmount, checkedOutAt }` em ISO 8601

### CA02 — Carrinho inexistente

**Dado** um `cartId` que não existe
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 404 com `code: "CART_NOT_FOUND"`

### CA03 — Carrinho já finalizado

**Dado** um carrinho com status `CHECKED_OUT`
**Quando** `POST /carts/:cartId/checkout` é chamado novamente
**Então** retorna 409 com `code: "CART_ALREADY_CHECKED_OUT"`

### CA04 — Carrinho não editável (EXPIRED ou ABANDONED)

**Dado** um carrinho com status `EXPIRED` ou `ABANDONED`
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 409 com `code: "CART_NOT_EDITABLE"` e `details.status`

### CA05 — Carrinho vazio

**Dado** um carrinho `OPEN` sem itens
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 409 com `code: "EMPTY_CART"`

### CA06 — Item com preço inválido

**Dado** um carrinho `OPEN` com item cujo `unitPrice` é `undefined` ou `<= 0`
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 422 com `code: "INVALID_CART_STATE"`

### CA07 — Produto não encontrado no catálogo

**Dado** um produto que foi removido do catálogo após ser adicionado ao carrinho
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 409 com `code: "PRODUCT_UNAVAILABLE"` e `details.productId`

### CA08 — Produto indisponível

**Dado** um produto com `available: false` no momento do checkout
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 409 com `code: "PRODUCT_UNAVAILABLE"` e `details.productId`

### CA09 — Estoque insuficiente no checkout

**Dado** um produto cujo estoque foi reduzido abaixo da quantidade do item desde a adição
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 409 com `code: "INSUFFICIENT_STOCK"` e `details.{ productId, available, requested }`

### CA10 — Preço alterado desde a adição

**Dado** um produto cujo preço foi alterado após o item ser adicionado ao carrinho
**Quando** `POST /carts/:cartId/checkout` é chamado
**Então** retorna 409 com `code: "PRICE_CHANGED"` e `details.{ productId, oldPrice, newPrice }`

### CA11 — Idempotência de status pós-checkout

**Dado** um checkout bem-sucedido
**Quando** `GET /carts/:cartId` é chamado
**Então** o carrinho tem `status: "CHECKED_OUT"`

---

## Contrato HTTP

**Endpoint:** `POST /carts/:cartId/checkout`

**Response (200):**
```json
{
  "cartId": "<uuid>",
  "status": "CHECKED_OUT",
  "totalAmount": 600.00,
  "checkedOutAt": "2026-05-10T15:00:00Z"
}
```

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 409 | `CART_ALREADY_CHECKED_OUT` | Já finalizado |
| 409 | `CART_NOT_EDITABLE` | Status `EXPIRED` ou `ABANDONED` |
| 409 | `EMPTY_CART` | Carrinho sem itens |
| 409 | `PRODUCT_UNAVAILABLE` | Produto não encontrado ou indisponível |
| 409 | `INSUFFICIENT_STOCK` | Estoque insuficiente no checkout |
| 409 | `PRICE_CHANGED` | Preço divergiu desde adição |
| 422 | `INVALID_CART_STATE` | Item com preço inválido |

---

## Tarefas de Implementação

- [x] Validação de carrinho existente
- [x] Validação de `CART_ALREADY_CHECKED_OUT` antes de `CART_NOT_EDITABLE`
- [x] Validação de carrinho não vazio
- [x] Validação de `unitPrice > 0` em todos os itens
- [x] Re-validação de existência, disponibilidade e estoque de cada produto
- [x] Re-validação de preços (detecção de `PRICE_CHANGED`)
- [x] Transição de status para `CHECKED_OUT` com `checkedOutAt`
- [x] Retorno de `CheckoutResponseDto`

---
id: SPEC-002
title: "Buscar Carrinho"
status: approved
---

## Descrição

Retorna o estado atual de um carrinho pelo seu ID, incluindo itens e totais calculados.

---

## Requisitos Funcionais

- RF01: Receber `cartId` UUID válido como path parameter.
- RF02: Retornar o carrinho com todos os seus itens e `totalAmount`.
- RF03: Rejeitar `cartId` com formato inválido antes de buscar no repositório.
- RF04: Retornar 410 Gone para carrinhos com status `EXPIRED`.
- RF05: Manter invariante: `item.totalPrice === item.quantity × item.unitPrice` para cada item.
- RF06: Manter invariante: `totalAmount === sum(items[].totalPrice)`.

## Requisitos Não Funcionais

- RNF01: `cartId` validado por regex UUID antes de qualquer I/O.
- RNF02: Erros com estrutura padrão `code`, `message`, `timestamp`, `traceId`.

---

## Critérios de Aceitação

### CA01 — Busca bem-sucedida

**Dado** um `cartId` de carrinho existente
**Quando** `GET /carts/:cartId` é chamado
**Então** retorna 200 com `{ id, userId, status, items, totalAmount }` e totais corretos

### CA02 — cartId com formato inválido

**Dado** um `cartId` que não é UUID válido
**Quando** `GET /carts/:cartId` é chamado
**Então** retorna 400 com `code: "INVALID_CART_ID"` e `details.cartId`

### CA03 — Carrinho inexistente

**Dado** um `cartId` UUID válido que não existe
**Quando** `GET /carts/:cartId` é chamado
**Então** retorna 404 com `code: "CART_NOT_FOUND"` e `details.cartId`

### CA04 — Carrinho expirado

**Dado** um `cartId` de carrinho com status `EXPIRED`
**Quando** `GET /carts/:cartId` é chamado
**Então** retorna 410 com `code: "CART_EXPIRED"` e `details.cartId`

### CA05 — Invariante de preços

**Dado** um carrinho com itens
**Quando** `GET /carts/:cartId` é chamado
**Então** cada item tem `totalPrice === quantity × unitPrice` e `totalAmount === sum(items[].totalPrice)`

---

## Contrato HTTP

**Endpoint:** `GET /carts/:cartId`

**Response (200):**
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

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_CART_ID` | `cartId` não é UUID válido |
| 404 | `CART_NOT_FOUND` | Carrinho inexistente |
| 410 | `CART_EXPIRED` | Carrinho com status `EXPIRED` |

---

## Tarefas de Implementação

- [x] Validação de UUID no path param com regex
- [x] Busca no repositório por `cartId`
- [x] Tratamento de carrinho `EXPIRED` com 410
- [x] Retorno de `CartResponseDto` com itens e totais

---
id: SPEC-001
title: "Criar Carrinho"
status: approved
---

## Descrição

Permite que um usuário crie um carrinho de compras. Apenas um carrinho `OPEN` por usuário é permitido simultaneamente.

---

## Requisitos Funcionais

- RF01: Receber `userId` (UUID válido) no body da requisição.
- RF02: Validar que o usuário existe no sistema.
- RF03: Validar que o usuário não possui carrinho com status `OPEN`.
- RF04: Criar carrinho com status `OPEN`, `items: []` e `totalAmount: 0`.
- RF05: Retornar o carrinho criado com status HTTP 201.

## Requisitos Não Funcionais

- RNF01: `userId` deve ser UUID v4 válido.
- RNF02: Erros devem seguir a estrutura padrão com `code`, `message`, `timestamp` e `traceId`.

---

## Critérios de Aceitação

### CA01 — Criação bem-sucedida

**Dado** um `userId` de um usuário existente sem carrinho `OPEN`
**Quando** `POST /carts` é chamado com `{ "userId": "<uuid>" }`
**Então** retorna 201 com `{ id, userId, status: "OPEN", items: [], totalAmount: 0 }`

### CA02 — userId ausente ou inválido

**Dado** um body sem `userId` ou com `userId` não-UUID
**Quando** `POST /carts` é chamado
**Então** retorna 400 com `code: "INVALID_REQUEST"`

### CA03 — Usuário inexistente

**Dado** um `userId` UUID válido que não existe no sistema
**Quando** `POST /carts` é chamado
**Então** retorna 404 com `code: "USER_NOT_FOUND"` e `details.userId`

### CA04 — Usuário já possui carrinho aberto

**Dado** um `userId` de usuário que já tem carrinho com status `OPEN`
**Quando** `POST /carts` é chamado novamente
**Então** retorna 409 com `code: "OPEN_CART_ALREADY_EXISTS"` e `details.userId`

---

## Contrato HTTP

**Endpoint:** `POST /carts`

**Request:**
```json
{ "userId": "<uuid>" }
```

**Response (201):**
```json
{
  "id": "<uuid>",
  "userId": "<uuid>",
  "status": "OPEN",
  "items": [],
  "totalAmount": 0
}
```

**Erros possíveis:**

| Status | Código | Condição |
|--------|--------|----------|
| 400 | `INVALID_REQUEST` | Payload inválido, campo ausente ou UUID inválido |
| 404 | `USER_NOT_FOUND` | Usuário inexistente |
| 409 | `OPEN_CART_ALREADY_EXISTS` | Usuário já tem carrinho `OPEN` |

---

## Tarefas de Implementação

- [x] DTO `CreateCartDto` com validação de UUID
- [x] Validação de existência do usuário
- [x] Validação de carrinho `OPEN` duplicado
- [x] Criação e persistência do carrinho
- [x] Retorno do `CartResponseDto`

---
id: SPEC-008
title: "Healthcheck"
status: approved
---

## Descrição

Endpoint de liveness probe para verificar se o serviço está em funcionamento.

---

## Requisitos Funcionais

- RF01: Responder `GET /health` com status 200.
- RF02: Retornar `{ status: "ok", timestamp }` com timestamp em ISO 8601.

## Requisitos Não Funcionais

- RNF01: Não requer autenticação.
- RNF02: Sem lógica de negócio ou acesso a repositórios.

---

## Critérios de Aceitação

### CA01 — Resposta de saúde

**Dado** o serviço em funcionamento
**Quando** `GET /health` é chamado
**Então** retorna 200 com `{ status: "ok", timestamp }` onde `timestamp` é uma string ISO 8601 válida

---

## Contrato HTTP

**Endpoint:** `GET /health`

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-05-10T15:00:00Z"
}
```

---

## Tarefas de Implementação

- [x] Controller com `GET /health`
- [x] Retorno de `status: "ok"` e `timestamp` em ISO 8601

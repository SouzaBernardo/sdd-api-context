Implemente o código para a spec indicada, seguindo rigorosamente seus critérios de aceitação.

**Passos:**

1. Leia a spec em `specs/features/$ARGUMENTS`
   - Se nenhum arquivo for passado, liste as specs com status `approved` em `specs/README.md` e pergunte qual implementar
2. Confirme que o status da spec é `approved` — se for `draft`, avise e pare
3. Para cada **Critério de Aceitação**, escreva um teste antes de implementar (TDD)
4. Implemente o código mínimo para fazer os testes passarem
5. Rode `npm test` e confirme que todos os testes passam
6. Atualize o status da spec para `in-progress` durante a implementação, e para `done` ao finalizar
7. Marque as tarefas concluídas na spec com `[x]`
8. Mostre um resumo: quantos critérios foram cobertos e quais testes foram criados

**Regras:**
- Não implemente nada que não esteja nos requisitos da spec
- Se encontrar ambiguidade, anote como decisão técnica na spec antes de prosseguir

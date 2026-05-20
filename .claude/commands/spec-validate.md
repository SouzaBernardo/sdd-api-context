Valide se a implementação atual cobre todos os critérios de aceitação da spec indicada.

**Passos:**

1. Leia a spec em `specs/features/$ARGUMENTS`
   - Se nenhum arquivo for passado, liste as specs com status `in-progress` ou `done`
2. Para cada **Critério de Aceitação** da spec:
   - Procure o teste correspondente nos arquivos `src/**/*.test.ts` ou `src/**/*.spec.ts`
   - Classifique como: ✅ coberto | ⚠️ parcialmente coberto | ❌ não coberto
3. Para cada **Requisito Funcional**:
   - Verifique se existe implementação correspondente no código
4. Rode `npm test` e registre o resultado
5. Produza um relatório no formato:

```
## Relatório de Validação — [SPEC-XXX]

### Critérios de Aceitação
- ✅ [critério] → [arquivo de teste:linha]
- ❌ [critério] → sem cobertura

### Cobertura geral: X/Y critérios atendidos

### Recomendações
- [lista de gaps encontrados]
```

6. Se todos os critérios estiverem cobertos, atualize o status da spec para `done`

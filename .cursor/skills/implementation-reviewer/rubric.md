# Rubrica de Avaliação — Critérios por Dimensão

Cada dimensão usa escala 0-10. A descrição abaixo orienta a atribuição de notas.

---

## D1: Cobertura da Spec (peso 25%)

Verifica se os requirements da spec vinculados à task foram implementados.

| Nota | Critério |
|------|----------|
| 9-10 | Todos os requirements vinculados implementados; acceptance criteria cobertos; edge cases tratados |
| 7-8 | Requirements principais implementados; 1-2 edge cases menores não tratados |
| 5-6 | Maioria dos requirements implementados; funcionalidade core presente mas com lacunas |
| 3-4 | Alguns requirements implementados; funcionalidade parcial |
| 0-2 | Requirements não implementados ou implementação não corresponde à spec |

**Como avaliar**:
1. Listar todos os Requirement IDs da task (campo `Requirement` no tasks.md)
2. Para cada ID, localizar o acceptance criterion correspondente no spec.md
3. Verificar se o código implementa cada criterion (WHEN/THEN)
4. Verificar edge cases da seção `Edge Cases` do spec.md que se aplicam

---

## D2: Conformidade com Tasks (peso 20%)

Verifica se o checklist "Done when" da task foi cumprido.

| Nota | Critério |
|------|----------|
| 9-10 | Todos os itens do done-when cumpridos; gate check passa; commit message correto |
| 7-8 | Itens principais cumpridos; 1 item menor pendente; gate passa |
| 5-6 | Maioria dos itens cumpridos; gate pode ter warnings |
| 3-4 | Metade dos itens cumpridos; gate falha |
| 0-2 | Poucos itens cumpridos ou arquivos nos locais errados |

**Como avaliar**:
1. Percorrer cada `- [ ]` do done-when da task
2. Verificar se o arquivo existe no local indicado (`Where`)
3. Verificar se o conteúdo atende cada item
4. Se gate está definido, executar e verificar resultado
5. Verificar se Test count mínimo é atingido (quando aplicável)

---

## D3: Fidelidade ao Design (peso 15%)

Verifica se a implementação segue a arquitetura e padrões definidos no design.md.

| Nota | Critério |
|------|----------|
| 9-10 | Arquitetura seguida fielmente; padrões do `Reuses` aplicados corretamente; extensível para P2 |
| 7-8 | Arquitetura seguida; padrões parcialmente aplicados; estruturalmente correto |
| 5-6 | Estrutura geral correta mas desvia em detalhes de design |
| 3-4 | Desvios significativos da arquitetura proposta |
| 0-2 | Ignora o design; implementação ad-hoc |

**Como avaliar**:
1. Ler o campo `Reuses` da task — identificar o componente padrão
2. Ler o componente padrão indicado (ex: `price-lists-repository.ts`)
3. Comparar estruturalmente: interfaces, tipos, padrões de erro, injeção de dependência
4. Verificar camadas do design.md: domain vs infrastructure vs presentation
5. Se design.md define assinaturas específicas, verificar se foram seguidas

---

## D4: Qualidade de Código (peso 15%)

Verifica Clean Code, SOLID, e boas práticas conforme workspace rules.

| Nota | Critério |
|------|----------|
| 9-10 | Funções ≤30 linhas; SRP claro; sem console.log; Either/errors bem tratados; tipagem forte |
| 7-8 | 1-2 funções ligeiramente acima de 30 linhas; SRP respeitado; tipagem correta |
| 5-6 | Algumas funções grandes; lógica correta mas organização poderia ser melhor |
| 3-4 | Funções longas; responsabilidades misturadas; tipagem fraca |
| 0-2 | Código desorganizado; `as unknown as`; sem tratamento de erro |

**Checklist**:
- [ ] `max-lines-per-function`: nenhuma função > 30 linhas (exceto testes/tsx)
- [ ] `curly: always`: chaves em todos if/else/for/while
- [ ] `no-console`: sem console.log em código de produção (backend)
- [ ] `prefer-const`: const sempre que possível
- [ ] `eqeqeq`: sempre `===`, nunca `==`
- [ ] Variáveis não usadas com prefixo `_`
- [ ] Sem tipos inline — tipos nomeados na camada domain
- [ ] Mensagens de erro como chaves i18n
- [ ] Métodos privados para sub-responsabilidades quando função é complexa

---

## D5: Qualidade de Testes (peso 15%)

Verifica cenários de teste, stubs, e conformidade com testing-standards.

| Nota | Critério |
|------|----------|
| 9-10 | Todos os cenários cobertos; stubs implementam interfaces; makeSut/makeValidParams; scenarios-overview.md atualizado |
| 7-8 | Cenários principais cobertos; stubs corretos; naming conventions seguidas |
| 5-6 | Cenários de sucesso cobertos; faltam cenários de erro; stubs parciais |
| 3-4 | Poucos cenários; stubs com `as unknown as`; sem shared-helpers |
| 0-2 | Sem testes ou testes que não validam nada |
| N/A | Task não exige testes (campo `Tests: none`) |

**Checklist**:
- [ ] Top-level describe: `'<Module> — success cases'` (em dash `—`)
- [ ] Nomes de teste: `'should <expected behavior>'`
- [ ] Stubs em `stubs/` com um por arquivo, implementando interface
- [ ] Stubs estendem `BaseStub` para `setShouldThrow()/checkThrow()`
- [ ] `shared-helpers.ts` com `makeSut()` e `makeValidParams()`
- [ ] `scenarios-overview.md` com tabela de cenários
- [ ] Sem `as unknown as` em stubs
- [ ] Test count mínimo da task atingido

---

## D6: Convenções do Projeto (peso 10%)

Verifica aderência às convenções de imports, naming, formatting.

| Nota | Critério |
|------|----------|
| 9-10 | Imports com `@/` alias ordenados; kebab-case; 4 espaços; single quotes; sem trailing comma (BE) ou com (FE) |
| 7-8 | Convenções respeitadas; 1-2 desvios menores de ordering |
| 5-6 | Padrão geral seguido; imports com path relativo em 1-2 lugares |
| 3-4 | Imports relativos frequentes; naming inconsistente |
| 0-2 | Ignora convenções; tabs ao invés de espaços; double quotes |

**Checklist Backend**:
- [ ] Imports com `@/` (nunca `./` ou `../` exceto index.ts)
- [ ] Ordem: external → `@/` → `@tests/` com newlines
- [ ] `import type` para imports que são apenas tipos
- [ ] Single quotes, sem trailing comma
- [ ] Kebab-case nos nomes de arquivo
- [ ] 4 espaços de indentação
- [ ] `object-curly-spacing: always` → `{ x }` não `{x}`
- [ ] `@typescript-eslint/explicit-member-accessibility`: explicit

**Checklist Frontend**:
- [ ] Imports com `@/` (nunca `./` ou `../` exceto index.ts)
- [ ] Ordem: external → `@/` com newlines
- [ ] `import type` para type-only imports
- [ ] Single quotes, com trailing comma (`trailingComma: "all"`)
- [ ] Kebab-case nos nomes de arquivo
- [ ] 4 espaços de indentação

---

## Redistribuição de Peso (D5 = N/A)

Quando a task não exige testes, os 15% de D5 são redistribuídos:

| Dimensão | Peso normal | Peso sem D5 |
|----------|-------------|-------------|
| D1 Cobertura da Spec | 25% | 29.4% |
| D2 Conformidade com Tasks | 20% | 23.5% |
| D3 Fidelidade ao Design | 15% | 17.7% |
| D4 Qualidade de Código | 15% | 17.7% |
| D5 Qualidade de Testes | 15% | N/A |
| D6 Convenções do Projeto | 10% | 11.7% |

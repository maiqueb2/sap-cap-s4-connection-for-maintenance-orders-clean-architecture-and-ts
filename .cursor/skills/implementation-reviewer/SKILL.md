---
name: implementation-reviewer
description: >-
  Avalia implementações feitas por agentes comparando código produzido contra spec, design e tasks.
  Gera scorecard 0-10 em 6 dimensões persistido em .specs/features/<feature>/review.md como
  documento vivo consultável por outros agentes. Use quando o usuário pedir para avaliar, revisar
  ou dar nota na implementação de uma feature, ou quando quiser verificar se um agente seguiu
  a spec corretamente.
---

# Implementation Reviewer

Avalia implementações contra spec/design/tasks e persiste scorecard em `review.md` como documento vivo para conferência entre agentes.

## Documento Vivo: `review.md`

O scorecard é gravado em `.specs/features/<feature>/review.md`. Este arquivo é a **fonte de verdade** sobre o estado da implementação e serve para:

- **Agente implementador**: consultar antes de continuar para saber o que precisa corrigir
- **Agente reviewer**: atualizar após re-avaliação, mantendo histórico
- **Agente orquestrador**: decidir se a task pode avançar para a próxima fase
- **Usuário**: visão consolidada do progresso e qualidade

O arquivo é **append-only** para reviews de tasks diferentes e **update-in-place** para re-reviews da mesma task.

## Workflow

### 1. Identificar a Feature

Perguntar ao usuário ou inferir do contexto:
- Qual feature avaliar (ex: `checkout`, `catalog`)
- Qual task específica ou range de tasks (ex: `T1`, `T1-T5`, ou `todas`)

Localizar os artefatos em `.specs/features/<feature>/`:

| Artefato | Arquivo | Obrigatório |
|----------|---------|-------------|
| Spec | `spec.md` | Sim |
| Design | `design.md` | Se existir |
| Tasks | `tasks.md` | Sim |
| Review | `review.md` | Criado/atualizado pela skill |

### 2. Carregar Contexto

Ler na seguinte ordem:

1. **`tasks.md`** — identificar as tasks no escopo da avaliação
2. **`spec.md`** — extrair os Requirement IDs (`CHKOUT-01`, etc.) vinculados às tasks
3. **`design.md`** — extrair decisões arquiteturais relevantes
4. **`review.md`** (se existir) — carregar reviews anteriores para preservar histórico

Para cada task no escopo, extrair:
- `Where` — arquivos que deveriam ter sido criados/modificados
- `Done when` — checklist de critérios de conclusão
- `Reuses` — padrões existentes que devem ter sido seguidos
- `Requirement` — IDs da spec vinculados
- `Tests` — se testes são esperados e quantos

### 3. Inspecionar a Implementação

Para cada task:

1. **Verificar existência dos arquivos** listados em `Where`
2. **Ler os arquivos** implementados
3. **Se tem testes**, ler os arquivos de teste
4. **Rodar gate check** se possível (`tsc --noEmit`, `yarn test:unit`)

### 4. Avaliar por Dimensão

Avaliar cada dimensão com nota 0-10 seguindo a rubrica em [rubric.md](rubric.md).

**Dimensões**:

| # | Dimensão | Peso | O que avalia |
|---|----------|------|-------------|
| D1 | Cobertura da Spec | 25% | Requirements vinculados implementados? Acceptance criteria atendidos? |
| D2 | Conformidade com Tasks | 20% | Done-when checklist cumprida? Gates passam? |
| D3 | Fidelidade ao Design | 15% | Arquitetura seguida? Padrões reutilizados conforme indicado? |
| D4 | Qualidade de Código | 15% | Clean code, SOLID, max 30 linhas/função, sem console.log |
| D5 | Qualidade de Testes | 15% | Cenários cobertos, stubs corretos, scenarios-overview.md |
| D6 | Convenções do Projeto | 10% | Imports com alias, kebab-case, linting, formatting |

### 5. Persistir Scorecard em `review.md`

Gravar o resultado em `.specs/features/<feature>/review.md`.

**Estrutura do arquivo**:

```markdown
# Implementation Review: <feature>

> Documento vivo — atualizado automaticamente pela skill `implementation-reviewer`.
> Última atualização: <YYYY-MM-DD HH:mm>

## Resumo Executivo

| Task | Nota | Veredicto | Status | Última revisão |
|------|------|-----------|--------|----------------|
| T1 | 8.2/10 | APROVADO | APROVADO | 2026-04-13 |
| T9 | 6.5/10 | RESSALVAS | BLOQUEADO | 2026-04-13 |
| T12 | — | — | PENDENTE | — |

---

## T1: CDS entities — TransactionHistories + TransactionHistoryItems

**Revisão**: 1 | **Data**: 2026-04-13 14:30 | **Veredicto**: APROVADO

| # | Dimensão | Nota | Comentário |
|---|----------|------|-----------|
| D1 | Cobertura da Spec | 9/10 | CHKOUT-12 e CHKOUT-13 cobertos |
| D2 | Conformidade com Tasks | 9/10 | Todos itens done-when cumpridos, build passa |
| D3 | Fidelidade ao Design | 8/10 | Segue padrão cart-sessions.cds |
| D4 | Qualidade de Código | 9/10 | CDS limpo e bem estruturado |
| D5 | Qualidade de Testes | N/A | Task sem testes |
| D6 | Convenções do Projeto | 9/10 | Naming e estrutura corretos |
| **Total** | | **8.9/10** | |

### Destaques
- Composition correta entre pai e filho

### Problemas
- (nenhum)

### Ações Requeridas
- (nenhuma)

---

## T9: EnrichItemsServiceImpl + unit tests

**Revisão**: 2 | **Data**: 2026-04-13 16:00 | **Veredicto**: APROVADO COM RESSALVAS

| # | Dimensão | Nota | Comentário |
|---|----------|------|-----------|
| D1 | Cobertura da Spec | 7/10 | CHKOUT-08 parcialmente coberto |
| D2 | Conformidade com Tasks | 7/10 | 5/6 done-when cumpridos |
| D3 | Fidelidade ao Design | 7/10 | Segue catalog-search mas diverge no error mapping |
| D4 | Qualidade de Código | 6/10 | `mapResults` com 38 linhas |
| D5 | Qualidade de Testes | 6/10 | Falta cenário FA01 |
| D6 | Convenções do Projeto | 7/10 | Import relativo em 1 lugar |
| **Total** | | **6.7/10** | |

### Destaques
- UNION ALL pattern correto

### Problemas
- [D4] `mapResults` excede 30 linhas → extrair sub-método
- [D5] Cenário FA01 (item sem dados) não testado → adicionar test case
- [D6] `import { ... } from '../utils'` → usar `@/infrastructure/utils`

### Ações Requeridas
> Itens que o agente implementador DEVE corrigir antes de prosseguir.

1. [D4] Refatorar `mapResults` para ≤30 linhas — **pendente**
2. [D5] Adicionar teste para cenário FA01 — **pendente**
3. [D6] Corrigir import relativo — **resolvida (rev 2)**

### Histórico de Revisões
| Rev | Data | Nota | Delta | Motivo |
|-----|------|------|-------|--------|
| 1 | 2026-04-13 14:30 | 5.8/10 | — | Primeira revisão |
| 2 | 2026-04-13 16:00 | 6.7/10 | +0.9 | Corrigidos 3 de 6 problemas |
```

### Regras de Persistência

1. **Primeiro review da feature**: criar `review.md` com header + resumo executivo + seção da task
2. **Nova task**: adicionar seção ao arquivo existente, atualizar resumo executivo
3. **Re-review da mesma task**: atualizar a seção in-place, incrementar número da revisão, adicionar entrada no histórico de revisões, atualizar resumo executivo
4. **Resumo executivo**: sempre refletir a nota mais recente de cada task
5. **Tasks não revisadas**: listar no resumo como `PENDENTE` com nota `—`

### Seção "Ações Requeridas"

Cada review DEVE ter uma seção `Ações Requeridas` que serve de **contrato entre reviewer e implementador**:

- Listar ações numeradas e objetivas
- Cada ação referencia a dimensão `[Dx]` e o problema específico
- Cada ação tem um campo de status: **pendente** ou **resolvida (rev N)**
- Quando todas as ações são resolvidas, o re-review atualiza os status e reavalia a nota
- **Agentes implementadores** devem ler esta seção antes de continuar a trabalhar na task

### Status no Resumo Executivo

A coluna `Status` no resumo executivo reflete o estado da task no fluxo de execução:

| Status | Significado |
|--------|-------------|
| `PENDENTE` | Task ainda não foi revisada |
| `APROVADO` | Veredicto APROVADO — task concluída, próximas tasks podem avançar |
| `BLOQUEADO` | Veredicto RESSALVAS ou REPROVADO — ações requeridas pendentes impedem avanço |

### 6. Task sem Testes

Se a task não exige testes (coluna `Tests: none`), a dimensão D5 deve ser avaliada como N/A e **excluída do cálculo** da nota geral — redistribuir o peso proporcionalmente entre as demais.

### 7. Task com Múltiplos Arquivos

Se a task toca muitos arquivos (ex: T14 — wiring), avaliar a coerência do conjunto, não arquivo a arquivo. O comentário D2 deve indicar quais itens do done-when passaram/falharam.

## Veredicto

**Cálculo da nota geral**: média ponderada usando os pesos das dimensões.

| Veredicto | Critério |
|-----------|----------|
| **APROVADO** | Nota geral >= 7.0 e nenhuma dimensão < 5.0 |
| **APROVADO COM RESSALVAS** | Nota geral >= 5.5 ou alguma dimensão entre 4.0-4.9 |
| **REPROVADO** | Nota geral < 5.5 ou qualquer dimensão < 4.0 |

## Protocolo de Bloqueio (Quality Gate)

O scorecard funciona como **quality gate obrigatório** no fluxo de execução do TLC. O veredicto determina se a task pode avançar:

| Veredicto | Ação | Status no Resumo |
|-----------|------|------------------|
| **APROVADO** (>= 7.0, nenhuma D < 5.0) | Task marcada como `Done`. Próximas tasks podem iniciar. | `APROVADO` |
| **APROVADO COM RESSALVAS** (>= 5.5 ou D entre 4.0-4.9) | **BLOQUEIA**. Agente implementador deve resolver todas as ações requeridas marcadas como **pendente**. Após correção: re-gate, re-commit, re-review. | `BLOQUEADO` |
| **REPROVADO** (< 5.5 ou qualquer D < 4.0) | **BLOQUEIA**. Retrabalho da task inteira. Agente implementador deve refazer a implementação e submeter novo review. | `BLOQUEADO` |

**Regras de bloqueio**:

1. Uma task `BLOQUEADO` impede que qualquer task dependente inicie
2. O agente implementador ao receber uma task DEVE verificar se tasks dependentes estão `APROVADO`
3. O ciclo de correção para RESSALVAS: corrigir ações → re-gate check → novo commit → re-review
4. O ciclo de correção para REPROVADO: retrabalhar task → gate check → commit → novo review
5. Somente após veredicto `APROVADO` a task é marcada como `Done` no `tasks.md`

## Regras

1. **Nunca inventar código** — avaliar apenas o que existe nos arquivos
2. **Ser objetivo** — notas baseadas em evidências, não em impressões
3. **Citar linhas** — referenciar arquivo:linha ao apontar problemas
4. **Comparar com padrão** — quando `Reuses` indica um padrão, comparar estruturalmente
5. **Gate real** — se possível, rodar o gate check da task e reportar o resultado
6. **Persistir sempre** — toda avaliação DEVE ser gravada em `review.md`, nunca apenas impressa
7. **Preservar histórico** — nunca apagar reviews anteriores de outras tasks

## Protocolo de Conferência entre Agentes

### Agente Implementador

1. **Antes de iniciar uma task**: ler `.specs/features/<feature>/review.md`
2. Checar o **Resumo Executivo** — verificar que todas as tasks dependentes têm Status `APROVADO`
3. Se alguma dependência está `BLOQUEADO` ou `PENDENTE`: **não iniciar** a task
4. Se a task atual já foi revisada e está `BLOQUEADO`: ir à seção da task, ler **Ações Requeridas**, resolver todos os itens **pendente**
5. Após resolver: re-gate check, novo commit, aguardar re-review

### Agente Reviewer

1. Após o commit de uma task, executar avaliação das 6 dimensões
2. Persistir scorecard em `review.md` seguindo as regras de persistência
3. Atualizar o Status no Resumo Executivo conforme o veredicto
4. Se re-review: atualizar status das ações requeridas para **resolvida (rev N)** quando aplicável

### Agente Orquestrador

1. Usar o **Resumo Executivo** para decidir se a fase pode avançar
2. Uma fase só avança quando **todas** as tasks da fase estão com Status `APROVADO`
3. Se alguma task está `BLOQUEADO`: direcionar o agente implementador para resolver

## Critérios de Referência

Para critérios detalhados por nota em cada dimensão, consultar [rubric.md](rubric.md).

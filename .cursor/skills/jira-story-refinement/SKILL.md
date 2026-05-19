---
name: jira-story-refinement
description: >-
  Performs full technical refinement of Jira user stories for the numen-mro
  project. Reads the Jira card via MCP Atlassian, analyzes existing CDS entities,
  backend (SAP CAP + Clean Architecture) and frontend (React + MUI) code,
  identifies gaps between functional and technical spec, asks the user about
  decisions when needed, produces Sections 5 (APIs), 7 (Backend), 8 (Frontend)
  and 9 (BDD) and updates the card. Use when asked to refine, detail, or review
  a Jira story technically, or when asked to "fazer o refinamento tecnico",
  "detalhar o card", "preencher as secoes tecnicas", or "revisar a historia".
---

# Jira Story Refinement — numen-mro

> **Regras de qualidade, formato das Secoes 5/7/8/9 e restricoes de output:**
> Leia `.cursor/rules/jira/refinement-quality.mdc` antes de qualquer acao.
>
> **Template de card e convencoes de linguagem:**
> Leia `.cursor/rules/jira/card-template.mdc` antes de qualquer acao.

---

## Fase 1: Carga de contexto

Execute em **dois batches paralelos**. Nao inicie o Batch B antes do Batch A terminar (o card e necessario para saber quais arquivos sao relevantes).

### Batch A — Executar simultaneamente:
```
1. getJiraIssue(cloudId: "b2rise.atlassian.net", issueIdOrKey: "<KEY>", responseContentFormat: "markdown")
   (Se o usuario passar multiplos cards, ler todos em paralelo)
2. mcps/user-atlassian/tools/editJiraIssue.json
3. mcps/user-cap-mcp-production/tools/cap_create_action.json
4. mcps/user-cap-mcp-production/tools/cap_create_function.json
5. mcps/user-cap-mcp-production/tools/cap_create_entity_event.json
6. mcps/user-cap-mcp-production/tools/cap_scaffold_entity.json
7. mcps/user-react-mcp-production/tools/react_scaffold_app.json
```

### Batch B — Executar simultaneamente (apos Batch A):
```
Grupo Backend (paralelo entre si):
  - db/models/                                    (entidades CDS relevantes para a historia)
  - mro-application-service/src/domain/models/
  - mro-application-service/src/domain/repositories/
  - mro-application-service/src/application/use-cases/
  - .cap-mcp.json

Grupo Frontend (paralelo entre si e com Grupo Backend):
  - ../numen-mro-frontend/mro-app/src/app.tsx
  - ../numen-mro-frontend/mro-app/src/services/
  - ../numen-mro-frontend/mro-app/src/stores/
  - ../numen-mro-frontend/mro-app/src/types/
  - ../numen-mro-frontend/mro-app/src/i18n/pt-br.json

Skill de arquitetura (paralelo com Backend e Frontend):
  - .cursor/skills/cap-clean-architecture/SKILL.md
```

Apos o Batch B terminar, confirmar ao usuario:
> *"Leitura concluida. Tenho entendimento pleno. Pode prosseguir."*

---

## Fase 2: Deteccao de escopo

Baseado no card e no codigo lido no Batch B, inferir o escopo conforme `.cursor/rules/jira/card-template.mdc` (secao "Prefixos de escopo").

**Se o escopo for claro** (pelo menos 2 sinais na mesma direcao):
```
> Identifiquei que esta historia e de [Backend | Frontend | FullStack]
> com base no conteudo do card e no codigo existente.
> Vou detalhar: [Secoes 5 e 7 | Secao 8 | Secoes 5, 7 e 8] + Secao 9 (BDD).
> Confirma?
```

**Se o escopo for ambiguo**, usar `AskQuestion`:
```json
{
  "questions": [{
    "id": "scope",
    "prompt": "Esta historia envolve trabalho de:",
    "allow_multiple": false,
    "options": [
      { "id": "backend",   "label": "Backend apenas (CAP, entidades, use cases, API)" },
      { "id": "frontend",  "label": "Frontend apenas (tela, componentes, UX)" },
      { "id": "fullstack", "label": "FullStack (Backend + Frontend)" }
    ]
  }]
}
```

O escopo confirmado determina quais secoes serao produzidas:
- `backend`   → Secoes 5, 7 e 9
- `frontend`  → Secoes 8 e 9
- `fullstack` → Secoes 5, 7, 8 e 9

---

## Fase 3: Identificacao de gaps e impacto

### 3.1 Identificacao de gaps funcionais

Comparar os requisitos funcionais do card (Secoes 1–4 e 6) com o modelo existente. Procurar:
- Campos descritos no card que nao existem em nenhuma entidade CDS
- Entidades ou codelists referenciados mas ausentes de `db/models/`
- Valores de enum mencionados mas ausentes nos codelists existentes
- Regras de negocio que conflitam com constraints existentes (`not null`, associacoes, etc.)
- CAP actions/functions/entity events necessarios mas nao scaffoldados
- Paginas/rotas frontend descritas mas ausentes de `app.tsx`

Se algum gap requer decisao do PO ou Funcional, surfacar **antes** de produzir a spec:

```
> **Gap P1 — [titulo curto]:** [descricao do conflito + opcoes possiveis, marcando a recomendada com ✔]
> **Gap P2 — [titulo curto]:** [descricao + opcoes]
```

Aguardar confirmacao antes de detalhar secoes que dependem de gaps nao resolvidos.
Se os gaps forem puramente tecnicos (sem impacto de produto), resolver e documentar a decisao.

---

### 3.2 Analise de estruturas novas

Identificar se a historia requer **capacidades que nao existem no projeto atual** (nao e campo faltante — e uma nova preocupacao arquitetural):

Exemplos: upload de arquivo, email/SMS/push, jobs async, integracoes externas novas, novas entidades com FK em cascata, novos scopes/roles de seguranca, WebSocket/SSE, operacoes batch com transacoes complexas.

Para cada estrutura nova:
1. **O que precisa ser criado** — infra, entidades, servicos, mudancas de config (`mta.yaml`, `xs-security.json`)
2. **O que e afetado** — entidades que ganham campos, use cases que mudam, componentes frontend que adaptam
3. **Riscos cross-cutting** — isolamento multi-tenant, performance, seguranca, consistencia transacional
4. **O que o card nao esclarece** — pontos que bloqueariam a implementacao

Apresentar ao usuario **antes** de produzir as secoes tecnicas:

```
> **Estrutura nova — [nome curto]:**
> Esta historia requer [descricao], que nao existe no projeto atual.
>
> **Impactos no projeto:**
> - [impacto 1]
> - [impacto 2]
>
> **O que a historia ainda nao esclarece:**
> - [ponto 1]
>
> Como deseja proceder?
> - Continuar o refinamento com o escopo atual, documentando os pontos em aberto ✔
> - Complementar o card com as informacoes faltantes antes de detalhar
> - Remover esta estrutura do escopo desta historia
```

Aguardar decisao antes de prosseguir para a Fase 4.

---

## Fase 4: Produzir a Secao 5 (APIs / Endpoints)

(Executar somente se escopo = backend ou fullstack)

Escrever o contrato externo de cada operacao conforme `.cursor/rules/jira/refinement-quality.mdc` (secao "Secao 5 — APIs / Endpoints").

Apresentar no chat e aguardar aprovacao — ou prosseguir diretamente se o usuario pediu "atualiza o card" / "pode atualizar".

---

## Fase 5: Produzir as Secoes 7 e/ou 8 (Detalhes Tecnicos)

Escrever as secoes pertinentes ao escopo confirmado na Fase 2, seguindo `.cursor/rules/jira/refinement-quality.mdc`:

- **Secao 7 (Backend):** artefatos Clean Architecture, fluxo do use case, testes — somente se escopo = backend ou fullstack
- **Secao 8 (Frontend):** servicos, componentes, tipos, UX, i18n — somente se escopo = frontend ou fullstack

Apresentar no chat e aguardar aprovacao antes de prosseguir para a Fase 6.

---

## Fase 6: Gerar a Secao 9 (Criterios de Aceite BDD)

Executar **apos aprovacao das Secoes 5, 7 e/ou 8**.

Com base nos artefatos e fluxos definidos nas secoes aprovadas, produzir os cenarios BDD seguindo as regras de `.cursor/rules/jira/refinement-quality.mdc` (secao "Regras de qualidade da Secao 9").

**Para cada CAP Action / Function / Entity Event / operacao OData identificada**, gerar:
- Ao menos 1 `Scenario` de caminho feliz (sucesso)
- Ao menos 1 `Scenario: NAO...` cobrindo o caso em que o sistema nao deve agir ou deve rejeitar
- `Scenario` adicionais para bordas relevantes identificadas nas regras especificas

Apresentar os cenarios BDD no chat para revisao antes de gravar, a menos que o usuario tenha dito "atualiza direto".

---

## Fase 7: Atualizar o card no Jira (Secoes 5, 7, 8 e 9)

```json
{
  "cloudId": "b2rise.atlassian.net",
  "issueIdOrKey": "VPMC-XX",
  "fields": {
    "description": "<descricao completa do card com Secoes 5, 7, 8 e 9 substituidas ou adicionadas>"
  },
  "contentFormat": "markdown"
}
```

Regras ao atualizar:
- Preservar secoes 1–4, 6, 10 e 11 intactas
- Substituir Secoes 5, 7, 8 e 9 (ou adiciona-las se ausentes)
- Omitir Secao 7 se escopo for `[FE]`; omitir Secoes 5 e 7 se escopo for `[FE]`; omitir Secao 8 se escopo for `[BE]`
- Nunca remover cenarios BDD ja existentes na Secao 9 — apenas complementar
- Se multiplos cards, processar um por vez para evitar erros
- Se as secoes tecnicas incluirem estruturas novas (Fase 3.2), enriquecer o card conforme `.cursor/rules/jira/refinement-quality.mdc` (secao "Enriquecimento do card em casos de estrutura nova")

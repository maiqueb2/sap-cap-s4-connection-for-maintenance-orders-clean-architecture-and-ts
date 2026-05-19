---
name: jira-subtasks
description: >-
  Cria subtasks no JIRA como filhas de uma tarefa pai. Use quando o usuário
  pedir para criar subtasks, quebrar uma tarefa em subtarefas, ou organizar
  trabalho backend/frontend no JIRA. Aplica prefixos [BACKEND] e [FRONTEND]
  automaticamente.
---

# Criar Subtasks no JIRA

## Configuracao do Projeto

| Campo | Valor |
|-------|-------|
| Site | `b2rise.atlassian.net` |
| Projeto | `VPMC` |
| Issue Type | `Sub-task` |

---

## Workflow

### Passo 0: Verificar Secoes 7 e 8 do card pai

Antes de sugerir subtasks, verificar se o card pai ja tem as **Secoes 7 (DETALHES TECNICOS — BACKEND)** e **8 (DETALHES TECNICOS — FRONTEND)** preenchidas pela skill `jira-story-refinement`.

**Se as Secoes 7 e/ou 8 estiverem preenchidas:**
- Agrupar os artefatos da Secao 7 em **no maximo 5 subtasks [BACKEND]** por concern logico — nunca uma subtask por arquivo ou por artefato
- Agrupar os artefatos da Secao 8 em **no maximo 5 subtasks [FRONTEND]** por concern logico
- O titulo de cada subtask deve nomear o conjunto de artefatos agrupados (ex: "CAP Function + Use Case + Repositorio + Testes")
- Subtasks atomicas por arquivo sao proibidas — cada subtask deve representar uma entrega logicamente coesa e que pode ser revisada como unidade

**Regra de agrupamento [BACKEND] — concerns logicos:**
- Concern de feature: CAP Action/Function + domain model + repositorio + use case + controller + factories + rota + i18n + testes

**Regra de agrupamento [FRONTEND] — concerns logicos:**
- Concern de integracao: tipos + servico de API
- Concern de tela: pagina + componentes + UX + i18n

**Restricao obrigatoria — criacao de entidades CDS:**
- Criacao de entidades CDS (arquivos `.cds` em `db/models/`) **nunca e escopo de subtask de uma historia de feature**
- Se a Secao 7 mencionar criacao de entidades, ignorar esse artefato e alertar o usuario antes de criar as subtasks:
  > "As entidades CDS mencionadas na Secao 7 devem ser tratadas em uma historia de schema dedicada (ex: H00 — Entidades CDS do modulo). Vou gerar as subtasks sem esse escopo."
- As subtasks de backend assumem que as entidades ja existem em `db/models/`

**Se as Secoes 7 e 8 estiverem vazias ou com apenas o placeholder:**
- Sugerir subtasks com base no titulo e nas secoes 1–6 do card
- Avisar o usuario que o refinamento tecnico ainda nao foi feito — as subtasks podem ser imprecisas

---

### Passo 1: Identificar a tarefa pai

Se o usuario nao informou o ID, usar `AskQuestion` para perguntar (ex: `VPMC-33`).
Se ja informou na mensagem, pular esta etapa.

---

### Passo 2: Buscar a tarefa pai

```
getJiraIssue:
  cloudId: "b2rise.atlassian.net"
  issueIdOrKey: "<ID informado>"
  responseContentFormat: "markdown"
```

Extrair:
- `summary` — titulo da tarefa pai
- `key` — chave da issue (ex: `VPMC-33`)
- Conteudo das Secoes 7 e 8 (se existirem) — conforme Passo 0

---

### Passo 3: Definir as subtasks com o usuario

Apresentar as subtasks planejadas para validacao antes de criar. Para cada subtask, mostrar o `summary` **e** um preview da `description` com o conteudo que sera gravado no Jira.

```
**[BACKEND]**

Summary: [BACKEND] Descricao macro da subtask
Description (preview):
  Regras especificas: [extraido da Secao 7]
  Fluxo do use case: [passos numerados extraidos da Secao 7]
  Repositorio — assinatura: [assinatura completa extraida da Secao 7]
  Testes — cenarios: [nomes dos cenarios extraidos da Secao 7]
  i18n: [chaves com valores en/pt/es extraidos da Secao 7]

**[FRONTEND]**

Summary: [FRONTEND] Descricao macro da subtask
Description (preview):
  [interfaces TypeScript / assinatura de funcao / chaves i18n / UX behaviors extraidos da Secao 8]
```

Aguardar confirmacao do usuario antes de prosseguir.

---

### Passo 4: Criar as subtasks

Criar **uma por vez** (sequencial) para evitar rate limit na API do Jira.

Cada subtask deve ser criada com `summary` **e** `description`. A description e construida extraindo e transcrevendo diretamente o conteudo das Secoes 7 e 8 do card pai — nunca reescrevendo com linguagem generica o que ja esta escrito com precisao no card.

```
createJiraIssue:
  cloudId: "b2rise.atlassian.net"
  projectKey: "VPMC"
  issueTypeName: "Sub-task"
  summary: "[BACKEND] Descricao macro da subtask"
  description: "<conteudo extraido conforme regras abaixo>"
  parent: "<KEY da tarefa pai>"
  contentFormat: "markdown"
```

**Regra central — description autocontida:**
A description deve ser autocontida: um desenvolvedor consegue implementar a subtask lendo apenas ela, sem precisar abrir o card pai.

**O que extrair da Secao 7 para subtasks [BACKEND]:**
- **Regras especificas do use case** — copiar os bullets de "Regras especificas" da Secao 7 (ex: "Filtrar sempre por tenantId", "LIKE '%name%'", "incluir inativos")
- **Fluxo do use case** — copiar os passos numerados de "Fluxo do use case" da Secao 7
- **Assinatura do repositorio** — incluir a assinatura completa do metodo com tipos de entrada e retorno (ex: `findAll(tenantId: string, filters: XxxFilters, top: number, skip: number): Promise<{ items: XxxRow[]; total: number }>`)
- **Artefatos Clean Architecture** — listar os caminhos de arquivo exatos (domain/repositories/, application/use-cases/, etc.) com o que deve ser criado em cada um
- **Cenarios de teste** — copiar os nomes dos cenarios listados em "Cenarios de sucesso" e "Cenarios de erro de sistema/validacao" da Secao 7
- **i18n** — copiar as chaves com os valores nos 3 idiomas (en/pt/es) da Secao 7

**O que extrair da Secao 8 para subtasks [FRONTEND] de integracao (tipos + API):**
- **Interfaces TypeScript** — transcrever os blocos de codigo ou campos das interfaces definidas na Secao 8
- **Assinatura da funcao de API** — incluir assinatura completa com tipos de entrada e retorno
- **Endpoint exato** — informar a chamada exata ao apiService (ex: `apiService.callFunction('getPunchoutSuppliers', { name, top, skip })`)

**O que extrair da Secao 8 para subtasks [FRONTEND] de tela (pagina + UX + i18n):**
- **Componentes e layout** — listar os componentes MUI utilizados e o comportamento de cada estado (loading, vazio, erro)
- **Comportamentos UX especificos** — copiar os bullets de "Comportamentos de UX" da Secao 8 (ex: "Debounce de 300ms", "page size padrao 20", "navigate('/rota/' + row.id)")
- **Rota e protecao** — path exato da rota + moduleId do ProtectedRoute
- **Chaves i18n** — listar todas as chaves do namespace com os valores PT/EN/ES

**Regras adicionais:**
- Nao repetir artefatos entre subtasks do mesmo card
- Nao incluir entidades CDS (`db/models/`) — ver restricao do Passo 0
- Nao reescrever com linguagem generica o que ja esta escrito com precisao no card — extrair e transcrever

Se uma criacao falhar: informar qual falhou e tentar novamente antes de continuar.

---

### Passo 5: Confirmar resultado

Apos criar todas, listar as subtasks criadas com seus IDs:

```
VPMC-40 — [BACKEND] Descricao
VPMC-41 — [BACKEND] Descricao
VPMC-42 — [FRONTEND] Descricao
```

---

## Convencao de Prefixos

| Prefixo | Quando usar |
|---------|-------------|
| `[BACKEND]` | CDS, repositorios, domain models, use cases, controllers, factories, testes backend, i18n backend |
| `[FRONTEND]` | Componentes, paginas, servicos, stores, hooks, tipos, i18n frontend, testes frontend |

Se uma subtask envolve ambas as camadas, quebrar em duas subtasks separadas — uma para cada prefixo.

---

## Exemplo — Card com Secoes 7 e 8 preenchidas

Tarefa pai: `VPMC-344 — [FS] H01 — Worklist de Fornecedores Punchout (Administracao)`
Secoes 7 e 8 refinadas. Entidades CDS em historia de schema separada.

---

**Summary:** `[BACKEND] CAP Function getPunchoutSuppliers + PunchoutSupplierModel + PunchoutSupplierRepository + use case + controller + factories + rota CDS + i18n + testes`

**Description:**
```
## Regras especificas (Secao 7)
- Filtrar sempre por tenantId (isolamento multi-tenant estrito)
- O filtro name e case-insensitive aplicado como LIKE '%name%'
- Fornecedores inativos (isActive = false) sao incluidos na listagem do admin
- Ordenacao padrao: sortOrder ASC, depois name ASC
- mappingCount conta apenas PunchoutOciMappings com isDeleted = false

## Fluxo do use case (Secao 7)
1. Controller extrai tenantId do JWT
2. Use case chama punchoutSupplierRepo.findAll(tenantId, { name }, top, skip)
3. Mapeia cada row para GetPunchoutSuppliersUseCase.SupplierItemResult
4. Retorna right({ items, total, top, skip })
5. Em caso de excecao inesperada: left(this.handleError(error))

## Artefatos Clean Architecture
- PunchoutSupplierModel: domain/models/punchout-supplier.ts — from(), validate(), toObject()
  Props: id, tenantId, name, supplierId, isMappingActive, isActive, sortOrder, contractCount, mappingCount
- PunchoutSupplierRepository:
  - Interface: domain/repositories/punchout-suppliers.ts
  - Impl: infrastructure/persistence/repositories/punchout-suppliers.ts
  - Factory: main/factories/repositories/punchout-suppliers.ts
  - Metodo: findAll(tenantId: string, filters: PunchoutSupplierFilters, top: number, skip: number): Promise<{ items: PunchoutSupplierRow[]; total: number }>
- GetPunchoutSuppliersUseCase:
  - Interface: domain/use-cases/functions/get-punchout-suppliers.ts
  - Implementacao: application/use-cases/functions/get-punchout-suppliers.ts
  - Factory: main/factories/use-cases/functions/get-punchout-suppliers.ts
- GetPunchoutSuppliersController:
  - Controller: presentation/controllers/functions/get-punchout-suppliers.ts
  - Factory: main/factories/controllers/functions/get-punchout-suppliers.ts
- CDS types: db/types/punchout.cds com GetPunchoutSuppliersResult e PunchoutSupplierItem
- Rota CDS: projecoes PunchoutSuppliers, PunchoutSupplierContracts, PunchoutOciMappings + function getPunchoutSuppliers(name, top, skip) em main/routes/index.cds
- Handler: registrar getPunchoutSuppliers em registerCustomOperations (main/routes/index.ts)

## i18n (3 .properties)
- punchoutSuppliers.loadError
  - en: "Failed to load punchout suppliers"
  - pt: "Erro ao carregar fornecedores punchout"
  - es: "Error al cargar proveedores punchout"

## Testes (test/unit/application/use-cases/functions/get-punchout-suppliers/)
Arquivos: stubs/punchout-supplier-repository-stub.ts, stubs/index.ts, shared-helpers.ts,
  success-cases.test.ts, system-error-cases.test.ts, scenarios-overview.md

Cenarios de sucesso:
- Deve retornar lista paginada com total e items quando existem fornecedores no tenant
- Deve retornar { items: [], total: 0 } quando nenhum fornecedor esta cadastrado
- Deve filtrar por nome quando o parametro name e informado
- Deve incluir fornecedores inativos junto com os ativos na listagem
- Deve ordenar por sortOrder ASC e depois name ASC

Cenarios de erro de sistema:
- Deve retornar left(ServerError) quando o repositorio lancar excecao inesperada
```

---

**Summary:** `[FRONTEND] Tipos + servico API (punchout-api.ts)`

**Description:**
```
## Tipos (src/types/punchout.ts)
export interface PunchoutSupplierItem {
    id: number;
    name: string;
    supplierId: string | null;
    contractCount: number;
    mappingCount: number;
    isMappingActive: boolean;
    isActive: boolean;
    sortOrder: number;
}
export interface PunchoutSupplierFilters { name?: string; skip?: number; top?: number; }
export interface GetPunchoutSuppliersResult { items: PunchoutSupplierItem[]; total: number; top: number; skip: number; }

## Servico API (src/services/punchout-api.ts)
export async function getPunchoutSuppliers(
    params: PunchoutSupplierFilters,
): Promise<PaginatedResponse<PunchoutSupplierItem>> {
    const result = await apiService.callFunction<GetPunchoutSuppliersResult>(
        'getPunchoutSuppliers',
        { name: params.name, top: params.top ?? 20, skip: params.skip ?? 0 },
    );
    return { data: result.items, total: result.total };
}
```

---

**Summary:** `[FRONTEND] Pagina PunchoutSupplierListPage + rota app.tsx + i18n (3 idiomas)`

**Description:**
```
## Pagina (src/pages/punchout/punchout-supplier-list.tsx)
Componentes MUI:
- TextField (busca por nome, debounce 300ms)
- DataGrid com colunas: Nome, Codigo (supplierId), Contratos, Mapeamentos OCI, Status (chip)
- TablePagination (page size padrao 20)
- Skeleton nas linhas durante loading
- EmptyState com t('punchout.suppliers.emptyState')
- Alert severity="error" com mensagem do backend em caso de erro

## Comportamentos UX (Secao 8)
- Debounce de 300ms no campo de busca — dispara nova chamada getPunchoutSuppliers com name preenchido
- Troca de pagina chama getPunchoutSuppliers com novo skip
- Linha clicavel: navigate('/punchout/suppliers/' + row.id)

## Rota (app.tsx)
const PunchoutSupplierListPage = lazy(() =>
    import('@/pages/punchout/punchout-supplier-list').then((m) => ({ default: m.PunchoutSupplierListPage }))
);
<Route path="/punchout/suppliers" element={<ProtectedRoute moduleId="punchout.suppliers"><PunchoutSupplierListPage /></ProtectedRoute>} />

## i18n (src/i18n/pt-br.json + en.json + es.json)
Namespace punchout.suppliers:
- title:             PT "Fornecedores Punchout"     | EN "Punchout Suppliers"    | ES "Proveedores Punchout"
- searchPlaceholder: PT "Buscar por nome..."         | EN "Search by name..."     | ES "Buscar por nombre..."
- columns.name:      PT "Fornecedor"                | EN "Supplier"              | ES "Proveedor"
- columns.supplierId:PT "Codigo"                    | EN "Code"                  | ES "Codigo"
- columns.contractCount: PT "Contratos"             | EN "Contracts"             | ES "Contratos"
- columns.mappingCount:  PT "Mapeamentos OCI"        | EN "OCI Mappings"          | ES "Asignaciones OCI"
- columns.status:    PT "Status"                    | EN "Status"                | ES "Estado"
- status.active:     PT "Ativo"                     | EN "Active"                | ES "Activo"
- status.inactive:   PT "Inativo"                   | EN "Inactive"              | ES "Inactivo"
- emptyState:        PT "Nenhum fornecedor punchout cadastrado." | EN "No punchout suppliers registered." | ES "No hay proveedores punchout registrados."
- loadError:         PT "Erro ao carregar fornecedores punchout." | EN "Failed to load punchout suppliers." | ES "Error al cargar proveedores punchout."
```

---

**Referencia de projeto real (VPMC-248 — H05 Listagem de Listas de Preco):**
```
[BACKEND] CAP function getPriceLists + Domain models + enums + repositories
[FRONTEND] Substituir mock fetchPriceLists por chamada real
[FRONTEND] Ajustar labels e ordenacao colunar na listagem
```

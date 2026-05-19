# MBRF Conecta — Glossário de Domínio

## Negócio

| Termo | Definição |
|-------|-----------|
| **MBRF** | Museu do Banco de Redesconto do Brasil |
| **Regra** | Definição de negócio que governa o comportamento do sistema ou de um processo |
| **Tenant** | Empresa ou unidade organizacional que usa a plataforma (isolamento por `tenantId`) |

## SAP / BTP

| Termo | Definição |
|-------|-----------|
| **BTP** | SAP Business Technology Platform — plataforma cloud SAP |
| **CF** | Cloud Foundry — runtime de containers no BTP |
| **XSUAA** | Extended Services for User Account and Authentication — OAuth2/JWT SAP |
| **MTA** | Multi-Target Application — pacote de deploy unificado no SAP BTP |
| **Approuter** | Serviço SAP que roteia requests, gerencia sessão XSUAA e serve o frontend |

## Técnico

| Termo | Definição |
|-------|-----------|
| **CAP** | SAP Cloud Application Programming Model — framework Node.js/Java da SAP |
| **CDS** | Core Data Services — linguagem de modelagem do CAP |
| **Either** | Padrão funcional: `Left<Error>` para falha, `Right<T>` para sucesso |
| **Domain Model** | Objeto de domínio rico com construtor privado, `from()`, `validate()` e `toInsertObject()` |
| **Use Case** | Unidade de lógica de negócio que orquestra repositórios e domain models |
| **Repository** | Interface de acesso a dados; retorna domain models, sem lógica de negócio |
| **Factory** | Função que constrói um controller ou use case com todas as suas dependências injetadas |
| **BaseUseCaseImpl** | Classe base de use case com tratamento de erro centralizado via `handleError()` |
| **BaseController** | Classe base de controller com métodos `success()` e `error()` padronizados |

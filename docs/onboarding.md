# MBRF Conecta — Onboarding para Agentes e Desenvolvedores

## Contexto de Negócio

MBRF Conecta é uma plataforma de conectividade da MBRF construída sobre SAP BTP.
Centraliza regras de negócio e integrações entre sistemas internos.

## Configuração de Desenvolvimento

```bash
# Clonar o repositório
git clone <repo-url>
cd mbrf-conecta

# Backend — rules-service
cd backend/rules-service
yarn
yarn dev          # sobe localmente na porta 4004 com SQLite in-memory
```

## Variáveis de Ambiente

O arquivo `backend/rules-service/default-env.json` (não commitado) é necessário em produção/staging com:
- `VCAP_SERVICES`: credenciais HANA Cloud, XSUAA
- `CDS_REQUIRES_DB_CREDENTIALS`: configuração de conexão HANA

Em desenvolvimento local (`NODE_ENV=dev`) o SQLite in-memory é usado automaticamente.

## Checklist do Primeiro Dia

- [ ] Ler `docs/architecture/overview.md`
- [ ] Ler `docs/architecture/backend.md`
- [ ] Ler `docs/domain-glossary.md`
- [ ] Ler `backend/AGENTS.md` (regras e checklist de implementação)
- [ ] Ler `.cursor/skills/cap-clean-architecture/SKILL.md`
- [ ] Ler `.cursor/rules/` (regras de coding standards e either-error-handling)
- [ ] Executar testes: `cd backend/rules-service && yarn test:coverage`
- [ ] Executar lint: `cd backend/rules-service && yarn lint`
- [ ] Subir dev server: `cd backend/rules-service && yarn dev`

## Fluxo de Trabalho

1. Criar branch `feature/<nome>` a partir de `development`
2. Implementar seguindo o checklist em `backend/AGENTS.md`
3. Abrir PR para `quality` usando o template em `.github/pull_request_template.md`
4. Após aprovação, o `git-flow-action` faz merge automático para `main`

## Adicionando um Novo Microsserviço

1. Declarar o serviço no `backend/.cap-mcp.json` (campo `services`)
2. Rodar `cap_scaffold_service` via MCP `user-cap-mcp-production`
3. Adicionar scripts de lint/test no `backend/package.json`
4. Declarar o módulo no `backend/mta.yaml`
5. Documentar o serviço em `docs/architecture/backend.md` e `backend/AGENTS.md`

---
name: jira-card-standardization
description: >-
  Creates or updates Jira cards (issues) for the numen-mro project following the
  team's standard template. Ensures all required sections (1-11) are present,
  properly structured, and complete. Use when creating new Jira cards, when asked
  to "padronizar", "criar", "atualizar" or "revisar o formato" of a Jira card,
  when a story is missing required sections, or when a PO/Functional delivers a
  story that needs to be formatted before technical refinement.
---

# Jira Card Standardization — numen-mro

> **Regras de template, formato, prefixos de escopo e convencoes de linguagem:**
> Leia `.cursor/rules/jira/card-template.mdc` antes de qualquer acao.

---

## Fase 1: Carga de contexto (paralela)

Execute **simultaneamente** — nao em cascata:

```
Paralelo:
  A) Se atualizando card existente: getJiraIssue(cloudId: "b2rise.atlassian.net", issueIdOrKey: "<KEY>", responseContentFormat: "markdown")
  B) Ler descritores MCP:
       - mcps/user-atlassian/tools/createJiraIssue.json
       - mcps/user-atlassian/tools/editJiraIssue.json
       - mcps/user-atlassian/tools/getJiraIssue.json
```

Nao comece a analise antes de ter o resultado de ambos.

---

## Fase 2: Deteccao de escopo

Baseado no conteudo do card ou nas informacoes fornecidas pelo usuario, inferir o escopo conforme definido em `.cursor/rules/jira/card-template.mdc` (secao "Prefixos de escopo").

**Se o escopo for claro** (pelo menos 2 sinais na mesma direcao):
```
> Identifiquei que este card e de [Backend | Frontend | FullStack].
> O summary sera prefixado com [[BE] | [FE] | [FS]]. Confirma?
```
Aguardar confirmacao antes de redigir.

**Se o escopo for ambiguo**, usar `AskQuestion`:
```json
{
  "questions": [{
    "id": "scope",
    "prompt": "Este card e de qual escopo?",
    "allow_multiple": false,
    "options": [
      { "id": "backend",   "label": "[BE] Backend apenas (CAP, entidades, use cases, API)" },
      { "id": "frontend",  "label": "[FE] Frontend apenas (tela, componentes, UX)" },
      { "id": "fullstack", "label": "[FS] FullStack (Backend + Frontend)" }
    ]
  }]
}
```

---

## Fase 3: Pergunta sobre schema de dados (Secao 4)

Antes de redigir, perguntar via `AskQuestion`:

```json
{
  "questions": [{
    "id": "schema",
    "prompt": "Qual documentacao de schema usar para esta historia?",
    "allow_multiple": false,
    "options": [
      { "id": "default", "label": "Documentacao padrao do projeto (SCHEMA-V2-06-punchout.txt)" },
      { "id": "other",   "label": "Outro link (informe a URL apos confirmar)" },
      { "id": "tbd",     "label": "A definir (preencher depois)" }
    ]
  }]
}
```

- Se "Documentacao padrao": usar `https://github.com/VAEES/vale-mro-prototyping/blob/cuka/SCHEMA-V2-06-punchout.txt`
- Se "Outro link": aguardar o usuario digitar a URL antes de continuar
- Se "A definir": inserir `[A definir — link para documentacao de schema]`

---

## Fase 4: Identificacao de lacunas

Comparar o conteudo disponivel com o template de `.cursor/rules/jira/card-template.mdc`:
- Secoes ausentes
- Secoes mal formatadas (AC sem checkbox, RN sem numeracao, HU fora do formato)
- Secoes com conteudo generico que pode ser especificado

Se houver informacao insuficiente para preencher as secoes obrigatorias (1, 2, 3, 6), perguntar **em uma unica mensagem agrupada**:

```
Para preencher o card corretamente, preciso de algumas informacoes:

1. **Contexto:** Qual a situacao atual e por que esse trabalho importa?
2. **Persona:** Quem sera o usuario e qual o papel/contexto de uso?
3. **Detalhes funcionais:** Quais os principais comportamentos e criterios de aceite?
4. **Regras de negocio:** Ha regras ou restricoes especificas?
5. **Dependencias:** Ha prerequisitos externos? (Se nao, informar "Nenhuma")
```

Nao criar nem atualizar o card antes de ter o minimo para as secoes 1, 2, 3 e 6.

---

## Fase 5: Redigir o card completo

Preencher todas as 11 secoes seguindo `.cursor/rules/jira/card-template.mdc`:
- Prefixo de escopo no `summary`
- Secao 3: incluir link do prototipo `https://replit.com/t/numen-digital-solutions/repls/numen-mro-prototype` + criterios de aceite como checkboxes (minimo 3)
- Secao 4: usar link definido na Fase 3
- Secao 5: placeholder `[A ser preenchido com o refinamento tecnico]`
- Secao 6: regras de negocio numeradas RN1, RN2...
- Secao 7: placeholder `[A ser preenchido com o refinamento tecnico de backend]` (omitir se `[FE]`)
- Secao 8: placeholder `[A ser preenchido com o refinamento tecnico de frontend]` (omitir se `[BE]`)
- Secao 9: placeholder `[A ser preenchido com os cenarios BDD pela skill jira-story-refinement]`
- Secao 10: dependencias informadas ou "Nenhuma."
- Secao 11: placeholder `[A definir — orientacoes opcionais de implementacao]`
- Sem acentos ou cedilha

Mostrar o rascunho ao usuario para revisao **antes de gravar no Jira**, a menos que o usuario diga "pode atualizar direto".

---

## Fase 6: Criar ou atualizar no Jira

### Criacao de novo card

```json
{
  "cloudId": "b2rise.atlassian.net",
  "projectKey": "VPMC",
  "issueTypeName": "Story",
  "summary": "[BE|FE|FS] Titulo orientado a acao",
  "description": "[template completo com as 11 secoes]",
  "contentFormat": "markdown"
}
```

- `issueTypeName`: `Story` para historias de usuario, `Task` para tarefas tecnicas, `Bug` para defeitos
- `projectKey`: usar o da URL ou conforme especificado pelo usuario (default: `VPMC`)
- `summary` deve refletir o titulo da funcionalidade com o prefixo de escopo

### Atualizacao de card existente

```json
{
  "cloudId": "b2rise.atlassian.net",
  "issueIdOrKey": "VPMC-XX",
  "fields": {
    "description": "[descricao completa com as 11 secoes]"
  },
  "contentFormat": "markdown"
}
```

Ao atualizar:
- Preservar todo conteudo valido existente
- Corrigir ou adicionar apenas o que esta faltando ou mal formatado
- **Nunca remover** as Secoes 5, 7 ou 8 se ja tiverem conteudo tecnico (preenchido pelo `jira-story-refinement`)
- **Nunca remover** a Secao 9 se ja tiver cenarios BDD preenchidos
- **Nunca remover** a Secao 11 se ja tiver notas preenchidas pelo time

---

## Confirmacao final

Apos gravar com sucesso:
```
Card [VPMC-XX] atualizado com sucesso.
```

---

## Integracao com jira-story-refinement

Apos a padronizacao (secoes 1–4, 6, 10 completas; secoes 5, 7, 8, 9 com placeholder), o proximo passo e o refinamento tecnico.
Use a skill `jira-story-refinement` para preencher as Secoes 5, 7, 8 e 9 com o detalhamento de implementacao.

Sequencia: `jira-card-standardization` → `jira-story-refinement`

# Lacrei Saúde · Desafio Técnico de QA

Repositório com os cenários em **Gherkin**, a automação **Cypress + Cucumber** e o pipeline **GitHub Actions** dos fluxos críticos da plataforma de pacientes da Lacrei Saúde, executados no ambiente de **staging**: `https://paciente-staging.lacreisaude.com.br`.

> Trilha: **Voluntariado de QA**.

📒 **Documentação completa no Notion:** `<COLE AQUI O LINK PÚBLICO DO NOTION>`

---

## Sumário

1. [Estrutura do repositório](#1-estrutura-do-repositório)
2. [Estratégia de testes](#2-estratégia-de-testes)
3. [Como configurar o ambiente](#3-como-configurar-o-ambiente)
4. [Como executar os testes](#4-como-executar-os-testes)
5. [CI/CD com GitHub Actions](#5-cicd-com-github-actions)
6. [Documentação no Notion](#6-documentação-no-notion)
7. [Resumo: desempenho, acessibilidade e responsividade](#7-resumo-desempenho-acessibilidade-e-responsividade)
8. [Checklist de segurança aplicado](#8-checklist-de-segurança-aplicado)
9. [Processo de rollback dos testes automatizados](#9-processo-de-rollback-dos-testes-automatizados)
10. [Uso de IA e Refatoração](#10-uso-de-ia-e-refatoração)

---

## 1. Estrutura do repositório

```
.
├── .github/workflows/cypress.yml        # Pipeline: roda a cada push e PR, publica relatórios
├── cypress/
│   ├── e2e/features/                    # Cenários em Gherkin (português)
│   │   ├── 01_cadastro.feature          # Cadastro (positivos e negativos)
│   │   ├── 02_pos_cadastro.feature      # Cadastro completo → pós-cadastro → busca
│   │   ├── 03_busca_profissional.feature# Buscar → perfil → contatar pessoa profissional
│   │   ├── 04_recuperar_senha.feature   # Fluxo "Esqueci minha senha"
│   │   └── 05_mobile_responsividade.feature # Mobile (350–450px) e Desktop (>1024px)
│   └── support/
│       ├── commands.js                  # cy.session() de login, massa fictícia, e-mail temporário
│       ├── e2e.js                       # Configuração global
│       ├── pages/selectors.js           # Seletores centralizados (Page Object simples)
│       └── step_definitions/            # Implementação dos passos Gherkin
├── cypress.config.js
├── cypress.env.example.json             # Modelo de variáveis (sem dados reais)
├── package.json
└── README.md
```

## 2. Estratégia de testes

| Fluxo | Arquivo | Automatizado | Manual (evidência no Notion) |
|---|---|---|---|
| Cadastro → pós-cadastro → buscar profissional | `01`, `02` | Validações do formulário, cadastro com dados fictícios e **fluxo completo com e-mail temporário** | E-mail duplicado, recortes sociais, login sem confirmar e-mail |
| Buscar profissional → contatar | `03` | Busca, estado vazio, abrir perfil, iniciar contato | Envio do telefone e código por SMS |
| Esqueci minha senha | `04` | Acesso pelo login, validações e e-mail não cadastrado | Link do e-mail, nova senha, link expirado, limite de tentativas |
| Responsividade | `05` | Ausência de rolagem horizontal em 360/414/450px e 1280px | Layout, teclado virtual, rotação de tela |

**Tags usadas nos cenários**

- `@automatizado`: roda no Cypress e no CI. `@manual`: executado à mão, com evidência no Notion.
- `@desktop` (>1024px) e `@mobile` (350px a 450px): indicam em qual viewport o cenário é executado. Larguras abaixo de 350px não são testadas, para evitar falsos positivos.
- `@positivo` / `@negativo`: tipo de cenário.
- `@smoke`: conjunto mínimo para checar rapidamente se o staging está de pé.
- `@email-temporario`: cria uma conta nova usando uma caixa de e-mail temporária (mail.tm).
- `@nao-ci`: automatizado, mas fora do CI (ex.: envia e-mail de redefinição para a conta de teste a cada execução).
- `@bug-conhecido`: cenário automatizado que comprova um bug já registrado (ex.: rolagem horizontal em 360px). Fica fora do CI até a correção, para não bloquear a pipeline.
- `@depende-de-dados`: precisa de pessoas profissionais cadastradas no staging. Em 14/12/2026 a busca retornava lista vazia para todos os termos testados, então esses cenários ficam fora do CI até a massa existir. Rodar manualmente com `npx cypress run --expose tags="@depende-de-dados"`.

**Por que nem tudo é automatizado?** Etapas que dependem de SMS real (código de contato) ou de link com validade curta são mais confiáveis e baratas como teste manual. Automatizar isso exigiria mocks ou acesso a serviços que não temos no desafio, o que geraria falsos positivos.

**Escolha de seletores:** o site usa styled-components, cujas classes (`sc-xxxx`) mudam a cada build. Por isso os seletores priorizam `id`/`name` dos campos (`#firstName`, `#password1`, `input[name="search"]`), `aria-*` e textos visíveis. Todos ficam em `cypress/support/pages/selectors.js`, para que uma mudança na tela seja corrigida em um único lugar.

## 3. Como configurar o ambiente

**Pré-requisitos:** Node.js 22 (ou 20+), npm e Google Chrome.

```bash
git clone https://github.com/<seu-usuario>/<seu-repositorio>.git
cd <seu-repositorio>
npm ci            # ou: npm install
```

**Credenciais de teste (nunca versionadas):**

```bash
cp cypress.env.example.json cypress.env.json
```

Edite o `cypress.env.json` com a **sua conta de teste** criada no staging:

```json
{
  "USER_EMAIL": "seu-email-de-teste@exemplo.com",
  "USER_PASSWORD": "SuaSenhaDeTeste@123"
}
```

O `cypress.env.json` está no `.gitignore`. No Cypress 16 esses valores sensíveis são lidos com `cy.env()` (o antigo `Cypress.env()` foi removido); valores públicos, como o filtro de tags, ficam em `expose` no `cypress.config.js` e são lidos com `Cypress.expose()`. Use um e-mail temporário ou exclusivo para testes, nunca um e-mail pessoal.

## 4. Como executar os testes

### Automatizados

| Comando | O que roda |
|---|---|
| `npm run cy:open` | Abre a interface do Cypress para rodar cenário a cenário |
| `npm test` | Todos os cenários `@automatizado` (exceto `@nao-ci`) |
| `npm run test:cadastro` | Cadastro e cadastro completo |
| `npm run test:smoke` | Somente `@smoke` |
| `npm run test:mobile` | Cenários de responsividade |
| `npm run test:sem-email-temporario` | Tudo, exceto o fluxo com e-mail temporário |

Filtrar por qualquer combinação de tags:

```bash
npx cypress run --expose tags="@recuperar-senha and @negativo"
```

**Relatórios:** após a execução, abra `cypress/reports/cucumber-report.html`. Screenshots de falhas ficam em `cypress/screenshots/` e vídeos em `cypress/videos/`.

### Manuais

1. Abra o arquivo `.feature` do fluxo e filtre os cenários com tag `@manual` (e também os `@automatizado`, que são executados manualmente para gerar evidência).
2. **Desktop:** Chrome em janela com largura maior que 1024px.
3. **Mobile:** Chrome DevTools → *Toggle device toolbar* (Ctrl+Shift+M) → largura entre 350px e 450px (ex.: 360, 390, 414).
4. Execute cada passo, registre o resultado (Passou / Falhou) e anexe print ou vídeo no Notion, sem expor dados pessoais.
5. Bugs encontrados vão para a seção **Bugs e Melhorias** no Notion, com impacto (Baixo, Médio, Alto, Crítico).

## 5. CI/CD com GitHub Actions

Arquivo: `.github/workflows/cypress.yml`

- Roda automaticamente a **cada push e pull request**, e também manualmente (*Actions → Testes E2E Cypress → Run workflow*), quando é possível informar outra expressão de tags.
- Credenciais injetadas por **Repository Secrets**: `CYPRESS_USER_EMAIL` e `CYPRESS_USER_PASSWORD`. Nada de credencial no código.
- Publica como **artifacts**: relatório HTML/JSON do Cucumber, screenshots e vídeos (guardados por 14 dias).
- `retries: 1` somente no CI, para absorver instabilidade pontual de rede do staging. Uma falha que se repete na nova tentativa é tratada como falha real.
- `concurrency` cancela execuções antigas da mesma branch, para não sobrecarregar o staging.

**Configurar os Secrets:** no GitHub, *Settings → Secrets and variables → Actions → New repository secret*, criar `CYPRESS_USER_EMAIL` e `CYPRESS_USER_PASSWORD`.

## 6. Documentação no Notion

Link público: `<COLE AQUI O LINK PÚBLICO DO NOTION>`

Organização:

1. **Plano de testes**: escopo, fluxos, ambientes, critérios de entrada e saída, priorização por risco.
2. **Execução manual Desktop**: cenário por cenário, com status e evidências.
3. **Execução manual Mobile**: mesmos fluxos em 350–450px, com as adaptações do layout.
4. **Desempenho**: Lighthouse + DevTools e plano teórico de carga (30 pessoas usuárias simultâneas).
5. **Acessibilidade**: teclado (Tab / Shift+Tab), leitor de tela (NVDA ou VoiceOver) e contraste.
6. **Responsividade**: matriz de telas × viewports.
7. **Bugs e Melhorias**: tabela consolidada com descrição, passos, evidência, impacto e sugestão.
8. **Automação e CI/CD**: resumo deste repositório e prints das execuções.

## 7. Resumo: desempenho, acessibilidade e responsividade

Detalhes, prints e métricas completas estão no Notion. Resumo:

- **Desempenho:** `<preencher após medir: notas do Lighthouse e principais gargalos>`. Teste de carga somente **teórico** (k6, 30 VUs), sem disparo real no staging.
- **Acessibilidade:** `<preencher: nota do Lighthouse, achados de teclado e leitor de tela>`.
- **Responsividade:** `<preencher: resultado em 360/390/414px e 1280px>`.

## 8. Checklist de segurança aplicado

- [x] `cypress.env.json` listado no `.gitignore`; só o modelo `cypress.env.example.json` (com placeholders) é versionado.
- [x] Credenciais do CI somente via **GitHub Repository Secrets** (`CYPRESS_USER_EMAIL`, `CYPRESS_USER_PASSWORD`).
- [x] Senhas digitadas com `{ log: false }`, para não aparecerem no log de comandos do Cypress.
- [x] Massa de dados **fictícia** gerada com Faker. Cenários negativos usam o domínio reservado `example.com` (RFC 2606); cadastros positivos usam **e-mail temporário** (mail.tm), porque a API recusa domínios que não recebem e-mail. Nenhum dado pessoal real (LGPD).
- [x] Workflow com `permissions: contents: read` (privilégio mínimo).
- [x] Evidências (prints e vídeos) revisadas para não expor dados pessoais.
- [x] Nenhum teste de carga real no staging; o cenário de 30 pessoas usuárias é apenas planejado.
- [x] Nenhuma credencial ou dado pessoal real usado em prompts de IA.

## 9. Processo de rollback dos testes automatizados

Use quando uma mudança na suíte ou no workflow quebrar o pipeline de forma crítica (ex.: todos os testes falhando por erro de código de teste, e não por bug da aplicação).

1. **Identificar o commit problemático:**
   ```bash
   git log --oneline -- cypress/ .github/workflows/ cypress.config.js package.json
   ```
2. **Reverter sem reescrever o histórico** (seguro para a branch principal):
   ```bash
   git revert <hash-do-commit>
   git push origin main
   ```
   O push dispara o pipeline de novo, já com a versão anterior.
3. **Restaurar só um arquivo** de uma versão boa conhecida:
   ```bash
   git checkout <hash-bom> -- .github/workflows/cypress.yml
   git commit -m "rollback: restaura workflow estável"
   git push
   ```
4. **Desligar o workflow temporariamente**, se o pipeline estiver bloqueando o time: *Actions → Testes E2E Cypress → ⋯ → Disable workflow*. Reativar depois da correção.
5. **Isolar um cenário instável** sem apagá-lo: rodar o CI com outra expressão de tags pelo *Run workflow* (ex.: `@automatizado and not @busca`), abrir uma issue explicando o motivo e corrigir em seguida.
6. **Boa prática preventiva:** marcar versões estáveis da suíte com tag Git (`git tag suite-v1.0 && git push --tags`) para ter um ponto de restauração conhecido.

## 10. Uso de IA e Refatoração

Usei o **Claude (Anthropic)** como apoio, com revisão e ajustes meus em tudo o que foi entregue.

**Onde a IA foi usada**

- Rascunho inicial dos cenários Gherkin a partir do enunciado do desafio.
- Esqueleto do projeto Cypress + Cucumber, do `cy.session()` e do workflow do GitHub Actions.
- Primeira versão deste README.

**Limitações e falhas observadas**

- **API do Cypress desatualizada:** a IA escreveu `Cypress.env()` e `--env tags=...`, que funcionavam até o Cypress 15. No Cypress 16 isso foi removido e o filtro de tags parou de funcionar (cenários `@manual` apareceram como falha). Migrei para `cy.env()` (credenciais) e `expose` / `--expose` (tags).
- **Comportamento do formulário mal entendido:** os cenários negativos clicavam em "Cadastrar", mas o site desabilita o botão quando há erro em algum campo já tocado. Lendo o código da página (modo de validação `onTouched`), reescrevi os cenários para verificar que o botão fica desabilitado e que a mensagem aparece.
- **Botão "Voltar":** a IA supôs que o botão leva ao login. Na verdade ele volta no histórico do navegador. Ajustei o cenário para começar no login e registrei o comportamento com link direto como achado.
- **Checkbox com `force: true`:** a primeira versão marcava as caixas com `check({ force: true })`, o que pula as verificações de visibilidade do Cypress. Troquei por `check()` normal, já que o input é visível.
- **Seletores frágeis e suposições:** a primeira versão supunha seletores e textos que precisaram ser conferidos no staging real. Os seletores foram trocados por `id`/`name` lidos do DOM, e as classes do styled-components (`sc-xxxx`), que mudam a cada build, foram descartadas.
- **Mensagens de erro inventadas:** algumas mensagens esperadas não batiam com a tela. Mantive nos cenários automatizados apenas mensagens confirmadas no staging; as demais ficaram como `@manual`, para confirmação na execução.
- **Massa de dados errada:** a IA sugeriu `example.com` para o cadastro positivo. Na primeira execução o teste falhou: a API valida se o domínio recebe e-mails e responde 400. Corrigi o cenário para usar e-mail temporário do mail.tm e transformei o comportamento em um cenário negativo novo, que revelou uma melhoria (a tela mostra mensagem genérica em vez do motivo real).
- **Risco de falso positivo:** no cenário de "senha fraca", só conferir que a pessoa continua na página poderia passar por outro motivo (ex.: erro da API). Acrescentei a verificação de `aria-invalid="true"` no campo Senha, e a conferência visual de cada critério ficou em um cenário manual.
- **Cobertura incompleta:** fluxos com SMS e link de redefinição não foram automatizados, por dependerem de serviços externos. Estão cobertos manualmente.
- **Linguagem:** ajustei os textos para linguagem neutra e inclusiva, coerente com a Lacrei Saúde.

**Como refatorei**

- Centralizei os seletores em `selectors.js` (Page Object simples).
- Separei os passos por fluxo e reaproveitei os comuns em `comuns.steps.js`.
- Validei que todo passo `@automatizado` tem exatamente uma definição correspondente.
- `<descreva aqui os ajustes que você fez depois de rodar a suíte no staging>`

Nenhuma credencial, e-mail real ou dado pessoal foi inserido nos prompts (LGPD).

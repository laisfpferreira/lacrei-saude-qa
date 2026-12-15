// Configuração do Cypress + Cucumber (preprocessor @badeball com esbuild)
const { defineConfig } = require('cypress');
const createBundler = require('@bahmutov/cypress-esbuild-preprocessor');
const { addCucumberPreprocessorPlugin } = require('@badeball/cypress-cucumber-preprocessor');
const { createEsbuildPlugin } = require('@badeball/cypress-cucumber-preprocessor/esbuild');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://paciente-staging.lacreisaude.com.br',
    specPattern: 'cypress/e2e/features/**/*.feature',
    supportFile: 'cypress/support/e2e.js',
    // Desktop (>1024px) é o padrão; cenários mobile mudam o viewport no próprio passo
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 60000,
    // Retentativa só no CI (runMode), para absorver instabilidade de rede do staging
    retries: { runMode: 1, openMode: 0 },
    video: true,
    screenshotOnRunFailure: true,
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    chromeWebSecurity: false,
    // Cypress 16 separou as variáveis em dois grupos:
    //  - expose: valores públicos, lidos com Cypress.expose() (tags do Cucumber, URLs)
    //  - env: valores sensíveis (cypress.env.json / CYPRESS_*), lidos só com cy.env()
    // Filtro padrão de tags (vale também no "cypress open"): cenários @manual
    // não têm passos automatizados e não devem aparecer como falha.
    // Para trocar na linha de comando: --expose tags="@smoke"
    expose: {
      tags: '@automatizado and not @nao-ci and not @depende-de-dados and not @bug-conhecido',
      MAILTM_API: 'https://api.mail.tm',
    },
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      on('file:preprocessor', createBundler({ plugins: [createEsbuildPlugin(config)] }));
      return config;
    },
  },
});

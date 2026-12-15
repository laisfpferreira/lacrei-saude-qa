import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { busca, rotas } from '../pages/selectors';

Given('que fiz login com minha conta de teste', () => {
  cy.loginComSessao();
});

Given('que estou na página de busca de pessoas profissionais', () => {
  cy.visit(rotas.buscar);
  cy.get(busca.campo, { timeout: 20000 }).should('be.visible');
});

When('busco por {string}', (termo) => {
  cy.get(busca.campo).clear().type(`${termo}{enter}`);
});

Then('devo ver a quantidade de resultados encontrados', () => {
  cy.contains(/Encontramos/i, { timeout: 20000 }).should('be.visible');
});

Then('devo ver ao menos um card de pessoa profissional', () => {
  cy.get(busca.card, { timeout: 20000 }).should('have.length.greaterThan', 0);
});

When('abro o primeiro perfil da lista de resultados', () => {
  cy.get(busca.card, { timeout: 20000 })
    .first()
    .find('button, a')
    .filter((_, el) => !/agendar consulta/i.test(el.innerText))
    .first()
    .click();
});

Then('devo ver a página de perfil da pessoa profissional', () => {
  cy.location('pathname', { timeout: 20000 }).should('match', /\/profissionais\/(?!buscar)[^/]+/);
});

Then('devo ver o botão {string}', (texto) => {
  cy.contains('button, a', texto, { timeout: 20000 }).should('be.visible');
});

Then('devo ver a página de contato da pessoa profissional', () => {
  cy.location('pathname', { timeout: 20000 }).should('include', '/contatar/');
});

Then('devo ver a mensagem de pesquisa não encontrada', () => {
  cy.get(busca.semResultado, { timeout: 20000 }).should('be.visible');
});

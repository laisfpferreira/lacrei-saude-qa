import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { redefinirSenha, rotas } from '../pages/selectors';

Given('que estou na página de redefinição de senha', () => {
  cy.visit(rotas.redefinirSenha);
  cy.get(redefinirSenha.email).should('be.visible');
});

When('informo o e-mail {string}', (email) => {
  cy.get(redefinirSenha.email).clear().type(email);
});

When('informo o e-mail da minha conta de teste', () => {
  cy.credenciaisDeTeste().then(({ email }) => {
    cy.get(redefinirSenha.email).clear().type(email);
  });
});

Then('devo ver a página {string}', (titulo) => {
  cy.location('pathname').should('include', '/redefinir-senha');
  cy.contains(titulo).should('be.visible');
});

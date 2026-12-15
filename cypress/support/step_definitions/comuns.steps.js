// Passos reaproveitados por vários .feature
import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { rotas } from '../pages/selectors';

const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Clica em botão ou link pelo texto visível exato (ou pelo aria-label)
When('clico em {string}', (texto) => {
  const exato = new RegExp(`^\\s*${escapar(texto)}\\s*$`, 'i');
  cy.contains('button, a', exato).filter(':visible').first().click();
});

Then('devo ver a mensagem {string}', (mensagem) => {
  cy.contains(mensagem, { timeout: 15000 }).should('be.visible');
});

Given('que estou na página de login', () => {
  cy.visit(rotas.login);
});

Then('devo voltar para a página de login', () => {
  cy.location('pathname', { timeout: 15000 }).should('include', '/login');
});

Given('que estou usando um viewport de {int} x {int}', (largura, altura) => {
  cy.viewport(largura, altura);
});

When('acesso a página {string}', (caminho) => {
  cy.visit(caminho);
  cy.get('main', { timeout: 20000 }).should('be.visible');
});

Then('a página não deve ter rolagem horizontal', () => {
  cy.document().then((doc) => {
    const { scrollWidth, clientWidth } = doc.documentElement;
    expect(scrollWidth, 'largura do conteúdo <= largura da janela').to.be.at.most(clientWidth);
  });
});

Then('o botão principal do formulário deve ter pelo menos {int}px de altura', (minimo) => {
  cy.get('main button[type="submit"]')
    .filter(':visible')
    .each(($botao) => {
      expect($botao.outerHeight(), `altura do botão "${$botao.text().trim()}"`).to.be.at.least(minimo);
    });
});

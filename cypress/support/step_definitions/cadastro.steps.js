import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { cadastro, campoPorRotulo, rotas } from '../pages/selectors';

Given('que estou na página de cadastro', () => {
  cy.visit(rotas.cadastro);
  cy.get(cadastro.nome).should('be.visible');
});

When('preencho o formulário de cadastro com dados válidos e fictícios', () => {
  cy.gerarPessoaFicticia().then((pessoa) => {
    cy.wrap(pessoa).as('pessoa');
    cy.preencherCadastro(pessoa);
  });
});

When('aceito os Termos de uso e a Política de privacidade', () => {
  cy.get(cadastro.termos).check({ force: true }).should('be.checked');
});

When('confirmo que tenho 18 anos ou mais', () => {
  cy.get(cadastro.maioridade).check({ force: true }).should('be.checked');
});

When('clico em {string} sem preencher nenhum campo', (texto) => {
  cy.contains('button', texto).click();
});

When('altero o campo {string} para {string}', (rotulo, valor) => {
  const seletor = campoPorRotulo[rotulo];
  expect(seletor, `campo mapeado para "${rotulo}"`).to.exist;
  cy.get(seletor).clear().type(valor);
});

When('altero a senha e a confirmação de senha para {string}', (senha) => {
  cy.get(cadastro.senha).clear().type(senha);
  cy.get(cadastro.confirmaSenha).clear().type(senha);
});

Then('cada campo de texto deve exibir a mensagem {string}', (mensagem) => {
  cadastro.camposTexto.forEach((seletor) => {
    const id = seletor.replace('#', '');
    cy.get(`#${id}-helper`).should('contain.text', mensagem);
  });
});

Then('os campos inválidos devem estar marcados com aria-invalid="true"', () => {
  cadastro.camposTexto.forEach((seletor) => {
    cy.get(seletor).should('have.attr', 'aria-invalid', 'true');
  });
});

Then('devo permanecer na página de cadastro', () => {
  cy.location('pathname').should('include', '/cadastrar');
  cy.get(cadastro.cadastrar).should('be.visible');
});

Then('devo ver a página de verificação de e-mail', () => {
  cy.location('pathname', { timeout: 30000 }).should('include', 'verificar-email');
});

Then('devo ver a orientação para confirmar o e-mail cadastrado', () => {
  cy.contains(/e-mail cadastrado/i).should('be.visible');
});

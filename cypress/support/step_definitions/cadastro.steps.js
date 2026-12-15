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

// O checkbox é um input real e visível (o ícone SVG por cima tem pointer-events: none),
// então usamos check() sem force: o Cypress clica como uma pessoa faria e o React
// registra a mudança. O should() confirma que a caixa ficou marcada.
When('aceito os Termos de uso e a Política de privacidade', () => {
  cy.get(cadastro.termos).scrollIntoView().check();
  cy.get(cadastro.termos).should('be.checked');
});

When('confirmo que tenho 18 anos ou mais', () => {
  cy.get(cadastro.maioridade).scrollIntoView().check();
  cy.get(cadastro.maioridade).should('be.checked');
});

Then('o campo {string} deve ser marcado como inválido', (rotulo) => {
  cy.get(campoPorRotulo[rotulo]).should('have.attr', 'aria-invalid', 'true');
});

When('clico em {string} sem preencher nenhum campo', (texto) => {
  cy.contains('button', texto).click();
});

When('altero o campo {string} para {string}', (rotulo, valor) => {
  const seletor = campoPorRotulo[rotulo];
  expect(seletor, `campo mapeado para "${rotulo}"`).to.exist;
  cy.get(seletor).clear().type(valor).blur();
});

When('altero a senha e a confirmação de senha para {string}', (senha) => {
  cy.get(cadastro.senha).clear().type(senha).blur();
  cy.get(cadastro.confirmaSenha).clear().type(senha).blur();
});

// O formulário valida no modo "onTouched": assim que algum campo foi tocado e
// há erro, o botão Cadastrar fica desabilitado (disabled = !isValid && campos tocados).
Then('o botão {string} deve estar desabilitado', (texto) => {
  cy.contains('button', texto).should('be.disabled');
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

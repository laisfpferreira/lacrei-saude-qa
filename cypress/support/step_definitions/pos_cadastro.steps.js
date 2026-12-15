import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { login, rotas } from '../pages/selectors';

Given('que criei uma caixa de e-mail temporária', () => {
  cy.criarEmailTemporario().as('caixaTemporaria');
});

When('preencho o formulário de cadastro com o e-mail temporário', () => {
  cy.get('@caixaTemporaria').then((caixa) => {
    cy.gerarPessoaFicticia(caixa.address).then((pessoa) => {
      cy.wrap(pessoa).as('pessoa');
      cy.preencherCadastro(pessoa);
    });
  });
});

When('abro o link de confirmação recebido no e-mail temporário', () => {
  cy.get('@caixaTemporaria').then((caixa) => {
    // Formato confirmado em 14/12: https://api-staging.lacreisaude.com.br/v1/lacreiid/auth/confirm-email/<token>/
    cy.aguardarLinkNoEmail(caixa.token, /api-staging\.lacreisaude\.com\.br\/v1\/lacreiid\/auth\/confirm-email\//).then((link) => {
      cy.visit(link);
    });
  });
});

When('faço login com a conta recém-criada', () => {
  cy.get('@pessoa').then((pessoa) => {
    cy.loginUI(pessoa.email, pessoa.senha);
  });
});

When('faço login com o e-mail {string} e a senha {string}', (email, senha) => {
  cy.get(login.email).clear().type(email);
  cy.get(login.senha).clear().type(senha, { log: false });
  cy.get(login.entrar).click();
});

Then('devo ver a página de pós-cadastro', () => {
  cy.location('pathname', { timeout: 30000 }).should('include', rotas.posCadastro);
});

When('preencho os recortes sociais com a opção {string} quando disponível', (opcao) => {
  cy.location('pathname', { timeout: 20000 }).should('include', rotas.recortesSociais);
  cy.get('main form input[type="radio"], main form input[type="checkbox"]').then(($inputs) => {
    // Agrupa as opções pelo atributo name (Pronome, Etnia, Sexualidade...)
    const grupos = {};
    $inputs.each((_, el) => {
      (grupos[el.name] = grupos[el.name] || []).push(el);
    });
    Object.values(grupos).forEach((opcoes) => {
      const preferida = opcoes.find((el) => {
        const rotulo = el.labels && el.labels[0] ? el.labels[0].innerText : el.parentElement.innerText;
        return rotulo.toLowerCase().includes(opcao.toLowerCase());
      });
      cy.wrap(preferida || opcoes[0]).check({ force: true });
    });
  });
});

Then('devo ver a página de cadastro finalizado', () => {
  cy.location('pathname', { timeout: 30000 }).should('include', rotas.finalizado);
});

When('sigo para a busca de pessoas profissionais', () => {
  cy.visit(rotas.buscar);
});

Then('devo ver o campo de busca de pessoas profissionais', () => {
  cy.get('input[name="search"]').should('be.visible');
});

When('acesso diretamente a página de busca de pessoas profissionais sem login', () => {
  cy.clearAllCookies();
  cy.clearAllLocalStorage();
  cy.clearAllSessionStorage();
  cy.visit(rotas.buscar);
});

Then('a URL deve conter o parâmetro de redirecionamento para a busca', () => {
  cy.location('search').should('include', 'redirect=').and('include', 'buscar');
});

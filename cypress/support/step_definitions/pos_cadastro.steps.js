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

// Os recortes sociais são um passo a passo de 5 etapas (Pronome, Etnia, Gênero,
// Sexualidade, Deficiência), com "Próximo" em cada etapa e "Concluir" na última.
// Em cada etapa: se nada estiver marcado, escolhemos a opção neutra pedida
// (ex.: "Prefiro não responder" / "Não possuo") e, se ela não existir, a primeira
// opção que não seja "Outro" (que abriria um campo de texto).
const textoDaOpcao = (el) =>
  ((el.labels && el.labels[0] && el.labels[0].innerText) || (el.parentElement && el.parentElement.innerText) || '').trim();

const responderEtapa = (opcaoPreferida, etapasRestantes) => {
  cy.get('main form input[type="radio"], main form input[type="checkbox"]').then(($inputs) => {
    // Só as opções da etapa atual (visíveis); se o estilo esconder os inputs, usa todos
    const visiveis = $inputs.filter(':visible');
    const opcoes = [...(visiveis.length ? visiveis : $inputs)];
    if (!opcoes.some((el) => el.checked)) {
      const preferida =
        opcoes.find((el) => textoDaOpcao(el).toLowerCase().includes(opcaoPreferida.toLowerCase())) ||
        opcoes.find((el) => /prefiro n[aã]o|n[aã]o possuo|n[aã]o sei/i.test(textoDaOpcao(el))) ||
        opcoes.find((el) => !/^outr[oa]/i.test(textoDaOpcao(el))) ||
        opcoes[0];
      cy.wrap(preferida).check({ force: true });
    }
  });
  cy.get('main').then(($main) => {
    const proximo = $main.find('button').filter((_, b) => /^\s*Próximo\s*$/i.test(b.innerText));
    if (proximo.length && etapasRestantes > 0) {
      cy.wrap(proximo.first()).click();
      cy.wait(500, { log: false }); // tempo para a próxima etapa renderizar
      responderEtapa(opcaoPreferida, etapasRestantes - 1);
    }
  });
};

When('preencho os recortes sociais com a opção {string} quando disponível', (opcao) => {
  cy.location('pathname', { timeout: 20000 }).should('include', rotas.recortesSociais);
  responderEtapa(opcao, 8);
  // Na última etapa o botão muda de "Próximo" para "Concluir"
  cy.contains('button', /^\s*Concluir\s*$/i, { timeout: 10000 }).should('be.visible');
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

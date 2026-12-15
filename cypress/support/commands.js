import { faker } from '@faker-js/faker/locale/pt_BR';
import { cadastro, login, rotas } from './pages/selectors';

// ---------------------------------------------------------------------------
// Massa de dados fictícia (LGPD): nunca usamos nomes ou e-mails reais.
// ---------------------------------------------------------------------------
Cypress.Commands.add('gerarPessoaFicticia', (emailFixo) => {
  const sufixo = `${Date.now()}${faker.number.int({ min: 100, max: 999 })}`;
  const pessoa = {
    nome: faker.person.firstName(),
    sobrenome: `QA ${faker.person.lastName()}`,
    // example.com é reservado para testes (RFC 2606) e NÃO recebe e-mails.
    // A API da Lacrei recusa esse domínio, então ele só serve para cenários negativos.
    // O cadastro positivo passa um e-mail temporário do mail.tm em emailFixo.
    email: emailFixo || `qa.lacrei.${sufixo}@example.com`,
    // Atende aos 5 critérios: 8+ caracteres, maiúscula, minúscula, número e especial
    senha: `Qa@${faker.string.alphanumeric(6)}9x`,
  };
  return cy.wrap(pessoa, { log: false });
});

Cypress.Commands.add('preencherCadastro', (pessoa) => {
  cy.get(cadastro.nome).clear().type(pessoa.nome);
  cy.get(cadastro.sobrenome).clear().type(pessoa.sobrenome);
  cy.get(cadastro.email).clear().type(pessoa.email);
  cy.get(cadastro.confirmaEmail).clear().type(pessoa.email);
  cy.get(cadastro.senha).clear().type(pessoa.senha, { log: false });
  cy.get(cadastro.confirmaSenha).clear().type(pessoa.senha, { log: false }).blur();
});

// ---------------------------------------------------------------------------
// Login pela interface, encapsulado em cy.session().
// A sessão (cookies + localStorage) é criada uma vez e reaproveitada entre
// cenários e specs; o validate() garante que ela ainda está ativa.
// ---------------------------------------------------------------------------
Cypress.Commands.add('loginUI', (email, senha) => {
  cy.visit(rotas.login);
  cy.get(login.email).clear().type(email);
  cy.get(login.senha).clear().type(senha, { log: false });
  cy.get(login.entrar).click();
});

// Cypress 16: credenciais (valores sensíveis) só podem ser lidas com cy.env(),
// que é assíncrono. Cypress.env() foi removido.
Cypress.Commands.add('credenciaisDeTeste', () => {
  return cy.env(['USER_EMAIL', 'USER_PASSWORD'], { log: false }).then(({ USER_EMAIL, USER_PASSWORD }) => {
    if (!USER_EMAIL || !USER_PASSWORD) {
      throw new Error(
        'USER_EMAIL/USER_PASSWORD não configurados. Crie o cypress.env.json (veja cypress.env.example.json) ' +
          'ou defina os Secrets CYPRESS_USER_EMAIL e CYPRESS_USER_PASSWORD no GitHub.'
      );
    }
    return { email: USER_EMAIL, senha: USER_PASSWORD };
  });
});

Cypress.Commands.add('loginComSessao', () => {
  cy.credenciaisDeTeste().then(({ email, senha }) => cy.criarSessao(email, senha));
});

Cypress.Commands.add('criarSessao', (email, senha) => {
  cy.session(
    ['conta-de-teste', email],
    () => {
      cy.loginUI(email, senha);
      cy.location('pathname', { timeout: 20000 }).should('not.include', '/login');
    },
    {
      cacheAcrossSpecs: true,
      validate() {
        // Se a sessão expirou, a busca redireciona para /login e a sessão é recriada
        cy.visit(rotas.buscar);
        cy.location('pathname').should('include', '/profissionais/buscar');
      },
    }
  );
});

// ---------------------------------------------------------------------------
// E-mail temporário (mail.tm) para o fluxo completo de cadastro.
// Documentação pública da API: https://docs.mail.tm
// ---------------------------------------------------------------------------
const MAILTM = () => Cypress.expose('MAILTM_API') || 'https://api.mail.tm';

Cypress.Commands.add('criarEmailTemporario', () => {
  return cy.request(`${MAILTM()}/domains`).then(({ body }) => {
    const dominios = Array.isArray(body) ? body : body['hydra:member'];
    const dominio = dominios[0].domain;
    // Sem pontos no nome: o mail.tm remove os pontos ao criar a conta
    // ("qa.lacrei.123" vira "qalacrei123") e o login com o nome original dá 401.
    const senha = `Qa@${faker.string.alphanumeric(10)}`;
    const pedido = { address: `qalacrei${Date.now()}@${dominio}`, password: senha };
    return cy.request('POST', `${MAILTM()}/accounts`, pedido).then(({ body: criada }) => {
      // Usamos o endereço que o mail.tm devolveu, que é o que realmente existe
      const conta = { address: criada.address, password: senha };
      const pedirToken = (restantes) =>
        cy.request({ method: 'POST', url: `${MAILTM()}/token`, body: conta, failOnStatusCode: false }).then((resp) => {
          if (resp.status === 200 && resp.body.token) {
            return cy.wrap({ ...conta, token: resp.body.token }, { log: false });
          }
          if (restantes <= 0) throw new Error(`mail.tm não liberou o token (status ${resp.status}).`);
          cy.wait(2000, { log: false });
          return pedirToken(restantes - 1);
        });
      return pedirToken(3);
    });
  });
});

Cypress.Commands.add('aguardarLinkNoEmail', (token, padraoLink, tentativas = 12) => {
  const headers = { Authorization: `Bearer ${token}` };
  const buscar = (restantes) => {
    return cy.request({ url: `${MAILTM()}/messages`, headers }).then(({ body }) => {
      const mensagens = Array.isArray(body) ? body : body['hydra:member'] || [];
      if (mensagens.length === 0) {
        if (restantes <= 0) throw new Error('Nenhum e-mail recebido na caixa temporária.');
        cy.wait(5000, { log: false });
        return buscar(restantes - 1);
      }
      return cy.request({ url: `${MAILTM()}/messages/${mensagens[0].id}`, headers }).then(({ body: msg }) => {
        const conteudo = [].concat(msg.html || []).join(' ') + ' ' + (msg.text || '');
        const links = (conteudo.match(/https?:\/\/[^\s"'<>]+/g) || []).map((l) => l.replace(/&(amp);/g, '&'));
        const link = links.find((l) => padraoLink.test(l));
        if (!link) throw new Error(`Link não encontrado no e-mail. Links vistos: ${links.join(', ')}`);
        return cy.wrap(link);
      });
    });
  };
  return buscar(tentativas);
});

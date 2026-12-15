// Seletores centralizados (Page Object simples).
// Preferência: id/name estáveis vindos do formulário > aria-label > texto visível.
// Evitamos classes "sc-xxxx" do styled-components, que mudam a cada build.
export const rotas = {
  login: '/login/',
  cadastro: '/saude/paciente/cadastrar/',
  verificarEmail: '/saude/paciente/verificar-email',
  posCadastro: '/saude/paciente/pos-cadastro',
  recortesSociais: '/saude/paciente/pos-cadastro/recortes-sociais',
  finalizado: '/saude/paciente/pos-cadastro/finalizado',
  buscar: '/saude/paciente/profissionais/buscar/',
  perfil: '/saude/paciente/profissionais/',
  contatar: '/saude/paciente/profissionais/contatar/',
  redefinirSenha: '/saude/paciente/redefinir-senha/',
};

export const login = {
  email: 'input#email[name="email"]',
  senha: 'input#password[name="password"]',
  entrar: 'button[type="submit"]',
};

export const cadastro = {
  nome: '#firstName',
  sobrenome: '#lastName',
  email: '#email',
  confirmaEmail: '#email2',
  senha: '#password1',
  confirmaSenha: '#password2',
  criteriosSenha: '#password1-criteria',
  termos: '#acceptedPrivacyDocument',
  maioridade: '#is18YearsOldOrMore',
  cadastrar: 'button[type="submit"]',
  camposTexto: ['#firstName', '#lastName', '#email', '#email2', '#password1', '#password2'],
};

// Mapeia o rótulo visível (usado no Gherkin) para o seletor do campo
export const campoPorRotulo = {
  'Nome civil ou social': cadastro.nome,
  Sobrenome: cadastro.sobrenome,
  'E-mail': cadastro.email,
  'Confirme seu e-mail': cadastro.confirmaEmail,
  Senha: cadastro.senha,
  'Confirme sua senha': cadastro.confirmaSenha,
};

export const redefinirSenha = {
  email: 'input#email',
  enviar: 'button[type="submit"]',
};

export const busca = {
  campo: 'input[name="search"]',
  semResultado: 'img[src*="pesquisa_nao_encontrada"]',
  card: 'main article',
};

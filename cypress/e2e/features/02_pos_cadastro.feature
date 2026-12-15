# language: pt
# Fluxo 1 (parte B): cadastro → confirmação de e-mail → pós-cadastro → buscar pessoa profissional
# Páginas: /saude/paciente/verificar-email/ → /login/ → /saude/paciente/pos-cadastro/
#          → /saude/paciente/pos-cadastro/recortes-sociais/ → /saude/paciente/pos-cadastro/finalizado/
#          → /saude/paciente/profissionais/buscar/
#
# O pós-cadastro só aparece UMA vez por conta, logo após a primeira confirmação de e-mail.
# Por isso o cenário automatizado cria uma conta nova com e-mail temporário (mail.tm),
# sem usar nenhum dado pessoal real (LGPD).

@pos-cadastro
Funcionalidade: Cadastro completo até a busca de pessoa profissional
  Como pessoa usuária recém-cadastrada
  Quero confirmar meu e-mail e completar meu perfil
  Para começar a buscar pessoas profissionais de saúde

  @automatizado @email-temporario @positivo @desktop @smoke
  Cenário: Fluxo completo de cadastro com e-mail temporário
    Dado que criei uma caixa de e-mail temporária
    E que estou na página de cadastro
    Quando preencho o formulário de cadastro com o e-mail temporário
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    E clico em "Cadastrar"
    Então devo ver a página de verificação de e-mail
    Quando abro o link de confirmação recebido no e-mail temporário
    E faço login com a conta recém-criada
    Então devo ver a página de pós-cadastro
    Quando clico em "Continuar cadastro"
    E preencho os recortes sociais com a opção "Prefiro não responder" quando disponível
    E clico em "Concluir"
    Então devo ver a página de cadastro finalizado
    Quando sigo para a busca de pessoas profissionais
    Então devo ver o campo de busca de pessoas profissionais

  @manual @positivo @desktop @mobile
  Cenário: Pós-cadastro com recortes sociais preenchidos
    Dado que confirmei o e-mail de uma conta nova e fiz login
    Quando clico em "Continuar cadastro"
    E seleciono um pronome, uma etnia e uma sexualidade
    E clico em "Concluir"
    Então devo ver a página de cadastro finalizado com os dados escolhidos
    E devo conseguir clicar em "Editar" para revisar as respostas

  @manual @negativo @desktop
  Cenário: Pós-cadastro sem selecionar opções obrigatórias
    Dado que confirmei o e-mail de uma conta nova e fiz login
    Quando clico em "Continuar cadastro"
    E clico em "Concluir" sem selecionar nenhuma opção
    Então devo ver mensagens de seleção obrigatória
    E devo permanecer na página de recortes sociais

  @manual @negativo @desktop
  Cenário: Login antes de confirmar o e-mail
    Dado que acabei de me cadastrar e não confirmei o e-mail
    Quando tento fazer login com o e-mail e a senha cadastrados
    Então devo ver uma mensagem pedindo a confirmação do e-mail
    E devo ter a opção de reenviar o e-mail de confirmação

  @automatizado @negativo @desktop
  Cenário: Acesso à busca sem login redireciona para o login
    Quando acesso diretamente a página de busca de pessoas profissionais sem login
    Então devo voltar para a página de login
    E a URL deve conter o parâmetro de redirecionamento para a busca

  @automatizado @negativo @desktop
  Cenário: Login com credenciais inválidas
    Dado que estou na página de login
    Quando faço login com o e-mail "nao.existe.qa@example.com" e a senha "Senha@12345"
    Então devo ver a mensagem "E-mail ou senha incorretos."

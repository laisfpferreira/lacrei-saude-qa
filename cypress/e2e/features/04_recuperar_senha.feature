# language: pt
# Fluxo 3: "Esqueci minha senha"
# Páginas: /login/ → /saude/paciente/redefinir-senha/ → /saude/paciente/redefinir-senha/verificar-email/
#          → (link do e-mail) /saude/paciente/redefinir-senha/confirmar/ → /saude/paciente/redefinir-senha/senha-alterada/
#          link vencido → /saude/paciente/redefinir-senha/expirada/

@recuperar-senha
Funcionalidade: Recuperação de senha
  Como pessoa usuária que esqueceu a senha
  Quero receber um link para cadastrar uma nova senha
  Para voltar a acessar minha conta

  @automatizado @positivo @desktop @mobile
  Cenário: Acessar a recuperação a partir do login
    Dado que estou na página de login
    Quando clico em "Esqueci minha senha"
    Então devo ver a página "Redefinir senha"

  @automatizado @positivo @desktop @nao-ci
  Cenário: Solicitar link com e-mail cadastrado
    Dado que estou na página de redefinição de senha
    Quando informo o e-mail da minha conta de teste
    E clico em "Enviar link"
    Então devo ver a mensagem "Verifique seu e-mail para redefinir a senha"

  @automatizado @negativo @desktop
  Cenário: Solicitar link com campo vazio
    Dado que estou na página de redefinição de senha
    Quando clico em "Enviar link"
    Então devo ver a mensagem "Este campo é obrigatório."

  @automatizado @negativo @desktop
  Cenário: Solicitar link com e-mail em formato inválido
    Dado que estou na página de redefinição de senha
    Quando informo o e-mail "emailinvalido"
    E clico em "Enviar link"
    Então devo ver a mensagem "Por favor, utilize um formato de e-mail válido."

  @automatizado @negativo @desktop
  Cenário: Solicitar link com e-mail não cadastrado
    Dado que estou na página de redefinição de senha
    Quando informo o e-mail "nao.existe.qa@example.com"
    E clico em "Enviar link"
    Então devo ver a mensagem "Não foi possível enviar o link para o seu e-mail"
    # Ponto de atenção (segurança): a resposta diferente para e-mail inexistente
    # permite descobrir quais e-mails têm conta (enumeração de usuários).
    # Sugestão de melhoria: mensagem neutra igual para os dois casos.

  @manual @positivo @desktop @mobile
  Cenário: Cadastrar nova senha pelo link recebido
    Dado que abri o link de redefinição recebido no e-mail de teste
    Quando preencho "Nova senha" e "Confirmar nova senha" com uma senha forte
    E clico em "Cadastrar nova senha"
    Então devo ver a confirmação de senha alterada
    E devo conseguir fazer login com a nova senha
    E não devo conseguir fazer login com a senha antiga

  @manual @negativo @desktop
  Cenário: Nova senha e confirmação diferentes
    Dado que abri o link de redefinição recebido no e-mail de teste
    Quando preencho "Nova senha" com "Senha@1234" e "Confirmar nova senha" com "Senha@4321"
    E clico em "Cadastrar nova senha"
    Então devo ver uma mensagem de senhas incompatíveis

  @manual @negativo @desktop
  Cenário: Nova senha fraca
    Dado que abri o link de redefinição recebido no e-mail de teste
    Quando preencho a nova senha com "abc123"
    E clico em "Cadastrar nova senha"
    Então devo ver os critérios de senha não atendidos

  @manual @negativo @desktop
  Cenário: Link de redefinição já utilizado ou expirado
    Dado que já usei o link de redefinição uma vez
    Quando abro o mesmo link novamente
    Então devo ver a página de link expirado
    E devo ter a opção de solicitar um novo link

  @manual @negativo @desktop
  Cenário: Muitas solicitações seguidas
    Dado que estou na página de redefinição de senha
    Quando solicito o link várias vezes seguidas para o mesmo e-mail
    Então devo ver uma mensagem de limite de tentativas (too_many_requests)
    # Executar com no máximo 3 a 5 tentativas para não afetar o staging.

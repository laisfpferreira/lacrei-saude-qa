# language: pt
# Fluxo 1 (parte A): Cadastro da pessoa usuária
# Página: /saude/paciente/cadastrar/
# Tags: @automatizado = roda no Cypress/CI | @manual = executado à mão e evidenciado no Notion
#       @desktop (>1024px) | @mobile (350px a 450px) | @positivo | @negativo

@cadastro
Funcionalidade: Cadastro da pessoa usuária
  Como pessoa usuária da comunidade LGBTQIAPN+
  Quero criar minha conta na Lacrei Saúde
  Para encontrar pessoas profissionais de saúde que me atendam com segurança

  Contexto:
    Dado que estou na página de cadastro

  # A API valida se o domínio do e-mail existe e recebe mensagens (registro MX).
  # Por isso o cadastro positivo usa uma caixa temporária real do mail.tm,
  # e não um domínio reservado como example.com.
  @automatizado @email-temporario @positivo @desktop @mobile @smoke
  Cenário: Cadastro com dados válidos leva à verificação de e-mail
    Dado que criei uma caixa de e-mail temporária
    Quando preencho o formulário de cadastro com o e-mail temporário
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    E clico em "Cadastrar"
    Então devo ver a página de verificação de e-mail
    E devo ver a orientação para confirmar o e-mail cadastrado

  @automatizado @negativo @desktop @mobile
  Cenário: Envio do formulário vazio exibe mensagens de campos obrigatórios
    Quando clico em "Cadastrar" sem preencher nenhum campo
    Então cada campo de texto deve exibir a mensagem "Este campo é obrigatório."
    E devo ver a mensagem "Você precisa concordar com os termos de uso e política de privacidade."
    E devo ver a mensagem "Você deve ter 18 anos ou mais."
    E os campos inválidos devem estar marcados com aria-invalid="true"
    E devo permanecer na página de cadastro

  @automatizado @negativo @desktop
  Cenário: E-mail com domínio inexistente é recusado pela API
    Quando preencho o formulário de cadastro com dados válidos e fictícios
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    E clico em "Cadastrar"
    Então devo ver a mensagem "Os dados enviados são inválidos."
    E devo permanecer na página de cadastro
    # Achado (15/12): a API devolve o motivo real ("O domínio do e-mail parece não existir
    # ou não pode receber e-mails."), mas a tela mostra só a mensagem genérica acima.
    # Sugestão de melhoria: exibir o motivo junto ao campo "E-mail".

  @automatizado @negativo @desktop
  Cenário: E-mail e confirmação de e-mail diferentes
    Quando preencho o formulário de cadastro com dados válidos e fictícios
    E altero o campo "Confirme seu e-mail" para "outro.email@exemplo.com"
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    Então devo ver a mensagem "Os e-mails não correspondem, digite novamente."
    E o botão "Cadastrar" deve estar desabilitado

  @automatizado @negativo @desktop
  Cenário: Senha e confirmação de senha diferentes
    Quando preencho o formulário de cadastro com dados válidos e fictícios
    E altero o campo "Confirme sua senha" para "Outra@Senha123"
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    Então devo ver a mensagem "Senhas incompatíveis, tente novamente."
    E o botão "Cadastrar" deve estar desabilitado

  @automatizado @negativo @desktop
  Cenário: Cadastro sem aceitar os termos de uso
    Quando preencho o formulário de cadastro com dados válidos e fictícios
    E confirmo que tenho 18 anos ou mais
    Então o botão "Cadastrar" deve estar desabilitado
    E devo permanecer na página de cadastro
    # Achado (15/12): o botão fica desabilitado, mas nenhuma mensagem explica o motivo
    # (a caixa de termos ainda não foi "tocada"). Quem usa leitor de tela não sabe o que falta.
    # Sugestão de melhoria: manter o botão habilitado e mostrar o erro ao enviar,
    # ou indicar ao lado do botão o que falta preencher.

  @automatizado @negativo @desktop
  Cenário: Cadastro sem confirmar maioridade
    Quando preencho o formulário de cadastro com dados válidos e fictícios
    E aceito os Termos de uso e a Política de privacidade
    Então o botão "Cadastrar" deve estar desabilitado
    E devo permanecer na página de cadastro

  @automatizado @negativo @desktop
  Esquema do Cenário: Senha que não atende aos critérios mínimos (<criterio>)
    Quando preencho o formulário de cadastro com dados válidos e fictícios
    E altero a senha e a confirmação de senha para "<senha>"
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    Então o campo "Senha" deve ser marcado como inválido
    E o botão "Cadastrar" deve estar desabilitado

    Exemplos:
      | criterio                  | senha       |
      | menos de 8 caracteres     | Ab@1234     |
      | sem letra maiúscula       | senha@1234  |
      | sem letra minúscula       | SENHA@1234  |
      | sem número                | Senha@abcd  |
      | sem caractere especial    | Senha12345  |

  @manual @negativo @desktop @mobile
  Cenário: Cadastro com e-mail já cadastrado
    Quando preencho o formulário usando o e-mail da minha conta de teste já existente
    E aceito os Termos de uso e a Política de privacidade
    E confirmo que tenho 18 anos ou mais
    E clico em "Cadastrar"
    Então devo ver uma mensagem informando que o e-mail já está em uso
    E nenhuma conta duplicada deve ser criada

  @manual @negativo @desktop
  Cenário: E-mail em formato inválido
    Quando preencho "E-mail" e "Confirme seu e-mail" com "emailinvalido"
    E clico em "Cadastrar"
    Então devo ver uma mensagem de formato de e-mail inválido
    # Observação da exploração (14/12): com e-mails iguais e inválidos o formulário
    # exibiu "Os e-mails não correspondem", mensagem que não descreve o erro real.
    # Confirmar na execução manual e, se reproduzir, registrar como bug (Item 7).

  @manual @positivo @desktop @mobile
  Cenário: Critérios de senha são indicados em tempo real
    Quando digito a senha "Senha@123" no campo "Senha"
    Então todos os critérios de senha devem aparecer como atendidos
    E o leitor de tela deve anunciar os critérios (aria-describedby="password1-criteria")

  # O botão "Voltar" usa o histórico do navegador (router.back()).
  # Por isso o cenário começa no login e entra no cadastro por "Criar conta",
  # que é o caminho real da pessoa usuária.
  @automatizado @positivo @desktop
  Cenário: Botão "Voltar" retorna para o login
    Dado que estou na página de login
    Quando clico em "Criar conta"
    E clico em "Voltar"
    Então devo voltar para a página de login

  @manual @negativo @desktop
  Cenário: Botão "Voltar" ao abrir o cadastro por link direto
    Dado que abri o endereço do cadastro direto, sem passar pelo login
    Quando clico em "Voltar"
    Então devo ir para a página de login
    # Achado (15/12): o botão tem aria-label "Voltar para página de login", mas faz
    # "voltar no histórico". Aberto por link direto (ex.: link de e-mail), ele tira a
    # pessoa do site ou leva a uma página em branco. Impacto: Baixo.

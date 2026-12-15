# language: pt
# Fluxo 2: buscar pessoa profissional → contatar pessoa profissional
# Páginas: /saude/paciente/profissionais/buscar/ → /saude/paciente/profissionais/[id]/
#          → /saude/paciente/profissionais/contatar/[id]/
#
# Usa a conta de teste da candidata (USER_EMAIL / USER_PASSWORD) com login
# encapsulado em cy.session(), reaproveitado entre os cenários.
# O envio do contato pede telefone + código de 6 dígitos (SMS), por isso essa etapa
# fica @manual: não disparamos SMS reais pelo CI.
#
# Achado de 14/12: no staging a busca responde 200 com lista vazia para todos os termos
# testados (medico, medicina, medica, gastroenterologista). Os cenários que precisam de
# resultados levam a tag @depende-de-dados e ficam fora do CI até haver profissionais
# cadastrados no staging. Isso evita falso negativo na pipeline.

@busca
Funcionalidade: Buscar e contatar pessoa profissional de saúde
  Como pessoa usuária com login feito
  Quero buscar uma pessoa profissional e ver suas formas de contato
  Para agendar uma consulta com acolhimento

  Contexto:
    Dado que fiz login com minha conta de teste
    E que estou na página de busca de pessoas profissionais

  @automatizado @depende-de-dados @positivo @desktop @mobile
  Cenário: Busca por especialidade retorna resultados
    Quando busco por "Medicina"
    Então devo ver a quantidade de resultados encontrados
    E devo ver ao menos um card de pessoa profissional

  @automatizado @depende-de-dados @positivo @desktop
  Cenário: Abrir o perfil de uma pessoa profissional a partir da busca
    Quando busco por "Medicina"
    E abro o primeiro perfil da lista de resultados
    Então devo ver a página de perfil da pessoa profissional
    E devo ver o botão "Agendar consulta"

  @automatizado @depende-de-dados @positivo @desktop
  Cenário: Iniciar o contato com a pessoa profissional
    Quando busco por "Medicina"
    E abro o primeiro perfil da lista de resultados
    E clico em "Agendar consulta"
    Então devo ver a página de contato da pessoa profissional

  @automatizado @negativo @desktop
  Cenário: Busca sem resultados exibe estado vazio
    Quando busco por "xyzespecialidadeinexistente123"
    Então devo ver a mensagem de pesquisa não encontrada

  @manual @negativo @desktop
  Cenário: Busca com campo vazio
    Quando envio a busca com o campo vazio
    Então a busca não deve ser disparada ou deve exibir orientação para preencher o campo
    # Observado em 14/12: nenhuma chamada à API é feita e a tela não muda (sem orientação).

  @manual @positivo @desktop @mobile
  Cenário: Contatar pessoa profissional com telefone e código de verificação
    Dado que estou na página de contato de uma pessoa profissional
    Quando informo um número de celular válido de teste
    E informo o código de 6 dígitos recebido por SMS
    Então devo ver os canais de contato (WhatsApp e/ou telefone) da pessoa profissional

  @manual @negativo @desktop
  Cenário: Contato com telefone de DDD inválido
    Dado que estou na página de contato de uma pessoa profissional
    Quando informo o celular "(00) 91234-5678"
    Então devo ver uma mensagem de DDD inválido

  @manual @negativo @desktop
  Cenário: Código de verificação incompleto
    Dado que solicitei o código de verificação
    Quando informo apenas 5 dígitos do código
    Então o botão de confirmação deve continuar desabilitado

  @manual @positivo @mobile
  Cenário: Busca e contato em viewport mobile (390px)
    Dado que estou em um viewport de 390 x 844
    Quando busco por "Medicina" e abro o primeiro perfil
    Então o card do perfil e o botão "Agendar consulta" devem ocupar a largura total
    E não deve haver rolagem horizontal

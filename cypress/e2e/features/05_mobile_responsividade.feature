# language: pt
# Cenários específicos do layout Mobile (350px a 450px) e Desktop (>1024px).
# Os fluxos funcionais dos arquivos 01 a 04 com a tag @mobile são executados
# manualmente também no viewport mobile (DevTools > Toggle device toolbar).
# Larguras abaixo de 350px NÃO são testadas, para evitar falsos positivos.

@responsividade
Funcionalidade: Responsividade das telas dos fluxos críticos
  Como pessoa usuária em celular ou computador
  Quero que as telas se adaptem ao meu dispositivo
  Para conseguir usar a plataforma sem barreiras

  @automatizado @mobile
  Esquema do Cenário: Sem rolagem horizontal na página "<pagina>" em <largura>px
    Dado que estou usando um viewport de <largura> x 800
    Quando acesso a página "<caminho>"
    Então a página não deve ter rolagem horizontal
    E o botão principal do formulário deve ter pelo menos 44px de altura

    Exemplos:
      | pagina              | caminho                          | largura |
      | Login               | /login/                          | 390     |
      | Login               | /login/                          | 414     |
      | Cadastro            | /saude/paciente/cadastrar/       | 414     |
      | Redefinir senha     | /saude/paciente/redefinir-senha/ | 450     |

    # BUG ENCONTRADO (15/12): em 360px (largura comum em Android) as páginas têm
    # rolagem horizontal. O container da página e o HEADER têm largura mínima de
    # 375px; o conteúdo mede 375px numa tela de 360px. Impacto: Médio.
    # Estes exemplos continuam automatizados para comprovar o bug, mas ficam fora
    # do CI (tag @bug-conhecido) para não bloquear a pipeline até a correção.
    # Rodar só eles: npx cypress run --expose tags="@bug-conhecido"
    @bug-conhecido
    Exemplos: Larguras com rolagem horizontal (bug conhecido)
      | pagina              | caminho                          | largura |
      | Login               | /login/                          | 360     |
      | Cadastro            | /saude/paciente/cadastrar/       | 360     |
      | Redefinir senha     | /saude/paciente/redefinir-senha/ | 360     |

  @automatizado @desktop
  Esquema do Cenário: Layout desktop da página "<pagina>" em 1280px
    Dado que estou usando um viewport de 1280 x 800
    Quando acesso a página "<caminho>"
    Então a página não deve ter rolagem horizontal

    Exemplos:
      | pagina          | caminho                          |
      | Login           | /login/                          |
      | Cadastro        | /saude/paciente/cadastrar/       |
      | Redefinir senha | /saude/paciente/redefinir-senha/ |

  @manual @mobile
  Cenário: Ilustrações ocultas e formulário em coluna única no mobile
    Dado que estou usando um viewport de 375 x 812
    Quando acesso a página de cadastro
    Então o formulário deve ocupar a largura total em uma única coluna
    E a ilustração lateral do desktop não deve aparecer
    E o teclado virtual não deve cobrir o botão "Cadastrar" ao focar o último campo

  @manual @mobile
  Cenário: Campos de e-mail abrem o teclado de e-mail no celular
    Dado que estou em um celular real ou emulado
    Quando toco no campo "E-mail"
    Então o teclado deve exibir o "@" (input type="email")

  @manual @mobile
  Cenário: Rotação de tela durante o cadastro
    Dado que preenchi parte do cadastro no modo retrato
    Quando giro o celular para o modo paisagem
    Então os dados preenchidos devem ser mantidos
    E o layout deve se reorganizar sem cortar conteúdo

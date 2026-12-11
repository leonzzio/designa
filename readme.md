# Designa

![Ícone do Designa](screenshots/Designaicon.png)

O **Designa** é um aplicativo desktop desenvolvido para auxiliar irmãos que têm a responsabilidade de preparar as folhas de designações da congregação.

Seu objetivo é simplificar e agilizar o processo de criação, organização e edição dessas folhas, tornando essas tarefas mais práticas no dia a dia.

## Tecnologias utilizadas

- **Electron:** desenvolvimento da aplicação desktop.
- **Axios:** realização de requisições HTTP para obtenção de informações.
- **Cheerio:** extração e processamento de informações utilizadas na busca de tópicos para a reunião do meio de semana.

## Funcionalidades

Atualmente, o aplicativo possui três áreas principais: **Início, Meio de Semana e Fim de Semana**.

Cada uma delas foi desenvolvida pensando nas necessidades de quem frequentemente tem a responsabilidade de preparar essas folhas e atualizar o quadro de anúncios da congregação.

## Início

Esta é a área inicial do aplicativo. Nela, é possível acessar algumas configurações, gerenciar o banco de dados utilizado pelo sistema de preenchimento automático (*autocomplete*) e encontrar os meios de contato do desenvolvedor.

![Tela inicial](screenshots/inicio.png)

**Observação sobre a versão 1.0.0:**

Algumas funcionalidades ainda não estão disponíveis para interação:

- Alteração de idioma, fonte e tema.
- Importação e exportação de dados.

Essas funcionalidades estão previstas para futuras atualizações.

## Meio de Semana

Nesta área, você pode selecionar um mês e, em seguida, escolher a semana desejada para criar as folhas de designações.

![Seleção de mês e semana](screenshots/mes-semana.png)

Após selecionar uma semana, o aplicativo gera a respectiva folha de designações, permitindo preencher os nomes dos participantes de cada parte.

A área também conta com um sistema de preenchimento automático, utilizando um banco de dados que pode ser criado e gerenciado pelo próprio usuário na aba Início.

![Folha de designações](screenshots/designação.png)

Além disso, ao lado de cada semana, existe uma opção para gerar uma folha informando que não haverá reunião naquela semana.

![Folha de semana sem reunião](screenshots/sem-reunião.png)

## Fim de Semana

Nesta área, é possível gerar tabelas para organizar os discursos do fim de semana.

Basta selecionar o dia da reunião e o mês desejado para que o aplicativo gere automaticamente uma tabela configurada de acordo com aquele mês.

![Tabela de discursos](screenshots/tabela.png)

No painel de ferramentas, localizado à esquerda, estão disponíveis três opções:

- **Remover linha/tabela:** permite excluir linhas específicas ou remover uma tabela inteira.
- **Adicionar linha:** permite adicionar novas linhas à tabela.
- **PDF:** permite baixar a tabela em formato PDF.

![Ferramenta de adicionar linha](screenshots/op1.png)

![Ferramenta de remover linha](screenshots/op2.png)

**Dica:** na coluna "Tema", você pode digitar apenas o número de um discurso e pressionar `TAB` para que o título correspondente seja preenchido automaticamente.

## Disponibilidade

Em breve, o aplicativo estará disponível na Microsoft Store.

Para encontrá-lo, basta pesquisar por **Designa** e procurar pelo seguinte ícone:

![Ícone do Designa](screenshots/Designaicon.png)

## Download

[Baixar Designa 1.0.0 Beta](https://github.com/leonzzio/designa/releases/tag/mvp)

## Melhorias planejadas

Algumas ideias para futuras versões do aplicativo (sem promessas, ok?):

- Implementar a importação e exportação de arquivos de dados.
- Criar uma nova área para organizar designações específicas de irmãos, como volante, dirigente, indicador etc.
- Disponibilizar uma versão offline da reunião do meio de semana.
- Criar uma área para consultar as designações de cada pessoa, permitindo visualizar todas as partes atribuídas a um determinado irmão.
- Adicionar opções de personalização de fonte e tema.
- Adicionar suporte a outro idioma.
- Permitir salvar as folhas de designações em formato de imagem.

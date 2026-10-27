# Coisas que quero adicionar (talvez)
 
- Dar opções de salvamento como pdf e png [Feito]
- Gerar arquivo que salva todos os dados importantes do app
    - Isso permitirá que eu carregue esse arquivo em outro computador e restaurar todos os dados
    
- banco de dados global

# Fim de semana
 
- Ainda ta dando um porblema estranho, quando eu clico na borda de um dos botões a tela fica branca concerte isso
    - Ideia para otimização
        - o codigo deve buscar os dados no banco de dados assim que o app abrir, enquanto eu ainda estou no home, isso pode agilizar a visualização das informações
        na tela assim que o user clicar no botão
        - Pense se é uma boa o codigo buscar dados e ja aplicar no html enquanto estou no home, ou se deve apenas buscar no html e deixar na memoria, e so quando eu clicar na opção ele deve injetar o html, ou se poded deixar assim mesmo
/* Sugestões de estratégias pesquisadas em guias públicos, resumidas em português.
   Nomes de lugar: em português, com o nome que aparece no radar do jogo entre parênteses.
   O admin do time pode importar e editar; as do time ficam no banco (tabela team_strats). */
window.QG_MAPAS = [
  { id: 'mirage', nome: 'Mirage',
    lugares: [
      ['Rampa (A Ramp / A Main)', 'Entrada principal do TR para o bomb A, saindo do lado TR.'],
      ['Palácio (Palace)', 'Sala elevada à direita do A para quem vem do TR; segunda entrada para o A.'],
      ['Escada (Stairs)', 'Escada no fundo do bomb A, por onde o CT chega vindo do Jungle.'],
      ['Jungle', 'Área coberta entre o Conector e o bomb A; o CT costuma ficar ali.'],
      ['Base CT (CT)', 'Saída do lado CT para o bomb A; a smoke do "CT" tapa essa entrada.'],
      ['Tetris', 'Blocos de madeira logo na entrada do A pela Rampa.'],
      ['Ticket / Firebox', 'Cabine e caixas no canto do bomb A usadas pelo CT para se esconder.'],
      ['Meio de cima (Top Mid)', 'Começo do Meio, perto da saída TR.'],
      ['Janela (Window)', 'Janela alta no Meio, de onde o CT (às vezes de AWP) olha o Meio.'],
      ['Conector (Connector)', 'Corredor que liga o Meio/Janela ao Jungle (lado A).'],
      ['Short / Passarela (Catwalk)', 'Caminho elevado do Meio que leva até o bomb B.'],
      ['Apês (Apartments / Apps)', 'Prédio que leva o TR até o bomb B.'],
      ['Mercado / Cozinha (Market / Kitchen)', 'Loja ao lado do bomb B, caminho de rotação do CT.'],
      ['Banco (Bench)', 'Banco no bomb B, bom lugar para segurar depois de plantar.'],
      ['Van', 'Van estacionada no bomb B.']],
    sug: [
    { lado: 'TR', titulo: 'Execução A simples (Rampa + Palácio)', passos: [
      'Antes de entrar, pressione o Meio ou o Conector (Connector) para segurar as rotações do CT.',
      'Smokes clássicas do A: Escada (Stairs), base CT (CT) e Jungle.',
      'Entrar pela Rampa (A Ramp) e pelo Palácio (Palace) ao mesmo tempo.',
      'Limpar quem já está dentro do bomb: não olhar só para o Jungle e a base CT.'],
      fonte: ['EXPCARRY — Mirage guide', 'https://expcarry.com/cs2-mirage-map-guide'] },
    { lado: 'TR', titulo: 'B combinando Apês + Short + Meio', passos: [
      'Rush de 5 só pelos Apês (Apartments) é fácil de punir com utilitária e fogo cruzado.',
      'O B fica mais forte combinando Apês, Passarela (Short) e controle do Meio.',
      'Limpar os Apês antes de focar no Mercado/Cozinha (Market/Kitchen).',
      'Banco (Bench) e Van são bons lugares para segurar depois de plantar.'],
      fonte: ['EXPCARRY — Mirage guide', 'https://expcarry.com/cs2-mirage-map-guide'] },
    { lado: 'TR', titulo: 'Finta no A, rush no B', passos: [
      'Jogar smokes e flashes no A para parecer uma entrada de verdade.',
      '1 jogador vai aos Apês (Apartments) do B e joga utilitária para fingir presença.',
      'Quando o CT rodar para o A, o resto do time volta rápido e entra no B.'],
      fonte: ['Fórum Steam — estratégias de Mirage', 'https://steamcommunity.com/app/730/discussions/0/3834296416930640921'] }] },
  { id: 'inferno', nome: 'Inferno',
    lugares: [
      ['Banana', 'Corredor comprido e curvo que leva o TR até o bomb B. É a área mais disputada do mapa.'],
      ['Meia-parede (Half Wall)', 'Murinho no meio da Banana, usado como cobertura.'],
      ['Carro (Car)', 'Carro no fim da Banana, já perto do bomb B.'],
      ['Caixões (Coffins)', 'Caixas compridas (parecem caixões) no fundo do bomb B, lado do CT.'],
      ['Base CT (CT)', 'Entrada do CT no bomb B; a smoke do "CT" tapa essa entrada.'],
      ['Construção / Escuro (Construction / Dark)', 'Área coberta no canto do bomb B.'],
      ['Apês (Apartments / Apps)', 'Prédio por onde o TR chega ao bomb A por cima.'],
      ['Sacada (Balcony)', 'Varanda na saída dos Apês, de frente para o bomb A.'],
      ['Buraco (Pit)', 'Área rebaixada no canto do bomb A.'],
      ['Biblioteca (Library)', 'Sala no fundo do bomb A, do lado do CT.'],
      ['Arco (Arch)', 'Passagem em arco que liga o Meio/Long ao lado CT do A.'],
      ['Short', 'Atalho do Meio direto para o bomb A.']],
    sug: [
    { lado: 'TR', titulo: 'Controle da Banana (sem afobação)', passos: [
      'Entrar na Banana trocando o primeiro contato: ninguém vai sozinho.',
      'Ganhar espaço até a Meia-parede (Half Wall) e o Carro (Car).',
      'Parar e avaliar antes de correr para o B.',
      'Ter a Banana não obriga a atacar o B: dá para segurar e fazer o CT decidir.'],
      fonte: ['EXPCARRY — Inferno guide', 'https://expcarry.com/cs2-inferno-map-guide'] },
    { lado: 'TR', titulo: 'Execução B depois da Banana', passos: [
      'Só depois de dominar a Banana.',
      'Smoke na base CT (CT) e nos Caixões (Coffins) para isolar o bomb.',
      'Como os bombs são apertados, molotov depois de plantar é comum.'],
      fonte: ['MetaBot — Inferno guide', 'https://metabot.gg/en/cs2/guides/cs2-inferno-guide'] },
    { lado: 'CT', titulo: 'Divisão padrão do CT', passos: [
      'O padrão é 2 jogadores no B e 3 no A.',
      'Só 1 jogador segurando o B é arriscado, mas funciona se o TR estiver tendo dificuldade para tomar a Banana.'],
      fonte: ['Profilerr / PirateSwap — Inferno', 'https://profilerr.net/how-to-play-on-inferno-in-csgo-best-strategies-for-ct-side-and-t-side'] }] },
  { id: 'dust2', nome: 'Dust2',
    lugares: [
      ['Long (A Long / Long Doors)', 'Corredor comprido com portas que leva o TR ao bomb A pelo lado de fora.'],
      ['Short / Passarela (Catwalk)', 'Caminho elevado do Meio até o bomb A.'],
      ['Lower (Lower Tunnels)', 'Túnel de baixo, que liga o spawn TR ao Meio e ao B.'],
      ['Túnel de cima (Upper Tunnels)', 'Túnel que sai direto no bomb B.'],
      ['Base CT / Cruzamento (CT / Cross)', 'Passagem do CT para o A; a smoke "Cross" tapa a visão de quem cruza.'],
      ['Buraco (Pit)', 'Área rebaixada no fim do Long.'],
      ['Porta do B (B Doors)', 'Porta por onde o CT chega ao bomb B.'],
      ['Janela (Window)', 'Janela alta no bomb B, de onde o CT olha a saída do Túnel.'],
      ['Xbox', 'Caixa no meio do mapa, ponto de controle do Meio.']],
    sug: [
    { lado: 'TR', titulo: 'Padrão de começo de round', passos: [
      '1 no Long, 1 no B e 2 descendo pelo Lower (Lower Tunnels): o primeiro objetivo é tomar a Passarela (Short).'],
      fonte: ['Red Bull — Dust2 tips', 'https://www.redbull.com/gb-en/csgo-dust-2-tips-guide'] },
    { lado: 'TR', titulo: 'Execução A simples', passos: [
      'Pegar o Long ou fazer pressão suficiente nele.',
      'Tomar a Passarela (Short) pelo Meio.',
      'Smoke na base CT / cruzamento (Cross).',
      'Flash por cima do A.',
      'Entrar pelo Long e pela Passarela juntos.'],
      fonte: ['EXPCARRY — Dust II guide', 'https://expcarry.com/cs2-dust-2-map-guide'] },
    { lado: 'TR', titulo: 'Execução B simples', passos: [
      'Pegar o controle do Túnel de cima (Upper Tunnels).',
      'Um jogador de olho em quem pode vir por trás pelo Lower/Meio.',
      'Smoke na Porta do B (B Doors) e isolar ou cegar a Janela (Window).',
      'Flashes por cima do bomb e molotov nos cantos próximos.'],
      fonte: ['EXPCARRY — Dust II guide', 'https://expcarry.com/cs2-dust-2-map-guide'] },
    { lado: 'TR', titulo: '"BBB" (rush de 5 no B)', passos: [
      'Os 5 juntos no Túnel de cima (Upper Tunnels), entrando ao mesmo tempo e o mais rápido possível.',
      'Só vale em pistol, eco ou quando só 1 CT (ou nenhum) estiver no B.'],
      fonte: ['Dignitas — Dust2 T-side defaults', 'https://dignitas.gg/articles/default-strategies-for-t-side-on-de_dust2'] }] },
  { id: 'ancient', nome: 'Ancient',
    lugares: [
      ['Meio de cima (Top Mid)', 'Começo do Meio, perto do lado TR.'],
      ['Donut', 'Sala redonda entre o Meio e o bomb A; quem controla o Donut pressiona o A pelo lado.'],
      ['Caverna (Cave)', 'Passagem do Meio que sai perto do bomb B.'],
      ['A Main', 'Corredor estreito, entrada principal do TR no bomb A.'],
      ['Rampa do B (B Ramp)', 'Rampa por onde o TR chega ao bomb B.'],
      ['Base CT (CT)', 'Entrada do CT em cada bomb; a smoke do "CT" tapa essa entrada.'],
      ['Pilar (Pillar)', 'Pilar no bomb B, usado como cobertura.']],
    sug: [
    { lado: 'TR', titulo: 'Plano geral: Meio primeiro', passos: [
      'Controlar o Meio e fazer pressão no Donut e na Caverna (Cave).',
      'Assim o CT precisa defender cada bomb de mais de uma direção.'],
      fonte: ['EXPCARRY — Ancient guide', 'https://expcarry.com/cs2-ancient-map-guide'] },
    { lado: 'TR', titulo: 'Utilitária base (Meio, A e B)', passos: [
      'Do spawn TR: smokes no Meio de cima (Top Mid) e no Donut para pegar o Meio.',
      'Do A Main: smokes no Donut e na base CT para a execução do A.',
      'Duas smokes no bomb B para entrar pela Rampa do B (B Ramp).'],
      fonte: ['MetaBot — Ancient guide', 'https://metabot.gg/en/cs2/guides/cs2-ancient-guide'] },
    { lado: 'TR', titulo: 'Depois de plantar no B', passos: [
      'Limpar os cantos do lado CT antes de plantar.',
      'Segurar a entrada do CT no B e a ligação com o Meio para atrasar a rotação.'],
      fonte: ['VP Esports — Ancient guide', 'https://vpesports.com/cs/cs2-ancient-guide-callouts-mid-control-and-executes/'] }] },
  { id: 'anubis', nome: 'Anubis',
    lugares: [
      ['Meio (Mid)', 'Área central com a ponte e a água.'],
      ['Canal (Canal / Water)', 'Caminho pela água no meio do mapa, liga os dois lados.'],
      ['A Main', 'Entrada principal do TR no bomb A.'],
      ['Fonte (Fountain)', 'Fonte no bomb A; molotov ali tira quem defende o A.'],
      ['Barco (Boat)', 'Barco perto da entrada do A; o CT joga molotov ali para atrasar o TR.'],
      ['B Main', 'Entrada principal do TR no bomb B.'],
      ['Portão (Gate)', 'Portão na entrada do bomb B.'],
      ['Pilar (Pillar)', 'Pilar no bomb B, onde o CT costuma se esconder.']],
    sug: [
    { lado: 'TR', titulo: 'Controle do centro primeiro', passos: [
      'Brigar pelo Meio e pelo Canal antes de decidir o bomb.',
      'Depois de ganhar o Meio, não correr automaticamente para o bomb mais perto.'],
      fonte: ['EXPCARRY — Anubis guide', 'https://expcarry.com/cs2-anubis-map-guide'] },
    { lado: 'TR', titulo: 'Utilitária de entrada', passos: [
      'Molotov na Fonte (Fountain) para tirar quem defende o A.',
      'Molotov no Pilar (Pillar) para tirar quem defende o B.',
      'Pop-flash por cima da parede do A Main antes de entrar; flash pelo Portão (Gate) antes de entrar no B.'],
      fonte: ['bo3.gg — Anubis guide', 'https://bo3.gg/id/articles/guide-to-anubis'] },
    { lado: 'CT', titulo: 'Setup e utilitária do CT', passos: [
      'Divisão 2-1-2 (2 no A, 1 no Meio, 2 no B) ou 1-1-3.',
      'Molotov no Barco (Boat) para atrasar entrada no A; molotov no B Main para atrasar o B.'],
      fonte: ['bo3.gg — Anubis guide', 'https://bo3.gg/tl/articles/guide-to-anubis'] }] },
  { id: 'nuke', nome: 'Nuke',
    lugares: [
      ['Lado de fora (Outside)', 'Pátio aberto entre os prédios; caminho do TR para o Secreto e a Rampa.'],
      ['Lobby', 'Sala na entrada do prédio, de onde o TR vai para o A (em cima).'],
      ['Mini', 'Sala pequena do lado CT, de onde se vê o Lado de fora.'],
      ['Garagem (Garage)', 'Galpão no Lado de fora, do lado CT.'],
      ['Secreto (Secret)', 'Passagem do Lado de fora que leva ao bomb B (embaixo).'],
      ['Casinha (Hut)', 'Pequena sala na entrada do bomb A.'],
      ['Heaven', 'Passarela alta em cima do bomb A, de onde o CT olha o bomb.'],
      ['Rampa (Ramp)', 'Rampa que desce do A para o bomb B.'],
      ['Duto (Vent)', 'Duto de ventilação que liga o A (em cima) ao B (embaixo).']],
    sug: [
    { lado: 'TR', titulo: 'Começar pelo Lado de fora ou pelo Lobby', passos: [
      'A parede de smokes do Lado de fora (Outside), jogada do spawn TR, tapa a visão do CT na Mini e na Garagem (Garage).',
      'Com isso o time atravessa o pátio até o Secreto (Secret) com segurança.'],
      fonte: ['MetaBot — Nuke guide', 'https://metabot.gg/en/cs2/guides/cs2-nuke-guide'] },
    { lado: 'TR', titulo: 'Pressão no mapa todo antes de decidir', passos: [
      'Smokes do Lado de fora, controle do Lobby, pressão na Rampa, descida pelo Duto (Vent) e divisão no fim do round.',
      'O objetivo é fazer o CT adivinhar, em vez de forçar uma porta só.'],
      fonte: ['Boostroom — Nuke guide', 'https://boostroom.com/blog/nuke-guide-cs2-ct-setups-t-execs-and-rotations'] },
    { lado: 'CT', titulo: 'Setup padrão 2-1-1-1', passos: [
      '2 no A: um na Casinha (Hut) ou na entrada principal, outro na Heaven.',
      '1 no Lado de fora (Outside), vigiando o pátio pela Garagem ou pelo Secreto.',
      '1 segurando a Rampa e 1 segurando o B (embaixo).'],
      fonte: ['MetaBot — Nuke guide', 'https://metabot.gg/en/cs2/guides/cs2-nuke-guide'] }] }
];

window.QG_FUNCOES = [
  { id: 'entry',  nome: 'Entry',    d: 'Primeiro a entrar no bomb. Abre espaço e força a troca; o segundo jogador precisa vir logo atrás.' },
  { id: 'suporte',nome: 'Suporte',  d: 'Joga a utilitária (smokes e flashes) para o time e entra logo depois para trocar.' },
  { id: 'awp',    nome: 'AWP',      d: 'Segura ângulos longos e pega a primeira kill com o rifle de precisão.' },
  { id: 'lurker', nome: 'Lurker',   d: 'Joga sozinho do outro lado do mapa: passa info e corta a rotação do CT.' },
  { id: 'igl',    nome: 'IGL',      d: 'Capitão em jogo: decide o bomb, a economia e organiza as calls.' },
  { id: 'ancora', nome: 'Âncora',   d: 'No CT, segura o bomb sozinho ou em dupla e espera ajuda sem morrer cedo.' }
];

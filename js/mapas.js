/* Estratégias simples e didáticas por mapa (texto próprio do QG Stats).
   Lineups com vídeo: link para o csnades.gg de cada mapa. */
window.QG_MAPAS = [
  {
    id: 'mirage', nome: 'Mirage',
    ideia: 'Mapa para começar: três caminhos claros (A, Meio e B) e smokes fáceis de aprender.',
    tr: [
      { t: 'Padrão (começo de round)', p: [
        '1 jogador no A Main (rampa) só segurando, sem entrar.',
        '1 no Palácio, também só segurando.',
        '2 no Meio: um joga a smoke na Janela e os dois tomam o Top Mid com calma.',
        '1 nos Apartamentos do B, ouvindo e passando info.',
        'Até 1:00 no relógio ninguém troca tiro à toa. Com a info, o IGL chama o bomb.'] },
      { t: 'Execução A (simples)', p: [
        'Utilitária: smoke no CT, smoke no Jungle/Connector e smoke na Escada (Stairs).',
        'Flash por cima do A Main antes de entrar.',
        '3 entram pelo A Main (Ramp e Tetris) e 2 pelo Palácio, juntos.',
        'O primeiro a entrar (Entry) checa o Default e o Ticket; o segundo vem logo atrás para trocar.',
        'Bomba no Default e jogar o pós-plant de Tetris, Palácio e Rampa.'] },
      { t: 'Execução B (rush controlado)', p: [
        'Utilitária: smoke na janela do Market e smoke na porta do Market (Kitchen).',
        'Molotov no Banco (Bench) e flash por cima dos Apartamentos.',
        '4 saem juntos dos Apartamentos; 1 fica no Meio/Short para cortar a rotação.',
        'Entrar todos em menos de 3 segundos: o rush só funciona se for junto.',
        'Bomba atrás da Van ou no Default do B.'] }],
    ct: [
      'A (2 jogadores): um no Ticket/Firebox segurando o A Main, outro no Jungle segurando Palácio e Connector.',
      'Meio (1): Janela ou Connector. Se tiver AWP, ele fica aqui.',
      'B (2): um no Banco/Market segurando os Apartamentos, outro no Short.',
      'Regra de ouro: viu 3 ou mais num bomb, avisa na hora; o Meio é o primeiro a rodar.',
      'Smoke e molotov para atrasar o rush são mais importantes que tentar matar.'],
    util: ['Smoke Janela (Meio) — a mais importante do TR', 'Smokes CT, Jungle e Stairs para o A', 'Smoke Market e molotov Banco para o B']
  },
  {
    id: 'inferno', nome: 'Inferno',
    ideia: 'Mapa de corredores apertados: utilitária e jogar perto do time decidem quase tudo.',
    tr: [
      { t: 'Padrão', p: [
        '2 na Banana: um joga molotov/incendiária no Car e os dois avançam com calma.',
        '2 nos Apartamentos (lado A), segurando o Balcony.',
        '1 no Meio (Second Mid), passando info.',
        'Dominar a Banana é o objetivo número 1 do TR.'] },
      { t: 'Execução B (pela Banana)', p: [
        'Utilitária: smoke no CT e smoke nos Coffins.',
        'Molotov no New Box / Construção e flash por cima da Banana.',
        '4 entram pela Banana juntos; 1 fica nos Apartamentos como lurker.',
        'Planta atrás do Fountain ou no Default e segura o retake pela Banana e pelo CT.'] },
      { t: 'Execução A', p: [
        'Utilitária: smoke na Arch, smoke na Library e molotov no Pit.',
        'Flash por cima do Short/Apartamentos.',
        '3 saem dos Apartamentos (Balcony) e 2 pelo Short/Meio, juntos.',
        'Planta no Default do A e um jogador segura a Arch para o retake.'] }],
    ct: [
      'B (2): começar com molotov na Banana para atrasar; depois um no Coffins e outro no Car/Dark.',
      'A (2): um no Pit/Library e outro nos Apartamentos/Short.',
      'Arch / Meio (1): jogador que roda para onde precisar.',
      'Se a Banana cair cedo, avisa e o B recua para esperar ajuda — não morre sozinho.'],
    util: ['Molotov no Car (TR) e molotov na Banana (CT)', 'Smokes CT e Coffins para o B', 'Smokes Arch e Library para o A']
  },
  {
    id: 'dust2', nome: 'Dust2',
    ideia: 'O mais simples de todos: bom para treinar trade, timing e entrar juntos.',
    tr: [
      { t: 'Padrão', p: [
        '2 no Long: um abre a porta com calma, de preferência com flash.',
        '1 no Short/Catwalk.',
        '2 no Túnel (B), ouvindo.',
        'Primeiro pegar o controle do Long ou do Túnel, depois decidir o bomb.'] },
      { t: 'Execução A pelo Long', p: [
        'Utilitária: smoke no CT (Cross) e flash por cima do canto do Long.',
        '3 vão pelo Long e 2 pelo Short, entrando ao mesmo tempo.',
        'Quem entra primeiro checa o Pit e o Car; o segundo troca imediatamente.',
        'Planta no Default e segura o Long e o Short.'] },
      { t: 'Execução B pelo Túnel', p: [
        'Utilitária: smoke na porta do B (CT) e smoke na Janela.',
        'Flash por cima saindo do Túnel.',
        '4 ou 5 saem juntos do Túnel; se for 4, o 5º faz barulho no Meio/Long.',
        'Planta no Default ou atrás da caixa e segura o Túnel e a porta.'] }],
    ct: [
      'A (2): um no Long (canto ou Pit), outro no Short/Goose.',
      'Meio (1): o AWP olhando a porta do Meio, ou um jogador no CT pronto para rodar.',
      'B (2): um na Janela/Plataforma e outro perto da porta do Túnel.',
      'Perdeu o duelo do Long? Avisa rápido: o Meio roda para o A.'],
    util: ['Smoke CT (Cross) para o A Long', 'Smokes porta do B e Janela', 'Flash para abrir o Long']
  },
  {
    id: 'ancient', nome: 'Ancient',
    ideia: 'Mapa com o Meio muito importante: quem controla o Meio escolhe o bomb.',
    tr: [
      { t: 'Padrão', p: [
        '2 pelo Meio, com smoke e flash para pegar o controle com calma.',
        '2 no A Main, segurando.',
        '1 no B (rampa), passando info.',
        'Controle do Meio primeiro: dali dá para ir aos dois bombs.'] },
      { t: 'Execução A', p: [
        'Utilitária: smoke no CT do A e smoke no Donut, molotov no canto do site.',
        '3 entram pelo A Main e 2 pelo Donut, juntos.',
        'Planta no Default e segura as saídas do CT e do Meio.'] },
      { t: 'Execução B', p: [
        'Utilitária: smoke no CT do B e smoke na Cave (saída do Meio).',
        'Molotov no Pillar e flash por cima da rampa.',
        '4 pela rampa do B e 1 pelo Meio para cortar a rotação.',
        'Planta no Default e segura a Cave e o CT.'] }],
    ct: [
      'A (2): um no site olhando o A Main, outro perto do Donut.',
      'Meio (1): o jogador mais importante; com ajuda de utilitária, segura o Meio.',
      'B (2): um no Pillar/site e outro olhando a rampa ou a Cave.',
      'Perdeu o Meio? Avisa: os dois bombs ficam expostos.'],
    util: ['Smoke e flash para tomar o Meio', 'Smokes CT e Donut para o A', 'Smokes CT e Cave para o B']
  },
  {
    id: 'anubis', nome: 'Anubis',
    ideia: 'Mapa aberto com muita água no Meio: rotações longas para o CT, bom para executar rápido.',
    tr: [
      { t: 'Padrão', p: [
        '2 pelo Meio (ponte e água), pegando controle com calma.',
        '2 no B Main, segurando.',
        '1 no A Main, ouvindo.',
        'Executar rápido depois do controle: o CT demora para rodar.'] },
      { t: 'Execução A', p: [
        'Utilitária: smoke no CT do A e smoke na Heaven/Walkway.',
        'Flash por cima do A Main.',
        '3 pelo A Main e 2 pelo Meio (Connector), juntos.',
        'Planta no Default e segura o CT e a Heaven.'] },
      { t: 'Execução B', p: [
        'Utilitária: smoke no CT do B e smoke nas Ruínas/Pilar.',
        'Molotov no canto do site e flash por cima do B Main.',
        '4 pelo B Main e 1 pelo Meio/água.',
        'Planta no Default e segura o B Main e o CT.'] }],
    ct: [
      'A (2): um segurando o A Main e outro na Heaven/Walkway.',
      'Meio (1): segura a ponte/água e é o primeiro a rodar.',
      'B (2): um olhando o B Main e outro nas Ruínas/Pilar.',
      'Como as rotações são longas, peça ajuda cedo — não espere morrer.'],
    util: ['Smoke e flash no Meio', 'Smokes CT e Heaven para o A', 'Smokes CT e Ruínas para o B']
  },
  {
    id: 'nuke', nome: 'Nuke',
    ideia: 'Mapa de dois andares (A em cima, B embaixo): comunicação clara sobre "em cima" e "embaixo" é tudo.',
    tr: [
      { t: 'Padrão', p: [
        '2 no Outside, com smoke para atravessar com segurança.',
        '2 no Lobby/Squeaky, segurando o A.',
        '1 na Rampa (caminho do B), ouvindo.',
        'Sempre dizer se a info é "em cima" (A) ou "embaixo" (B).'] },
      { t: 'Execução A (em cima)', p: [
        'Utilitária: smoke cobrindo a Heaven e flash por cima do Hut.',
        '3 entram pelo Hut e pelo Squeaky juntos; 2 seguram a Rampa e o Outside.',
        'Planta no Default e segura o Hut, o Squeaky e a Heaven.'] },
      { t: 'Execução B (embaixo, pela Rampa)', p: [
        'Utilitária: smoke e molotov no fim da Rampa, flash antes de descer.',
        '4 descem a Rampa juntos; 1 faz barulho no Outside.',
        'Planta e segura as saídas do B (Rampa, Vent e Secret).'] }],
    ct: [
      'A (2–3): Nuke é o mapa em que o A costuma ter mais gente — um na Heaven, um no Hut/site.',
      'Outside (1): segura a travessia com AWP ou utilitária.',
      'Rampa (1): segura a Rampa e avisa se descerem para o B.',
      'B: pelo menos 1 para não deixar o bomb de baixo vazio.'],
    util: ['Smoke para atravessar o Outside', 'Smoke Heaven e flash Hut para o A', 'Molotov e smoke no fim da Rampa']
  }
];

window.QG_FUNCOES = [
  { id: 'entry',  nome: 'Entry',    d: 'Primeiro a entrar no bomb. Abre espaço e força a troca; o segundo jogador precisa vir logo atrás.' },
  { id: 'suporte',nome: 'Suporte',  d: 'Joga a utilitária (smokes e flashes) para o time e entra logo depois para trocar.' },
  { id: 'awp',    nome: 'AWP',      d: 'Segura ângulos longos e pega a primeira kill com o rifle de precisão.' },
  { id: 'lurker', nome: 'Lurker',   d: 'Joga sozinho do outro lado do mapa: passa info e corta a rotação do CT.' },
  { id: 'igl',    nome: 'IGL',      d: 'Capitão em jogo: decide o bomb, a economia e organiza as calls.' },
  { id: 'ancora', nome: 'Âncora',   d: 'No CT, segura o bomb sozinho ou em dupla e espera ajuda sem morrer cedo.' }
];

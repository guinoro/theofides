/* Caminho da Quaresma de 2027: textos e datas. Só entram aqui os dias já escritos; a tela inicial ignora os que faltam.
   Versículos: texto da Bíblia do aplicativo, conferido por busca exata. Catecismo: números conferidos no site da Santa Sé. */
export const start = [2027, 1, 10]; /* Quarta-feira de Cinzas, 10 de fevereiro (mês começa em zero) */
export const total = 46;
const catechism = 'https://www.vatican.va/archive/cathechism_po/index_new/';
const penance = catechism + 'p2s2cap1_1420-1532_po.html', christ = catechism + 'p1s2cap2_422-682_po.html';

export const days = [
  {title:'Mesmo agora', ref:'Joel 2,12', href:'#biblia/JOL/2/12',
    text:'“Ainda assim, mesmo agora”, diz o SENHOR, “voltem-se para mim de todo o seu coração, com jejum, com choro e com lamento.”',
    body:['Hoje a Igreja coloca cinzas na cabeça dos fiéis. Elas lembram que a vida passa e que ainda dá tempo de voltar.', 'Deus não pede que você arrume a vida primeiro. Ele diz “mesmo agora”. Isso vale para quem reza todo dia e para quem não entra numa igreja há vinte anos.'],
    cic:['1430', penance],
    prayer:'Senhor, eu volto do jeito que estou. Recebe o pouco que trago hoje e muda o meu coração. Amém.',
    act:'Vá receber as cinzas, se puder. Você não precisa ter se confessado para isso.',
    rule:'Hoje é dia de jejum, dos 18 aos 59 anos, e de abstinência de carne, a partir dos 14. Doentes, grávidas e quem tem outro motivo de saúde não precisam jejuar.'},
  {title:'Escolher de novo', ref:'Deuteronômio 30,19', href:'#biblia/DEU/30/19',
    text:'Hoje chamo os céus e a terra como testemunhas contra você, de que coloquei diante de você a vida e a morte, a bênção e a maldição. Portanto, escolha a vida, para que você viva, você e os seus descendentes,',
    body:['Moisés fala a um povo que já conhecia Deus e, mesmo assim, precisava escolher outra vez. Com a gente é igual. O Batismo foi o começo, e a conversão continua a vida toda.', 'Quase sempre essa escolha é pequena: a palavra que você segura, a mentira que não conta, o minuto de oração antes do celular.'],
    cic:['1428', penance],
    prayer:'Senhor, hoje eu escolho a vida. Mostra-me o que preciso deixar e dá-me força para deixar. Amém.',
    act:'Escolha uma coisa para deixar até a Páscoa e uma para começar. Que caibam num dia comum.'},
  {title:'O jejum que chega ao outro', ref:'Isaías 58,7', href:'#biblia/ISA/58/7',
    text:'Não é repartir o seu pão com o faminto, e trazer para a sua casa os pobres desabrigados? Quando você vir o nu, que o cubra; e que não se esconda da sua própria carne?',
    body:['O povo jejuava e reclamava que Deus não via. A resposta veio por Isaías: de que serve ficar sem comer e continuar explorando os outros?', 'Por isso a Igreja junta três práticas na Quaresma: jejum, oração e esmola. O que você deixa de gastar ou de comer pode virar o prato de alguém.'],
    cic:['1434', penance],
    prayer:'Senhor, abre os meus olhos para quem passa fome perto de mim. Que o meu jejum vire pão na mesa de alguém. Amém.',
    act:'Separe um alimento ou um valor, mesmo pequeno, e entregue a quem precisa.',
    rule:'As sextas-feiras da Quaresma são dias de abstinência de carne, a partir dos 14 anos. Se você não puder, pergunte na sua paróquia o que fazer no lugar.'},
  {title:'À mesa com pecadores', ref:'Lucas 5,31-32', href:'#biblia/LUK/5/31',
    text:'Os que têm saúde não precisam de médico, mas sim os doentes. Eu não vim para chamar os justos, mas os pecadores, ao arrependimento.',
    body:['Levi cobrava impostos, e muita gente o desprezava. Jesus o chamou no meio do trabalho e depois foi comer na casa dele.', 'Os outros viram ali um caso perdido. Jesus viu alguém a quem chamar. Se você acha que não merece entrar numa igreja, foi para você que ele falou.'],
    cic:['545', christ],
    prayer:'Jesus, tu conheces o que eu escondo e me chamas mesmo assim. Quero levantar e te seguir. Amém.',
    act:'Procure o horário de confissão de uma paróquia perto de você. Hoje, só isso já basta.',
    more:['Como voltar à confissão', '#confissao']},
  {title:'Quarenta dias no deserto', ref:'Marcos 1,13', href:'#biblia/MRK/1/13',
    text:'Ele ficou no deserto quarenta dias, sendo tentado por Satanás. Estava com os animais selvagens, e os anjos o serviam.',
    body:['Antes de começar a pregar, Jesus passou quarenta dias no deserto e foi tentado de verdade. Ele venceu e agora caminha com você. Ser tentado não é pecado.', 'De Cinzas até o Sábado Santo são 46 dias. Os seis domingos não entram na conta dos quarenta, porque todo domingo celebra a ressurreição.'],
    cic:['540', christ],
    prayer:'Jesus, tu conheces a tentação por dentro. Fica comigo quando eu estiver cansado e sozinho. Amém.',
    act:'Vá à Missa hoje. Se faz anos que você não se confessa, participe de tudo e deixe a comunhão para depois da confissão.'},
  {title:'Era ele', ref:'Mateus 25,40', href:'#biblia/MAT/25/40',
    text:'O Rei lhes responderá: ‘Em verdade lhes digo que, visto que o fizeram a um destes meus pequeninos irmãos, vocês o fizeram a mim.’',
    body:['No fim, Jesus vai perguntar por gestos simples: comida, água, roupa, uma visita. Os que ajudaram nem sabiam que era ele.', 'Isso muda o jeito de olhar o porteiro, o vizinho difícil, o parente doente. Cristo quis ser encontrado neles.'],
    cic:['678', christ],
    prayer:'Senhor, quantas vezes passei por ti sem te ver. Dá-me tempo e coragem para parar. Amém.',
    act:'Visite ou ligue para alguém doente, idoso ou sozinho. Escute mais do que fala.'},
  {title:'Ele já sabe', ref:'Mateus 6,8', href:'#biblia/MAT/6/8',
    text:'Portanto, não sejam como eles, pois o seu Pai sabe do que vocês precisam antes mesmo de lhe pedirem.',
    body:['Rezar não é convencer Deus com muitas palavras. Ele já conhece o que falta em casa e o que aperta o peito.', 'Logo depois dessa frase, Jesus ensina o Pai-Nosso. Um autor dos primeiros séculos, Tertuliano, chamou essa oração de resumo de todo o Evangelho.'],
    cic:['2761', catechism + 'p4s2_2759-2865_po.html'],
    prayer:'Pai, tu sabes do que eu preciso. Ensina-me a confiar em ti, mesmo quando eu não souber o que dizer. Amém.',
    act:'Reze um Pai-Nosso bem devagar, parando em cada frase. Repare em qual delas é mais difícil para você.',
    more:['Abrir o Pai-Nosso', '#oracoes/pai-nosso']}
];

const store = 'theofides.quaresma';
const noon = (y, m, d) => new Date(y, m, d, 12);
export const dateOf = n => noon(start[0], start[1], start[2] + n - 1);
/* 1 a 46 durante a Quaresma; zero ou negativo antes; maior que 46 depois. */
export const dayNumber = (now = new Date()) => Math.round((noon(now.getFullYear(), now.getMonth(), now.getDate()) - dateOf(1)) / 864e5) + 1;
export function prayed() {
  try {
    const s = JSON.parse(localStorage.getItem(store));
    return new Set(s && s.year === start[0] && Array.isArray(s.days) ? s.days.filter(n => Number.isInteger(n) && n >= 1 && n <= total) : []);
  } catch { return new Set(); }
}
export const prayedRecord = set => ({year:start[0], days:[...set].sort((a, b) => a - b)});
export const storeKey = store;
/* O dia de hoje, se já estiver escrito. */
export function today(now = new Date()) {
  const n = dayNumber(now), day = n >= 1 ? days[n - 1] : null;
  return day ? {n, ...day, done:prayed().has(n)} : null;
}

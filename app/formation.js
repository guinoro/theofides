import {icon, esc, toggleSaved, isSaved, stopSpeech, speak} from './shared.js';

const base = 'https://www.vatican.va/archive/cathechism_po/index_new/';
const brHours = 'https://liturgiadashoras.online/calendario/';
const missaSource = 'https://www.vatican.va/content/benedict-xvi/pt/apost_exhortations/documents/hf_ben-xvi_exh_20070222_sacramentum-caritatis.html';
const guides = {
  exame: ['Exame de consciência', 'heart', 'Releia seu dia diante de Deus em cinco passos.'],
  horas: ['Liturgia das Horas', 'clock', 'Encontre o ofício do dia e aprenda quando rezá-lo.'],
  missa: ['Guia da Missa', 'cross', 'Acompanhe o sentido dos gestos e das partes da celebração.'],
  catecismo: ['Catecismo', 'book', 'Encontre um tema e leia o Catecismo no site da Santa Sé.']
};

const examen = [
  ['Coloque-se na presença de Deus', 'Reserve alguns minutos de silêncio. Faça o sinal da cruz e peça ao Espírito Santo a graça de enxergar seu dia com verdade e ternura.', 'O que você traz no coração ao começar esta oração?'],
  ['Agradeça por um dom concreto', 'Recorde um encontro, um cuidado recebido ou uma pequena alegria. Diga a Deus por que esse momento foi importante.', 'Que gesto de alguém fez diferença hoje?'],
  ['Percorra seu dia', 'Relembre a manhã, a tarde e a noite. Observe as pessoas que encontrou, as palavras que usou e as escolhas que fez.', 'Onde houve amor? Em qual momento você se fechou a quem precisava de sua atenção?'],
  ['Peça perdão', 'Converse com Jesus sobre o que feriu sua relação com Deus ou com o próximo. Peça a graça de reconhecer sua responsabilidade e acolher a misericórdia.', 'Há alguém a quem pedir perdão ou um dano que você pode reparar?'],
  ['Escolha um passo para amanhã', 'Escolha uma ação simples que você pode realizar e entregue esse propósito a Deus. Conclua rezando o Pai-Nosso.', 'Quem poderá receber amanhã esse gesto de cuidado?']
];

const hours = [
  ['Ofício das Leituras','Ao longo do dia','Salmos e leituras mais longas da Escritura e da tradição cristã dão tempo para meditar.','ufficio_delle_letture'],
  ['Laudes','Ao amanhecer','A oração da manhã dá graças pela luz e consagra a Deus o dia que se inicia.','lodi'],
  ['Hora Terça','Meio da manhã · cerca de 9h','Uma pausa de salmodia e escuta da Palavra no início das atividades.','ora_media'],
  ['Hora Sexta','Meio-dia · cerca de 12h','No meio da jornada, os salmos voltam o coração para Deus.','ora_media'],
  ['Hora Nona','Meio da tarde · cerca de 15h','Uma breve pausa para apresentar a Deus o trabalho e as pessoas do seu dia.','ora_media'],
  ['Vésperas','Ao entardecer','A Igreja agradece pelo dia que termina e entoa o cântico de Maria, o Magnificat.','vespri'],
  ['Completas','Antes de dormir','A última oração do dia confia a noite e o descanso à proteção do Senhor.','compieta']
];

const mass = [
  ['Ritos iniciais','A comunidade se reúne em nome do Pai, do Filho e do Espírito Santo. A saudação, o ato penitencial ou a aspersão, o Glória quando previsto e a oração da coleta dispõem a assembleia para celebrar.', 'Ao entrar, faça silêncio e apresente a Deus uma pessoa ou intenção.'],
  ['Liturgia da Palavra','As leituras, o salmo responsorial e o Evangelho formam uma escuta comum da Escritura. A homilia ajuda a acolher a Palavra. Nas celebrações previstas, seguem a profissão de fé e a oração dos fiéis.', 'Escute também o salmo. Seu refrão é uma resposta orante à primeira leitura.'],
  ['Apresentação dos dons','O pão e o vinho são levados ao altar. A assembleia participa da oferta e o sacerdote conclui com a oração sobre as oferendas.', 'Apresente a Deus o fruto do seu trabalho e as necessidades de quem passa por dificuldades.'],
  ['Oração Eucarística','Na grande oração de ação de graças, a Igreja invoca o Espírito Santo, faz memória da Páscoa de Cristo e intercede pelos vivos e pelos falecidos. Pela consagração, o pão e o vinho se tornam o Corpo e o Sangue de Cristo.', 'Una-se às aclamações da comunidade. O Amém que encerra a doxologia expressa a adesão de todos.'],
  ['Rito da comunhão','A assembleia reza o Pai-Nosso. Seguem-se o rito da paz, a fração do pão e a comunhão. O silêncio e o canto ajudam a agradecer. A oração depois da comunhão conclui esse momento.', 'Aproveite o silêncio para agradecer pessoalmente ao Senhor.'],
  ['Ritos finais','A bênção e a despedida enviam a comunidade a viver no cotidiano o que celebrou. A Missa continua a dar fruto nos gestos de caridade.', 'Escolha uma palavra que ouviu e um modo concreto de colocá-la em prática.']
];

const topics = [
  ['A profissão da fé', '26–1065', 'index-prima-parte_po.html', [
    ['Sagrada Escritura','101–141','p1s1c2_50-141_po.html#ARTIGO_3_'],
    ['O Credo','185–197','p1s2_185-197_po.html'],
    ['Jesus Cristo','422–682','p1s2cap2_422-682_po.html']]],
  ['A celebração do mistério cristão','1066–1690','index-seconda-parte_po.html', [
    ['Batismo','1213–1284','p2s2cap1_1210-1419_po.html#ARTIGO_1_'],
    ['Crisma','1285–1321','p2s2cap1_1210-1419_po.html#ARTIGO_2_'],
    ['Eucaristia','1322–1419','p2s2cap1_1210-1419_po.html#ARTIGO_3_'],
    ['Penitência e reconciliação','1422–1498','p2s2cap1_1420-1532_po.html']]],
  ['A vida em Cristo','1691–2557','index-terza-parte_po.html', [
    ['Consciência moral','1776–1802','p3s1cap1_1699-1876_po.html#ARTIGO_6_'],
    ['Virtudes','1803–1845','p3s1cap1_1699-1876_po.html#ARTIGO_7_'],
    ['Dez mandamentos','2052–2082','p3s2-intr_2052-2082_po.html']]],
  ['A oração cristã','2558–2865','index-quarta-parte_po.html', [
    ['O que é a oração?','2558–2565','p4-intr_2558-2565_po.html'],
    ['Vida de oração','2697–2758','p4s1cap3_2697-2758_po.html'],
    ['Pai-Nosso','2759–2865','p4s2_2759-2865_po.html']]]
];

const external = (url, label, button=false) => `<a class="${button?'btn':'fm-ext'}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('external',14)}</a>`;
const favId = slug => 'formacao/'+slug;
const favText = slug => `${icon('bookmark',16)} ${isSaved(favId(slug))?'Remover dos salvos':'Salvar guia'}`;
function installStyle(){
  if(document.getElementById('formation-style'))return;
  const style=document.createElement('style');style.id='formation-style';style.textContent=`
    .fm-block{max-width:900px;margin:0 auto}.fm-block .fm-head{margin:0 0 1.45rem}.fm-block .fm-head h1{margin:.3rem 0;font-size:clamp(2.2rem,5vw,3.7rem);line-height:1.13}.fm-block .fm-head p{margin:.45rem 0 1rem}.fm-block .fm-links{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))}
    .fm-card{display:flex;gap:1rem;align-items:flex-start;text-decoration:none;color:inherit}.fm-card h2,.fm-card h3{margin:0 0 .42rem}.fm-card p{margin:0;line-height:1.55}.fm-symbol{display:inline-grid;place-items:center;width:2.5rem;height:2.5rem;border-radius:50%;background:#ecebdd;color:#40564a;flex:0 0 auto}.fm-meta{font-size:.86rem;color:#68634c}.fm-block .fm-content h2,.fm-block .fm-content h3{margin:.5rem 0}.fm-block .fm-prose{font-size:1.05rem;line-height:1.7;max-width:64ch}.fm-question{font-size:1.22rem;line-height:1.48;font-style:italic;border-left:2px solid #bda77c;padding-left:1rem;margin:1.3rem 0}
    .fm-row{display:flex;flex-wrap:wrap;gap:.65rem;align-items:center}.fm-bar{width:100%;height:.4rem;accent-color:#355542;margin:.75rem 0}.fm-index{border-bottom:1px solid #dfddd1;padding:.95rem 0}.fm-index:last-child{border-bottom:0}.fm-index summary{cursor:pointer;font-weight:600;line-height:1.5}.fm-ext{color:#385745;text-decoration:underline;text-underline-offset:.2em}.fm-ext svg{vertical-align:middle}.fm-office{font:inherit;padding:.7rem 1rem;border-radius:8px;border:1px solid #c9c9b9;background:#fffdf8;max-width:100%;color:#263b31}.fm-block .fm-sub{margin-top:1.25rem}.fm-block .fm-itemlist{padding:0;list-style:none}.fm-block .fm-itemlist li{display:flex;align-items:baseline;flex-wrap:wrap;gap:.5rem;justify-content:space-between;padding:.65rem 0;border-bottom:1px solid #e6e2d7}.fm-block .fm-itemlist li:last-child{border:0}.fm-block label{font-weight:600}.fm-sources{margin:1.3rem 0;line-height:1.65}.fm-back{display:inline-flex;gap:.35rem;align-items:center;font-size:.88rem;text-decoration:none;color:#435848;margin-bottom:.8rem}.fm-c-line{display:flex;gap:.5rem;align-items:center}.fm-block h1:focus,.fm-block h2:focus{outline:none}
  `;document.head.append(style);
}
function shell(slug, body){
  const g=guides[slug];
  return `<div class="fm-block"><header class="fm-head">${g?'<a class="fm-back" href="#formacao">'+icon('left',13)+' Formação</a>':'<p class="eyebrow">Biblioteca</p>'}<h1>${g?g[0]:'Formação católica'}</h1><p class="muted">${g?g[2]:'Guias para participar da liturgia, rever o dia e conhecer a fé da Igreja.'}</p>${g?`<button type="button" class="btn" data-fm-fav aria-pressed="${isSaved(favId(slug))}">${favText(slug)}</button>`:''}</header>${body}</div>`;
}
function bindFav(root,slug){
  const button=root.querySelector('[data-fm-fav]');if(!button)return;
  button.onclick=()=>{toggleSaved(favId(slug),guides[slug][0],'#formacao/'+slug);button.innerHTML=favText(slug);button.setAttribute('aria-pressed',String(isSaved(favId(slug))))};
}
function showExamen(root){
  let step=0;
  const advance=(n,focus=true)=>{
    stopSpeech();
    step=Math.min(examen.length,Math.max(0,n));
    const box=root.querySelector('.fm-content');
    if(step===examen.length){
      box.innerHTML=`<p class="eyebrow">Oração concluída</p><h2 tabindex="-1">Vá em paz</h2><p class="fm-prose">Leve consigo o propósito que apresentou a Deus. Se precisar, procure um sacerdote para conversar ou se confessar.</p><div class="fm-row"><a href="#oracoes/pai-nosso" class="btn btn-primary">Rezar o Pai-Nosso</a><button type="button" class="btn" data-again>Recomeçar</button></div>`;
      box.querySelector('[data-again]').onclick=()=>advance(0);
    }else{
      const [title,body,q]=examen[step];
      box.innerHTML=`<p class="eyebrow">Passo ${step+1} de ${examen.length}</p><progress class="fm-bar" max="${examen.length}" value="${step+1}" aria-label="Progresso do exame"></progress><h2 tabindex="-1">${esc(title)}</h2><p class="fm-prose">${esc(body)}</p><p class="fm-question">${esc(q)}</p><div class="fm-row"><button class="btn btn-primary" data-next>${step===examen.length-1?'Concluir exame':'Próximo passo'}</button>${step?'<button class="btn" data-prev>Voltar um passo</button>':''}<button class="btn" data-sound>${icon('volume',16)} Ouvir este passo</button></div>`;
      box.querySelector('[data-next]').onclick=()=>advance(step+1);
      const prev=box.querySelector('[data-prev]');if(prev)prev.onclick=()=>advance(step-1);
      const sound=box.querySelector('[data-sound]');
      const reset=()=>{sound.dataset.active='';sound.innerHTML=icon('volume',16)+' Ouvir este passo'};
      sound.onclick=()=>{if(sound.dataset.active){stopSpeech();reset();return}sound.dataset.active='1';sound.innerHTML=icon('stop',16)+' Parar leitura';speak([title,body,q].join('. '),reset,reset)};
    }
    if(focus)box.querySelector('h2').focus({preventScroll:true});
  };
  root.innerHTML=shell('exame',`<article class="panel fm-content"></article><p class="muted fm-sources">Roteiro de oração da Theofides inspirado na tradição inaciana. ${external('https://passo-a-rezar.net/passos/8-Rezar%2Bo%2Bmeu%2Bdia%2B%28Exame%29','Propostas dos jesuítas no Passo-a-Rezar')}</p>`);
  advance(0,false);
}
function showHours(root){
  const hour=new Date().getHours(), now=hour<5||hour>=21?6:hour<9?1:hour<11?2:hour<14?3:hour<17?4:5;
  root.innerHTML=shell('horas',`<div class="stack"><section class="panel fm-content"><label for="fm-office">Escolha uma hora</label><div class="fm-sub"><select id="fm-office" class="fm-office">${hours.map(([name],i)=>`<option value="${i}" ${i===now?'selected':''}>${name}</option>`).join('')}</select></div><div class="fm-sub" aria-live="polite" data-office-content></div></section><section class="panel fm-content"><h2>Para começar</h2><p class="fm-prose">Os salmos, os cânticos, as leituras e as preces santificam as horas do dia. Laudes e Vésperas são as duas grandes orações diárias. Comece por uma delas e acompanhe o texto próprio da data.</p><p class="fm-prose">Os horários indicados são referências para sua rotina. Para a edição brasileira em aplicativo, o iLiturgia oferece os textos em coedição com as Edições CNBB.</p><div class="fm-row">${external('https://iliturgia.com.br/','Conhecer o iLiturgia',true)}${external('https://www.liturgia.pt/lh/','Secretariado de Liturgia de Portugal',true)}</div></section><section class="panel fm-content"><h2>Intenção do Papa</h2><p class="fm-prose">A Rede Mundial de Oração do Papa propõe uma intenção a cada mês e três breves momentos diários de oração.</p>${external('https://clicktopray.org/','Ver a intenção no Click To Pray',true)}</section></div>`);
  const select=root.querySelector('#fm-office');
  function update(){
    const [name,when,description,code]=hours[Number(select.value)]||hours[now];
    root.querySelector('[data-office-content]').innerHTML=`<p class="eyebrow">${when}</p><h2>${name}</h2><p class="fm-prose">${description}</p><div class="fm-row">${external(brHours,'Abrir calendário do Brasil',true)}${external('https://www.ibreviary.com/m2/breviario.php?lang=pt&s='+code,'Ler no iBreviary · Portugal',true)}</div>`;
  }
  select.onchange=update;update();
}
function showMass(root){
  root.innerHTML=shell('missa',`<section class="panel fm-content"><h2>A celebração, parte a parte</h2>${mass.map(([title,body,cue],i)=>`<details class="fm-index" ${i===0?'open':''}><summary>${title}</summary><p class="fm-prose">${body}</p><p class="fm-question">${cue}</p></details>`).join('')}<div class="fm-row fm-sub"><a href="#liturgia" class="btn btn-primary">Leituras de hoje</a>${external(base+'p2s2cap1_1210-1419_po.html#ARTIGO_3_','Eucaristia no Catecismo',true)}</div></section><p class="muted fm-sources">Guia introdutório ao rito romano. ${external(missaSource,'Sacramentum caritatis, n. 44 e seguintes')}</p>`);
}
function showCatechism(root){
  root.innerHTML=shell('catecismo',`<div class="stack"><section class="panel fm-content"><h2>Índice temático</h2><p class="fm-prose">Escolha um tema para abrir o capítulo correspondente na edição em português. Os números indicam os parágrafos do Catecismo.</p>${topics.map(([part,span,path,items],i)=>`<details class="fm-index" ${i===0?'open':''}><summary>${part} <span class="fm-meta"> · §§ ${span}</span></summary><ul class="fm-itemlist">${items.map(([topic,range,href])=>`<li>${external(base+href,topic)}<span class="fm-meta">§§ ${range}</span></li>`).join('')}</ul>${external(base+path,'Índice desta parte')}</details>`).join('')}</section><div class="fm-row">${external(base+'prima-pagina-cic_po.html','Abrir Catecismo completo',true)}</div></div>`);
}
export function renderFormation(root,slug=''){
  installStyle();
  if(!Object.hasOwn(guides,slug)){
    root.innerHTML=shell('',`<div class="fm-links">${Object.entries(guides).map(([id,[title,symbol,intro]])=>`<a class="panel fm-card" href="#formacao/${id}"><span class="fm-symbol">${icon(symbol,21)}</span><div><h2>${title}</h2><p class="muted">${intro}</p></div></a>`).join('')}</div>`);
    return;
  }
  ({exame:showExamen,horas:showHours,missa:showMass,catecismo:showCatechism})[slug](root);
  bindFav(root,slug);
}

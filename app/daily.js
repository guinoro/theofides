import { calendar } from './data/daily-calendar.js';
import { saints } from './data/daily-saints.js';
import { esc, icon, isSaved, speak, stopSpeech, toggleSaved } from './shared.js';

const colorNames = {green:'Verde', white:'Branco', violet:'Roxo', red:'Vermelho', rose:'Rosa', gold:'Dourado', black:'Preto'};
const dateFormat = new Intl.DateTimeFormat('pt-BR', {weekday:'long',day:'numeric',month:'long',year:'numeric'});
const shortDate = new Intl.DateTimeFormat('pt-BR', {day:'numeric',month:'long'});
const pad = n => String(n).padStart(2, '0');
const keyFor = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const dateAt = key => new Date(key + 'T12:00:00');
const rail = (mode,key) => '#' + mode + '/' + key;
const validKey = key => /^\d{4}-\d{2}-\d{2}$/.test(key) && keyFor(dateAt(key)) === key;
const ext = (href,label) => '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + esc(href) + '">' + esc(label) + icon('external',15) + '</a>';
const datedSaintSource = key => key.endsWith('02-29') ? vaticanDay(key) : 'https://a12.com/santuario/reze-no-santuario/santo-do-dia/' + key.slice(5).replace('-','/') + '/';
const vaticanDay = key => 'https://www.vaticannews.va/pt/santo-do-dia/' + key.slice(5).replace('-','/') + '.html';
const massSource = key => 'https://paroquiaemchamas.com.br/liturgia-diaria?data=' + key;
const notes = {
  '01-31':'Em Turim, João Bosco abriu escolas e oficinas onde os jovens podiam aprender um ofício e encontrar um lar. Da convivência diária no oratório nasceu a família salesiana.',
  '02-29':'Augusto Chapdelaine deixou a França para servir às comunidades cristãs da China. Foi preso e morto em Guangxi no século XIX.',
  '03-19':'Os Evangelhos apresentam José como esposo de Maria e guardião de Jesus. Mateus conta como acolheu Maria em sua casa e levou a família ao Egito para proteger o menino.',
  '06-13':'Nascido em Lisboa, Antônio tornou-se frade franciscano. Percorreu cidades ensinando as Escrituras e pregando. Em Pádua, o seu túmulo tornou-se um lugar de peregrinação.',
  '10-04':'Francisco nasceu em Assis, na Itália. Ao se aproximar dos leprosos e dos pobres, passou a viver de outro modo. Chamava de irmãos os que se reuniram a ele para seguir o Evangelho.',
  '10-12':'A devoção a Nossa Senhora Aparecida nasceu junto ao rio Paraíba do Sul. Em 1717, pescadores recolheram das águas a imagem venerada hoje no Santuário Nacional.',
  '11-22':'Cecília é venerada em Roma como mártir. A tradição que recorda seu canto interior a Deus fez dela uma referência para músicos e cantores.',
  '11-23':'Clemente foi bispo de Roma nos primeiros tempos do cristianismo. Seu nome está ligado à carta enviada pela Igreja de Roma aos cristãos de Corinto em defesa da concórdia.',
  '11-24':'O padre André Dũng-Lạc integra o grupo de 117 mártires do Vietnã canonizados juntos em 1988. O grupo reúne leigos, sacerdotes e bispos de épocas diferentes.',
  '11-25':'Venerada como virgem e mártir de Alexandria, Catarina ocupa um lugar antigo na tradição cristã. Os relatos devocionais lembram uma jovem que usou sua inteligência para dar testemunho de Cristo diante das autoridades. A memória de Catarina está ligada ao monte Sinai, no Egito.',
  '11-26':'Leonardo nasceu em Porto Maurício, na atual Itália, e tornou-se franciscano. Em suas missões populares, convidava o povo a rezar a Via-Sacra, acompanhando os passos de Jesus até a cruz.',
  '11-27':'Virgílio veio da Irlanda e serviu como bispo em Salzburgo. Seu trabalho missionário ajudou a levar o cristianismo a comunidades da Europa central.',
  '11-28':'Catarina Labouré integrou as Filhas da Caridade em Paris, onde cuidou de idosos durante décadas. A tradição da Medalha Milagrosa está ligada às aparições marianas que relatou em 1830.',
  '11-29':'Saturnino é venerado como primeiro bispo de Toulouse. A comunidade cristã da cidade conservou a memória de seu martírio no século III.',
  '11-30':'André era pescador e irmão de Simão Pedro. No Evangelho de João, ele encontra Jesus e vai buscar o irmão para apresentá-lo ao Mestre.',
  '12-01':'Elói trabalhou como ourives antes de se tornar bispo de Noyon, na atual França. Sua memória é especialmente cultivada por artesãos e trabalhadores dos metais.',
  '12-02':'A Igreja de Roma conservou a memória de Bibiana como mártir. Uma basílica romana leva o seu nome e testemunha a antiguidade dessa devoção.',
  '12-03':'Francisco Xavier participou dos primeiros anos da Companhia de Jesus. Viajou para a Índia e chegou ao Japão, onde se dedicou a anunciar o Evangelho e a formar comunidades cristãs.',
  '12-04':'João Damasceno foi monge e teólogo. Ao explicar a veneração das imagens, recordou que Deus se fez visível na humanidade de Cristo.',
  '12-05':'Crispina viveu no norte da África. Seu martírio durante a perseguição do imperador Diocleciano foi lembrado nas pregações de Santo Agostinho.',
  '12-06':'Nicolau foi bispo de Mira, na região da atual Turquia. As tradições sobre sua generosidade inspiraram o costume de oferecer presentes e ajudar anonimamente as pessoas em necessidade.',
  '12-07':'Ambrósio deixou a administração civil para se tornar bispo de Milão. Explicava as Escrituras em sua pregação e batizou Agostinho na Vigília Pascal do ano 387.',
  '12-08':'Eutiquiano exerceu o ministério de bispo de Roma no século III. Seu nome foi conservado na tradição dos primeiros papas.',
  '12-09':'Juan Diego era indígena do México. Seu nome está ligado às aparições de Nossa Senhora de Guadalupe no Tepeyac, em 1531.',
  '12-11':'Dâmaso, bispo de Roma no século IV, promoveu a memória dos mártires. Mandou colocar inscrições em seus lugares de sepultura, ajudando peregrinos a reconhecer esses testemunhos.',
  '12-13':'Luzia é venerada como mártir de Siracusa, na Sicília. Seu nome, associado à luz, está presente em tradições de oração pela visão e pelas pessoas que sofrem dos olhos.',
  '12-14':'João da Cruz participou da reforma carmelita com Teresa de Jesus. Em seus poemas e escritos, especialmente o Cântico Espiritual, descreveu a busca de Deus com a linguagem do amor.'
};

export function getDaySummary(date = new Date()) {
  const key = typeof date === 'string' && validKey(date) ? date : keyFor(date instanceof Date ? date : new Date());
  const day = calendar[key];
  return {
    saint: saints[key.slice(5)] || 'Santos do dia', celebration: day?.[0] || 'Liturgia do dia',
    gospel: day?.[4].find(reading => reading[0] === 'Evangelho')?.[1] || '',
    verse:day?.[5]?.[0] || '', verseRef:day?.[5]?.[1] || '',
    season: day?.[2] || '', color:colorNames[day?.[1]] || '', colorKey:day?.[1] || ''
  };
}

export function saintsIndex(year = new Date().getFullYear()) {
  return Object.entries(saints).map(([mmdd,title]) => {
    let key=String(year)+'-'+mmdd;
    if (!validKey(key)) {
      let next=year+1;
      while(!validKey(String(next)+'-'+mmdd)) next++;
      key=String(next)+'-'+mmdd;
    }
    return {title,href:rail('santos',key)};
  });
}

function shifted(key, amount) {
  const d=dateAt(key); d.setDate(d.getDate()+amount); return keyFor(d);
}
function dateControls(key,mode) {
  return '<div class="dy-dates"><a class="btn dy-day" aria-label="Dia anterior" href="'+rail(mode,shifted(key,-1))+'">'+icon('left',18)+'</a>'+
    '<label class="dy-picker">'+icon('calendar',18)+'<input aria-label="Escolher data" type="date" min="0001-01-01" max="9999-12-31" value="'+key+'"></label>'+
    '<a class="btn dy-day" aria-label="Próximo dia" href="'+rail(mode,shifted(key,1))+'">'+icon('chevron',18)+'</a>'+
    (key!==keyFor(new Date())?'<a class="btn dy-today" href="#'+mode+'">Hoje</a>':'')+'</div>';
}

function remember(button,key,mode,title) {
  const id=mode+':'+key;
  function update() {const saved=isSaved(id);button.innerHTML=icon(saved?'check':'bookmark',17)+(saved?'Salvo':'Salvar');button.setAttribute('aria-pressed',String(saved));}
  update(); button.onclick=()=>{toggleSaved(id,title,rail(mode,key));update();};
}

function speechButton(button,text) {
  let speaking=false;
  function ready(){speaking=false;button.innerHTML=icon('headphones',17)+'Ouvir';}
  ready();
  button.onclick=()=>{
    if(speaking){stopSpeech();ready();return;}
    speaking=true;button.innerHTML=icon('stop',16)+'Parar';
    speak(text,ready,ready);
  };
}

/* Imagem real do santo: a imagem principal do artigo na Wikipédia (Wikimedia Commons), via /api/santo. */
const saintImgCache=new Map();
export function saintImage(name){
  if(!name)return Promise.resolve(null);
  if(!saintImgCache.has(name))saintImgCache.set(name,fetch('./api/santo?nome='+encodeURIComponent(name)).then(r=>r.ok?r.json():null).then(j=>j&&j.image&&/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(j.image.src)?j.image:null).catch(()=>null));
  return saintImgCache.get(name);
}
function renderSaint(shell,key) {
  const mmdd=key.slice(5), name=saints[mmdd], note=notes[mmdd];
  shell.innerHTML='<article class="panel dy-saint"><div class="dy-saint-mark" aria-hidden="true">'+icon('saint',32)+'</div>'+
    '<p class="eyebrow">Memória do dia</p><h2>'+esc(name || 'Santos do dia')+'</h2>'+
    (note?'<p class="reader-text">'+esc(note)+'</p>':'<p class="muted">Conheça a história desta data no calendário dos santos do Santuário Nacional.</p>')+
    '<div class="row dy-actions">'+ext(datedSaintSource(key), key.endsWith('02-29')?'Ler no Vatican News':'Ler no Santuário Nacional')+
    (note?'<button class="btn dy-listen"></button>':'')+'<button class="btn dy-save"></button></div></article>'+
    '<section class="panel dy-extra"><h3>Para rezar</h3><p class="reader-text">Senhor Jesus, que o testemunho dos teus santos me ajude a reconhecer quem precisa de cuidado neste dia. Dá-me coragem para servir com alegria. Amém.</p>'+
    '<a class="btn" href="'+rail('liturgia',key)+'">'+icon('book',17)+'Leituras desta data</a></section>'+
    '<p class="dy-note">A seleção do santo acompanha o calendário devocional. A celebração da Missa pode ser diferente. <a href="'+vaticanDay(key)+'" rel="noopener" target="_blank">Calendário do Vaticano</a>.</p>';
  saintImage(name).then(img=>{const mark=shell.querySelector('.dy-saint-mark');if(!img||!mark||!mark.isConnected)return;
    const fig=document.createElement('figure');fig.className='dy-saint-figure';
    fig.innerHTML='<img src="'+esc(img.src)+'" alt="'+esc(name)+'" width="'+img.width+'" height="'+img.height+'" loading="lazy" decoding="async"><figcaption><a href="'+esc(img.page)+'" target="_blank" rel="noopener">Imagem: Wikimedia Commons</a> · <a href="'+esc(img.article)+'" target="_blank" rel="noopener">Wikipédia</a></figcaption>';
    fig.querySelector('img').onload=()=>fig.classList.add('in');mark.replaceWith(fig);});
  if(note)speechButton(shell.querySelector('.dy-listen'),name+'. '+note);
  remember(shell.querySelector('.dy-save'),key,'santos',name+' · '+shortDate.format(dateAt(key)));
}

const liveCache=new Map();
async function externalDay(key) {
  if(liveCache.has(key))return liveCache.get(key);
  const [y,m,d]=key.split('-'), ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8500);
  try {
    const res=await fetch('https://liturgia.up.railway.app/v2/?dia='+d+'&mes='+m+'&ano='+y,{signal:ctrl.signal});
    if(!res.ok)throw new Error('status');
    const data=await res.json();
    if(data.data!==d+'/'+m+'/'+y || !data.leituras || typeof data.liturgia!=='string')throw new Error('data');
    const order={primeiraLeitura:'Primeira leitura',salmo:'Salmo responsorial',segundaLeitura:'Segunda leitura',extras:'Leitura',evangelho:'Evangelho'};
    const readings=Object.entries(order).flatMap(([k,label])=>(Array.isArray(data.leituras[k])?data.leituras[k]:[]).filter(r=>r&&typeof r.referencia==='string').map(r=>[label,r.referencia]));
    if(!readings.length)throw new Error('leituras');
    const col=Object.keys(colorNames).find(c=> colorNames[c].toLowerCase()===String(data.cor).toLowerCase());
    const day=[data.liturgia,col,'',[],readings,[]];liveCache.set(key,day);return day;
  } finally{clearTimeout(timer);}
}

/* Textos do Lecionário (tradução litúrgica da CNBB, a mesma do Pocket Terço e da Liturgia Diária),
   pelo serviço Liturgia Diária. Sem internet, o app cai na Bíblia Portuguesa Mundial. */
const lectCache=new Map();
function lectionary(key){
  if(!lectCache.has(key)){
    const [y,m,d]=key.split('-');
    const job=(async()=>{const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),8500);
      try{const r=await fetch('https://liturgia.up.railway.app/v2/?dia='+d+'&mes='+m+'&ano='+y,{signal:ctrl.signal});if(!r.ok)throw 0;
        const data=await r.json();if(data.data!==d+'/'+m+'/'+y||!data.leituras)throw 0;return data.leituras}
      catch{lectCache.delete(key);return null}finally{clearTimeout(t)}})();
    lectCache.set(key,job);
  }
  return lectCache.get(key);
}
const LECT_KEY={'Primeira leitura':'primeiraLeitura','Salmo responsorial':'salmo','Segunda leitura':'segundaLeitura','Evangelho':'evangelho','Leitura':'extras'};
function lectionaryHtml(item,label,ref){
  const isPsalm=label==='Salmo responsorial',isGospel=label==='Evangelho';
  const first=(String(ref).match(/,(\d+)/)||[])[1]||'';
  const verseHtml=t=>esc(t).replace(/(^|[\s“"‘'(—–-])(\d{1,3})(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇa-záéíóúâêôãõç“"‘'])/g,'$1<sup>$2</sup>');
  let body='';
  if(isPsalm){
    const R='<span class="dy-r" aria-label="Refrão">℟.</span>';
    body+=(item.refrao?'<p class="dy-refrain">'+R+' '+esc(item.refrao)+'</p>':'');
    body+=String(item.texto||'').split(/\n+/).filter(Boolean).map(st=>'<p class="dy-strophe">— '+verseHtml(st.trim().replace(/^[–—-]\s*/,''))+(item.refrao?' '+R:'')+'</p>').join('');
  }else{
    body+=(item.titulo?'<p class="dy-intro">'+esc(item.titulo)+'</p>':'');
    const paras=String(item.texto||'').split(/\n+/).filter(Boolean);
    body+=paras.map((pp,i)=>'<p>'+(i===0&&first&&!/^\d/.test(pp)?'<sup>'+esc(first)+'</sup>':'')+verseHtml(pp.trim().replace(/^″/,'“'))+'</p>').join('');
    body+='<p class="dy-response">— '+(isGospel?'Palavra da Salvação.':'Palavra do Senhor.')+'<br><strong>— '+(isGospel?'Glória a vós, Senhor.':'Graças a Deus.')+'</strong></p>';
  }
  if(isPsalm&&item.refrao){const strophes=String(item.texto||'').split(/\n+/).filter(Boolean).map(t=>t.replace(/^[–—-]\s*/,''));return {html:'<div class="dy-verse-lines reader-text dy-lectionary">'+body+'</div><p class="dy-note">Lecionário da Missa, tradução litúrgica da CNBB.</p>',spoken:[item.refrao,...strophes.flatMap(t=>[t,item.refrao])].join(' ')}}
  const spoken=(isPsalm?(item.refrao?item.refrao+' ':''):(item.titulo?item.titulo+'. ':''))+String(item.texto||'').replace(/(^|[\s“"‘'(—–-])\d{1,3}(?=\S)/g,'$1').replace(/[″–]/g,' ')+(isPsalm?'':(isGospel?' Palavra da Salvação.':' Palavra do Senhor.'));
  return {html:'<div class="dy-verse-lines reader-text dy-lectionary">'+body+'</div><p class="dy-note">Lecionário da Missa, tradução litúrgica da CNBB.</p>',spoken};
}

/* Salmo cantado do dia no YouTube, logo depois do texto do salmo. */
const videoCache=new Map();
async function psalmVideo(anchor,key){
  if(!anchor)return;
  const box=document.createElement('section');box.className='dy-video';box.setAttribute('aria-label','Salmo cantado no YouTube');
  box.innerHTML='<p class="dy-video-load muted">'+icon('video',16)+' Procurando o salmo cantado…</p>';anchor.after(box);
  let info=videoCache.get(key);
  if(!info){try{const r=await fetch('./api/salmo?data='+key);if(!r.ok)throw 0;info=await r.json();if(info.video)videoCache.set(key,info)}catch{info=null}}
  if(!box.isConnected)return;
  const search=info?.search||'https://www.youtube.com/results?search_query='+encodeURIComponent('salmo responsorial '+key.split('-').reverse().slice(0,2).join('/'));
  const v=info?.video;
  if(!v||!/^[\w-]{11}$/.test(v.id)){box.innerHTML='<a class="btn" href="'+esc(search)+'" target="_blank" rel="noopener">'+icon('video',17)+'Procurar o salmo cantado no YouTube</a>';return}
  const watch='https://www.youtube.com/watch?v='+v.id;
  box.innerHTML='<button type="button" class="dy-video-frame" aria-label="Tocar o vídeo: '+esc(v.title)+'"><img src="https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="dy-video-play" aria-hidden="true">'+icon('play',26)+'</span></button>'+
   '<div class="dy-video-meta"><div><strong>'+esc(v.title)+'</strong><small>'+esc(v.channel||'YouTube')+'</small></div><a class="text-link" href="'+watch+'" target="_blank" rel="noopener">Abrir no YouTube '+icon('external',14)+'</a></div>';
  box.querySelector('.dy-video-frame').onclick=e=>{stopSpeech();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0&playsinline=1';f.title=v.title;f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.className='dy-video-frame';e.currentTarget.replaceWith(f)};
}
function renderDay(shell,key,day) {
  const [title,color,season,alts,readings]=day;
  const gospel=readings.findIndex(r=>r[0]==='Evangelho');
  shell.innerHTML='<article class="panel dy-main"><div class="dy-meta">'+(season?'<span class="eyebrow">'+esc(season)+'</span>':'')+
    (color?'<span class="dy-color" data-color="'+esc(color)+'"><i></i>'+esc(colorNames[color])+'</span>':'')+'</div><h2>'+esc(title)+'</h2>'+
    (alts.length?'<p class="muted dy-alternatives">Também se pode celebrar '+esc(alts.join(' • '))+'.</p>':'')+
    '<div class="dy-tabs" aria-label="Leituras da Missa">'+readings.map((r,i)=>'<button data-reading="'+i+'" class="btn">'+esc(r[0])+'</button>').join('')+
    '</div><div class="dy-passage" aria-live="polite"></div></article>'+
    '<div class="dy-links">'+ext(massSource(key),'Textos da Missa na paróquia')+'<button class="btn dy-save"></button><a class="btn" href="'+rail('santos',key)+'">'+icon('saint',17)+'Santos desta data</a></div>'+
    '<p class="dy-note">Calendário brasileiro do rito romano. '+(calendar[key]?'<a href="https://github.com/igorlaguiar/ambo-liturgical-calendars" target="_blank" rel="noopener">Dados do Ambo</a> · <a href="./data/daily-license.txt" target="_blank" rel="noopener">Licença</a>.':'Referências do serviço <a href="https://github.com/Dancrf/liturgia-diaria" target="_blank" rel="noopener">Liturgia Diária</a>.')+
    ' Consulte também a <a href="https://www.cnbb.org.br/liturgia-diaria/" target="_blank" rel="noopener">CNBB</a>.</p>';
  remember(shell.querySelector('.dy-save'),key,'liturgia',title+' · '+shortDate.format(dateAt(key)));
  const passage=shell.querySelector('.dy-passage');
  let ticket=0;
  async function select(index){
    stopSpeech();
    const active=++ticket;
    const [label,ref,book,chapter,verse,scope,ranges]=readings[index];
    shell.querySelectorAll('[data-reading]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const jump=book&&chapter?'#biblia/'+book+'/'+chapter+(verse&&book!=='PSA'?'/'+verse:''):'';
    passage.innerHTML='<div class="dy-passage-head"><div><p class="eyebrow">'+esc(label)+'</p><h3>'+esc(ref)+'</h3></div></div><div class="dy-lines"></div><div class="dy-passage-actions"></div>';
    const lines=passage.querySelector('.dy-lines'),actions=passage.querySelector('.dy-passage-actions');
    const contextLink=jump?'<a class="btn" href="'+jump+'">'+icon('book',17)+'Abrir capítulo</a>':'';
    actions.innerHTML=contextLink;
    const occurrence=readings.slice(0,index).filter(r=>r[0]===label).length;
    lines.innerHTML='<p class="muted">Abrindo a leitura…</p>';
    const lect=await lectionary(key);
    if(active!==ticket||!lines.isConnected)return;
    const item=lect&&Array.isArray(lect[LECT_KEY[label]])?lect[LECT_KEY[label]][occurrence]||lect[LECT_KEY[label]][0]:null;
    if(item&&typeof item.texto==='string'&&item.texto.trim()){
      const {html,spoken}=lectionaryHtml(item,label,item.referencia||ref);
      if(label==='Salmo responsorial'&&/^Sl\s*\d+(\(\d+\))?$/.test(String(item.referencia||'').trim())){
        const vv=(String(ref).split(',')[1]||'').replace(/\.$/,'').replace(/(\d+)((?:-\d+){2,})/g,(m,a,rest)=>a+'-'+rest.split('-').pop());
        const h=passage.querySelector('.dy-passage-head h3');if(h)h.textContent=item.referencia.trim()+(vv?', '+vv.replace(/\./g,'. '):'');
      }
      lines.innerHTML=html;
      const button=document.createElement('button');button.className='btn btn-primary';actions.prepend(button);speechButton(button,spoken);
      if(label==='Salmo responsorial')psalmVideo(lines.querySelector('.dy-verse-lines'),key);
      return;
    }
    if(!ranges?.length){
      lines.innerHTML='<p class="muted">O texto desta referência está disponível na página da Missa.</p>';
      if(label==='Salmo responsorial')psalmVideo(lines.firstElementChild,key);
      actions.insertAdjacentHTML('afterbegin',ext(massSource(key),'Ler a passagem'));return;
    }
    lines.innerHTML='<p class="muted">Abrindo o texto bíblico…</p>';
    try {
      const {getPassage}=await import('./bible.js');
      const parts=await Promise.all(ranges.map(([c,v1,v2])=>getPassage(book,c,v1,v2)));
      if(active!==ticket||!lines.isConnected)return;
      const full=parts.join('\n').trim();
      if(!full||parts.some(s=>!s))throw new Error('trecho');
      const verses=full.split(/\n/).map(v=>{const hit=v.match(/^(\d+(?:-\d+)?)\s+([\s\S]*)$/);return hit?'<p><sup>'+esc(hit[1])+'</sup> '+esc(hit[2])+'</p>':'<p>'+esc(v)+'</p>';}).join('');
      lines.innerHTML='<div class="dy-verse-lines reader-text">'+verses+'</div><p class="dy-note">Bíblia Portuguesa Mundial · leitura pessoal. '+
        (book==='PSA'?'Numeração hebraica dos salmos. ':'')+
        (/[0-9][a-z]/i.test(scope)?'Os versículos indicados por letras aparecem inteiros. ':'')+
        (scope.includes(' or ')?'Exibida a primeira forma da referência. ':'')+
        'O Lecionário da Missa tem redação própria.</p>';
      const button=document.createElement('button');button.className='btn btn-primary';actions.prepend(button);
      speechButton(button,full.replace(/^\d+(?:-\d+)?\s+/gm,''));
      if(label==='Salmo responsorial')psalmVideo(lines.querySelector('.dy-verse-lines'),key);
    }catch{
      if(active!==ticket||!lines.isConnected)return;
      lines.innerHTML='<p class="muted">Não foi possível abrir esta passagem. Consulte as leituras da data na página da paróquia.</p>';
      actions.insertAdjacentHTML('afterbegin',ext(massSource(key),'Ler a passagem'));
    }
  }
  shell.querySelectorAll('[data-reading]').forEach(b=>b.onclick=()=>select(Number(b.dataset.reading)));
  select(gospel>=0?gospel:0);
}

function addStyle() {
  if(document.getElementById('theofides-daily-style'))return;
  const style=document.createElement('style');style.id='theofides-daily-style';
  style.textContent=`
  .dy-page{max-width:930px;margin:0 auto;padding:clamp(20px,4vw,52px) 0}.dy-page h1,.dy-page h2,.dy-page h3{margin:0}.dy-page .eyebrow{margin:0 0 .6rem}.dy-page h2{font-size:clamp(1.9rem,4.5vw,3.1rem);line-height:1.12}.dy-page h3{font-size:clamp(1.45rem,3.3vw,2rem);line-height:1.18}.dy-date-title{margin:.55rem 0 0;text-transform:capitalize}.dy-header{display:flex;align-items:end;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.45rem}
  .dy-dates,.dy-links,.dy-actions,.dy-passage-actions,.dy-meta{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem}.dy-dates{gap:.25rem}.dy-day{padding:.5rem!important;min-width:38px;min-height:40px;display:grid;place-items:center}.dy-picker{display:inline-flex;align-items:center;gap:.45rem;border:1px solid var(--line,#dcdad1);border-radius:8px;padding:.3rem .5rem;color:inherit}.dy-picker input{max-width:10rem;font:inherit;font-size:.9rem;background:transparent;border:0;color:inherit;min-height:2rem}.dy-color{display:inline-flex;align-items:center;gap:.35rem;font-size:.86rem}.dy-color i{width:10px;height:10px;border-radius:50%;background:#456542;border:1px solid #7778}.dy-color[data-color=white] i{background:#ede8d5}.dy-color[data-color=red] i{background:#a34241}.dy-color[data-color=violet] i{background:#795683}.dy-color[data-color=rose] i{background:#c78598}.dy-color[data-color=gold] i{background:#c89b42}.dy-color[data-color=black] i{background:#373733}
  .dy-meta .eyebrow{margin:0}.dy-meta{gap:1rem;margin-bottom:.7rem}.dy-main,.dy-saint,.dy-extra{padding:clamp(1.1rem,4vw,2.4rem)}.dy-links,.dy-extra,.dy-note{margin-top:1rem}.dy-tabs{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;padding:1.2rem 0 .9rem;border-bottom:1px solid var(--line,#ddd9cf)}.dy-tabs [aria-pressed=true]{background:#28473e;color:#fff;border-color:#28473e}.dy-passage{padding-top:1.35rem}.dy-verse-lines{line-height:1.7;max-width:72ch}.dy-verse-lines p{margin:.55rem 0}.dy-verse-lines sup{font-family:Arial,sans-serif;font-weight:600;font-size:.66em;opacity:.65}.dy-passage-actions{margin-top:1rem}.dy-note{font-size:.85rem;line-height:1.55;opacity:.82}.dy-note a{color:inherit;text-decoration:underline;text-underline-offset:2px}.dy-saint-mark{display:grid;place-items:center;width:60px;height:60px;border:1px solid #d4c9af;border-radius:50%;color:#806138;margin-bottom:1rem}.dy-saint .reader-text,.dy-extra .reader-text{max-width:65ch;line-height:1.65}.dy-error p{margin:0 0 1rem}.dy-page .btn{display:inline-flex;align-items:center;justify-content:center;gap:.45rem}
  @media(max-width:580px){.dy-header{align-items:start}.dy-dates{width:100%}.dy-page{padding-top:1rem}.dy-tabs .btn,.dy-actions .btn,.dy-links .btn{font-size:.85rem}.dy-picker input{font-size:1rem}}
  `;document.head.append(style);
}

export function renderDaily(root,{saint=false}={}) {
  addStyle();stopSpeech();
  const mode=saint?'santos':'liturgia', given=location.hash.split('/')[1] || '';
  const key=validKey(given)?given:keyFor(new Date());
  root.innerHTML='<div class="dy-page"><header class="dy-header"><div><p class="eyebrow">Calendário católico</p><h1 class="section-title">'+(saint?'Santos do dia':'Liturgia diária')+
    '</h1><p class="muted dy-date-title">'+esc(dateFormat.format(dateAt(key)))+'</p></div>'+dateControls(key,mode)+'</header><div class="dy-content"></div></div>';
  const shell=root.querySelector('.dy-content');
  root.querySelector('input[type=date]').onchange=e=>{const next=e.target.value;if(validKey(next))location.hash=rail(mode,next);};
  if(saint){renderSaint(shell,key);return;}
  if(calendar[key]){renderDay(shell,key,calendar[key]);return;}
  shell.innerHTML='<div class="panel dy-main" role="status">Consultando as leituras desta data…</div>';
  externalDay(key).then(day=>{if(shell.isConnected)renderDay(shell,key,day);}).catch(()=>{
    if(!shell.isConnected)return;
    shell.innerHTML='<div class="panel dy-main dy-error"><h2>Leituras de '+esc(shortDate.format(dateAt(key)))+'</h2><p class="muted">O serviço de calendário não retornou as leituras desta data. O calendário de 2026 e 2027 está incluído no aplicativo.</p><div class="dy-links">'+ext(massSource(key),'Consultar a data na paróquia')+ext('https://www.cnbb.org.br/liturgia-diaria/','Abrir calendário da CNBB')+'</div></div>';
  });
}

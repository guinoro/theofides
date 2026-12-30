import {speak, stopSpeech, toggleSaved, isSaved, esc, haptic, markPrayed, markDone, icon} from './shared.js';
import {sacred} from './art/sacred.js';
/* Obra de arte real (Wikimedia Commons) com crédito; some se não carregar. */
function art(key,cls=''){const a=sacred[key];if(!a)return '';return '<figure class="art-figure '+cls+'"><img src="'+a.src+'" alt="'+esc(a.title+', '+a.artist)+'"'+(a.w?' width="'+a.w+'" height="'+a.h+'" style="background:url('+a.lq+') center/cover"':'')+' decoding="async" referrerpolicy="no-referrer" onerror="if(this.dataset.f){this.closest(\'figure\').remove()}else{this.dataset.f=1;this.src=\''+a.orig+'\'}"><figcaption>'+esc(a.title)+' · '+esc(a.artist)+' · <a href="'+a.page+'" target="_blank" rel="noopener">'+esc(a.license)+', Wikimedia Commons</a>'+(a.small?' (reduzida)':'')+'</figcaption></figure>'}

const ROSARY_URL='https://www.vatican.va/special/rosary/documents/misteri_po.html';
const MERCY_URL='https://www.vaticannews.va/pt/oracoes/terco-da-divina-misericordia.html';
const LECTIO_URL='https://www.vatican.va/content/benedict-xvi/pt/apost_exhortations/documents/hf_ben-xvi_exh_20100930_verbum-domini.html';
const P={
  cruz:['Sinal da Cruz','Fundamentais','Em nome do Pai e do Filho e do Espírito Santo. Amém.'],
  'pai-nosso':['Pai-Nosso','Fundamentais','Pai nosso que estais nos céus, santificado seja o vosso nome. Venha a nós o vosso Reino. Seja feita a vossa vontade, assim na terra como no céu.\n\nO pão nosso de cada dia nos dai hoje. Perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido. E não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.'],
  'ave-maria':['Ave-Maria','Marianas','Ave, Maria, cheia de graça, o Senhor é convosco. Bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus.\n\nSanta Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.'],
  gloria:['Glória ao Pai','Fundamentais','Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.'],
  credo:['Creio em Deus Pai','Fundamentais','Creio em Deus Pai todo-poderoso, criador do céu e da terra. E em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo, nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado. Desceu à mansão dos mortos, ressuscitou ao terceiro dia, subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.\n\nCreio no Espírito Santo, na santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne e na vida eterna. Amém.'],
  'salve-rainha':['Salve-Rainha','Marianas','Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas.\n\nEia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria!\n\nRogai por nós, santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.'],
  angelus:['Ângelus','Marianas','O Anjo do Senhor anunciou a Maria.\nE ela concebeu do Espírito Santo.\nAve, Maria, cheia de graça…\n\nEis aqui a serva do Senhor.\nFaça-se em mim segundo a vossa palavra.\nAve, Maria, cheia de graça…\n\nE o Verbo se fez carne.\nE habitou entre nós.\nAve, Maria, cheia de graça…\n\nRogai por nós, santa Mãe de Deus.\nPara que sejamos dignos das promessas de Cristo.\n\nOremos. Infundi, Senhor, como vos pedimos, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo conhecemos a encarnação de Cristo, vosso Filho, por sua paixão e morte na cruz sejamos conduzidos à glória da ressurreição. Pelo mesmo Cristo, Senhor nosso. Amém.'],
  'santo-anjo':['Santo Anjo','Proteção','Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.'],
  'sob-a-vossa-protecao':['Sob a vossa proteção','Marianas','À vossa proteção recorremos, Santa Mãe de Deus. Não desprezeis as nossas súplicas em nossas necessidades, mas livrai-nos sempre de todos os perigos, ó Virgem gloriosa e bendita. Amém.'],
  'vinde-espirito-santo':['Vinde, Espírito Santo','Espírito Santo','Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai o vosso Espírito e tudo será criado. E renovareis a face da terra.\n\nOremos. Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, nosso Senhor. Amém.'],
  'ato-de-contricao':['Ato de contrição','Reconciliação','Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa graça, esforçar-me para ser bom. Meu Jesus, misericórdia.'],
  'alma-de-cristo':['Alma de Cristo','Eucarísticas','Alma de Cristo, santificai-me. Corpo de Cristo, salvai-me. Sangue de Cristo, inebriai-me. Água do lado de Cristo, lavai-me. Paixão de Cristo, confortai-me.\n\nÓ bom Jesus, ouvi-me. Dentro de vossas chagas, escondei-me. Não permitais que eu me separe de vós. Do espírito maligno, defendei-me. Na hora da minha morte, chamai-me. Mandai-me ir para vós, para que com os vossos santos vos louve pelos séculos dos séculos. Amém.'],
  'eterno-repouso':['Eterno repouso','Pelos falecidos','Dai-lhes, Senhor, o repouso eterno. E brilhe para eles a vossa luz. Descansem em paz. Amém.'],
  'oferecimento-da-manha':['Oferecimento da manhã','Ao longo do dia','Senhor Jesus, recebei este dia que começa. Eu vos ofereço o trabalho de minhas mãos, as pessoas que encontrarei e as decisões que terei de tomar. Dai-me atenção para ouvir e coragem para servir. Amém.','Oração autoral'],
  'antes-da-refeicao':['Antes da refeição','Ao longo do dia','Abençoai-nos, Senhor, e a estes alimentos que vamos receber de vossa bondade. Por Cristo, nosso Senhor. Amém.'],
  'ao-anoitecer':['Ao anoitecer','Ao longo do dia','Pai de bondade, recolho diante de vós o dia que passou. Obrigado pelo cuidado que recebi. Perdoai as palavras com que feri e inspirai a reparação que posso oferecer. Guardai os que atravessam a noite sozinhos. Em vossas mãos entrego o meu descanso. Amém.','Oração autoral'],
  'lembrai-vos':['Lembrai-vos','Marianas','Lembrai-vos, ó piíssima Virgem Maria, de que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado. Animado eu, pois, com igual confiança, a vós, ó Virgem entre todas singular, como a Mãe recorro, de vós me valho e, gemendo sob o peso dos meus pecados, me prostro aos vossos pés. Não desprezeis as minhas súplicas, ó Mãe do Filho de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.']
};
const mysteryGroups={
 gozosos:{name:'Gozosos',days:'Segunda e sábado',items:[['A anunciação a Maria','Lc 1,26–38'],['A visita de Maria a Isabel','Lc 1,39–56'],['O nascimento de Jesus','Lc 2,1–20'],['A apresentação de Jesus no Templo','Lc 2,22–38'],['O encontro de Jesus no Templo','Lc 2,41–52']]},
 luminosos:{name:'Luminosos',days:'Quinta-feira',items:[['O batismo de Jesus no Jordão','Mt 3,13–17'],['As bodas de Caná','Jo 2,1–11'],['O anúncio do Reino de Deus','Mc 1,14–15'],['A transfiguração do Senhor','Lc 9,28–36'],['A instituição da Eucaristia','Lc 22,14–20']]},
 dolorosos:{name:'Dolorosos',days:'Terça e sexta',items:[['A agonia de Jesus no Horto','Mt 26,36–46'],['A flagelação de Jesus','Jo 19,1'],['A coroação de espinhos','Mt 27,27–31'],['Jesus carrega a cruz','Jo 19,16–17'],['A morte de Jesus na cruz','Lc 23,44–49']]},
 gloriosos:{name:'Gloriosos',days:'Quarta e domingo',items:[['A ressurreição de Jesus','Lc 24,1–12'],['A ascensão do Senhor','At 1,6–11'],['A vinda do Espírito Santo','At 2,1–13'],['A assunção de Maria','Cf. Catecismo, 966'],['A coroação de Maria','Cf. Catecismo, 966']]}
};
const mercy={
 father:'Eterno Pai, eu vos ofereço o Corpo e o Sangue, a Alma e a Divindade de vosso diletíssimo Filho, nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro.',
 passion:'Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro.',
 holy:'Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro.'
};
const dayGroup=()=>['gloriosos','gozosos','dolorosos','gloriosos','luminosos','dolorosos','gozosos'][new Date().getDay()];
const step=(title,body,label,bead=0)=>({title,body,label,bead});
const prayerStep=(key,label,bead)=>step(P[key][0],P[key][2],label,bead);
function makeRosary(group){
 const seq=[prayerStep('cruz','Abertura'),prayerStep('credo','No crucifixo'),prayerStep('pai-nosso','Primeira conta')];
 ['Pela fé','Pela esperança','Pela caridade'].forEach((label,i)=>seq.push(prayerStep('ave-maria',label+' · '+(i+1)+' de 3')));
 seq.push(prayerStep('gloria','Abertura'));
 mysteryGroups[group].items.forEach(([name,ref],i)=>{
  const label=(i+1)+'º mistério · '+name;
  seq.push(step(name,'Contemple este mistério em silêncio.\n\n'+ref,(i+1)+'º mistério'),prayerStep('pai-nosso',label));
  for(let bead=1;bead<=10;bead++)seq.push(prayerStep('ave-maria',label,bead));
  seq.push(prayerStep('gloria',label));
 });
 seq.push(prayerStep('salve-rainha','Encerramento'),prayerStep('cruz','Encerramento'));
 return seq;
}
function makeMercy(){
 const seq=['cruz','pai-nosso','ave-maria','credo'].map(k=>prayerStep(k,'Abertura'));
 for(let i=1;i<=5;i++){
  const label=i+'ª dezena';
  seq.push(step('Eterno Pai',mercy.father,label+' · Conta maior'));
  for(let bead=1;bead<=10;bead++)seq.push(step('Pela sua dolorosa Paixão',mercy.passion,label,bead));
 }
 for(let i=1;i<=3;i++)seq.push(step('Deus Santo',mercy.holy,'Encerramento · '+i+' de 3'));
 seq.push(prayerStep('cruz','Encerramento'));
 return seq;
}
const cache={};
function read(key,fallback){
 try{const item=localStorage.getItem('theofides.devocao.'+key);return item==null?cache[key]??fallback:JSON.parse(item)}
 catch{return cache[key]??fallback}
}
function write(key,val){
 cache[key]=val;try{localStorage.setItem('theofides.devocao.'+key,JSON.stringify(val))}catch{}
}
function clamp(value,max){return Math.max(0,Math.min(max,Number.isInteger(value)?value:0));}
const scriptureBooks={Mt:'MAT',Mc:'MRK',Lc:'LUK',Jo:'JHN',At:'ACT',Rm:'ROM','1Cor':'1CO',Tg:'JAS',Sb:'WIS',Sl:'PSA',Pr:'PRO'};
function scriptureHref(reference){
 const match=reference.match(/^(\d?[A-Za-z]+)\s+(\d+)(?:\(\d+\))?,(\d+)/);
 return match&&scriptureBooks[match[1]]?'#biblia/'+scriptureBooks[match[1]]+'/'+match[2]+'/'+match[3]:'';
}
function scriptureLink(ref){
 const href=scriptureHref(ref);
 return href?'<a class="dv-scripture" href="'+href+'">'+esc(ref)+'</a>':esc(ref);
}
function paragraphs(content){return content.split('\n\n').map(p=>'<p>'+esc(p)+'</p>').join('');}
function citation(label,url){return '<p class="dv-source"><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' '+icon('external',13)+'</a></p>';}
function surround(root,html){
 stopSpeech();
 root.innerHTML='<div class="dv stack">'+html+'</div>';
}
function onclick(root,selector,fn){root.querySelector(selector)?.addEventListener('click',fn);}
function bookmark(root,id,title,href){
 const b=root.querySelector('[data-mark]');if(!b)return;
 function update(){const saved=isSaved(id);b.textContent=saved?'Salvo nos favoritos':'Salvar nos favoritos';b.setAttribute('aria-pressed',String(saved));}
 b.addEventListener('click',()=>{toggleSaved(id,title,href);update()});update();
}
function voice(root,content,deviceText){
 const b=root.querySelector('[data-voice]'),msg=root.querySelector('[data-voice-msg]');if(!b)return;
 let running=false;
 function reset(){running=false;b.textContent='Ouvir oração';b.setAttribute('aria-pressed','false');}
 b.onclick=()=>{
  if(running){stopSpeech();reset();return;}
  running=true;b.textContent='Parar narração';b.setAttribute('aria-pressed','true');
  speak(content,reset,()=>{reset();if(msg)msg.textContent='A narração não está disponível neste navegador.';},deviceText);
 };
}
const voiceButton='<button type="button" class="btn" data-voice aria-pressed="false">Ouvir oração</button>';
const voiceMsg='<small class="muted" role="status" data-voice-msg></small>';
const markButton='<button type="button" class="btn" data-mark>Salvar nos favoritos</button>';
function head(over,title,desc=''){return '<header class="dv-head"><h1 class="section-title">'+esc(title)+'</h1><p class="meta-line">'+esc(over)+'</p>'+(desc?'<p class="muted">'+esc(desc)+'</p>':'')+'</header>';}
function linkCard(href,title,detail,over,thumb){
 const a=thumb&&sacred[thumb];
 return '<a class="dv-card panel'+(a?' has-thumb':'')+'" href="'+href+'">'+(a?'<img class="dv-thumb" src="'+(a.small||a.src)+'" alt=""'+(a.lq?' style="background:url('+a.lq+') center 30%/cover"':' loading="lazy"')+' decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">':'')+'<span class="eyebrow">'+esc(over)+'</span><h2>'+esc(title)+'</h2><p>'+esc(detail)+'</p></a>';
}
function back(href,label){return '<a class="dv-back" href="'+href+'">'+icon('left',14)+' '+esc(label)+'</a>';}
function rosaries(root,slug){
 if(slug==='rosario')slug=read('lastGroup',dayGroup());
 if(!Object.hasOwn(mysteryGroups,slug)&&slug!=='misericordia'){
  const today=dayGroup();
  surround(root,head('Vida de oração','Terços','Reze no seu ritmo. A última conta fica guardada neste aparelho.')+'<div class="dv-grid">'+linkCard('#tercos/'+today,'Terço de Nossa Senhora','Cinco mistérios para contemplar a vida de Jesus com Maria.','Hoje · Mistérios '+mysteryGroups[today].name.toLowerCase(),today+'-1')+linkCard('#tercos/misericordia','Terço da Divina Misericórdia','Ofereça as cinco dezenas em oração pelo mundo inteiro.','Divina Misericórdia')+'</div>'+
   '<section class="panel dv-panel"><h2>Escolher os mistérios</h2><div class="dv-links">'+Object.entries(mysteryGroups).map(([k,v])=>'<a href="#tercos/'+k+'"><strong>'+v.name+'</strong><span>'+v.days+'</span></a>').join('')+'</div></section>'+citation('Como rezar o Rosário · Santa Sé',ROSARY_URL));return;
 }
 const isMercy=slug==='misericordia',label=isMercy?'Divina Misericórdia':'Mistérios '+mysteryGroups[slug].name.toLowerCase();
 if(!isMercy)write('lastGroup',slug);
 const key='terco.'+slug,seq=isMercy?makeMercy():makeRosary(slug);
 let pos=clamp(read(key,0),seq.length),flow=false;
 const total=seq.length;
 // Geometria do terço: laço de 5 dezenas + pingente (medalha, contas e crucifixo).
 const geo=rosaryGeometry();
 const nodeFor=p=>{
  if(p>=total)return null;
  if(isMercy){
   if(p===0)return 'cross';if(p===1)return 'A';if(p===2)return 's0';if(p===3)return 's1';
   if(p<59){const k=Math.floor((p-4)/11),r=(p-4)%11;return r===0?'L'+k:'d'+k+'-'+(r-1)}
   return p===total-1?'cross':'medal';
  }
  if(p<=1)return 'cross';if(p===2)return 'A';if(p<=5)return 's'+(p-3);if(p===6)return 's2';
  if(p<72){const k=Math.floor((p-7)/13),r=(p-7)%13;return r<=1?'L'+k:r<=11?'d'+k+'-'+(r-2):'d'+k+'-9'}
  return p===72?'medal':'cross';
 };
 const order=geo.order;
 function doneSet(){const s=new Set();for(let i=0;i<pos;i++){const n=nodeFor(i);if(n)s.add(n)}return s}
 const intro=back('#tercos','Todos os terços')+head('Terço guiado',label);
 const selectGroup=isMercy?'':'<label class="dv-select">Mistérios <select class="field" data-group>'+Object.entries(mysteryGroups).map(([id,v])=>'<option value="'+id+'" '+(id===slug?'selected':'')+'>'+v.name+'</option>').join('')+'</select></label>';
 surround(root,intro+'<div class="ro-layout"><div class="ro-visual" data-tap role="button" tabindex="0" aria-label="Avançar para a próxima conta">'+geo.svg+'<div class="ro-count" data-count></div><p class="ro-hint">Toque no terço para avançar</p></div><div class="stack" data-side></div></div>'+
  (isMercy?'':'<details class="panel dv-panel"><summary>Os cinco mistérios</summary><ol>'+mysteryGroups[slug].items.map(([a,r])=>'<li>'+a+' <small class="muted">'+scriptureLink(r)+'</small></li>').join('')+'</ol></details>')+
  citation(isMercy?'Como rezar · Vatican News':'Mistérios do Rosário · Santa Sé',isMercy?MERCY_URL:ROSARY_URL));
 const side=root.querySelector('[data-side]'),visual=root.querySelector('.ro-visual'),svg=visual.querySelector('svg'),glow=svg.querySelector('.ro-glow'),count=root.querySelector('[data-count]');
 function paintBeads(){
  const done=doneSet(),now=nodeFor(pos);
  svg.querySelectorAll('[data-node]').forEach(el=>{const n=el.dataset.node;el.classList.toggle('done',done.has(n)&&n!==now);el.classList.toggle('now',n===now)});
  const at=now&&geo.points[now];if(at){glow.setAttribute('cx',at[0]);glow.setAttribute('cy',at[1]);glow.style.display=''}else glow.style.display='none';
  const c=seq[pos];count.innerHTML=pos>=total?'Concluído':c&&c.bead?c.bead+'<small>de 10</small>':(pos+1)+'<small>de '+total+'</small>';
 }
 function panel(){
  if(pos>=total)return '<section class="dv-panel panel"><h2>Terço concluído</h2><p class="meta-line">'+(isMercy?'Cinco dezenas rezadas':'Cinco mistérios contemplados')+'</p><p>Permaneça por um momento em ação de graças pela intenção que apresentou.</p><div class="row dv-actions"><button class="btn btn-primary" data-restart>Rezar novamente</button><a class="btn" href="#caderno">Anotar no diário</a></div></section>';
  const current=seq[pos];
  return '<section class="panel dv-panel"><div class="dv-spread"><p class="eyebrow" data-label>'+esc(current.label)+'</p>'+selectGroup+'</div><div class="dv-progress" role="progressbar" aria-label="Progresso do terço" aria-valuenow="'+pos+'" aria-valuemin="0" aria-valuemax="'+total+'"><i style="width:'+((pos+1)/total*100)+'%"></i></div><article class="ro-text" aria-live="polite">'+(!isMercy&&/^Contemple/.test(current.body)?art(slug+'-'+(Math.floor((pos-7)/13)+1),'ro-art'):'')+'<h2>'+esc(current.title)+'</h2><div class="reader-text dv-text">'+paragraphs(current.body)+'</div></article><div class="row dv-actions"><button class="btn" data-prev '+(pos===0?'disabled':'')+'>Voltar</button><button class="btn btn-primary" data-next>'+(pos===total-1?'Concluir terço':'Avançar')+'</button>'+voiceButton+'<button type="button" class="btn" data-flow aria-pressed="'+flow+'" title="Narra cada oração e avança sozinho">'+(flow?'Parar oração guiada':'Rezar ouvindo')+'</button></div>'+voiceMsg+'<p class="ro-keys"><kbd>→</kbd> ou <kbd>espaço</kbd> avança · <kbd>←</kbd> volta</p></section>'+
   (pos>0?'<details class="dv-reset"><summary>Recomeçar este terço</summary><p>A contagem desta sequência voltará à primeira oração.</p><button class="btn" data-restart>Recomeçar do início</button></details>':'');
 }
 function bind(){
  onclick(side,'[data-next]',()=>move(pos+1));onclick(side,'[data-prev]',()=>move(pos-1));side.querySelectorAll('[data-restart]').forEach(b=>b.onclick=()=>{flow=false;move(0,true)});
  side.querySelector('[data-group]')?.addEventListener('change',e=>{location.hash='tercos/'+e.target.value});
  const f=side.querySelector('[data-flow]');if(f)f.onclick=()=>{flow=!flow;if(flow)narrate();else{stopSpeech()}f.setAttribute('aria-pressed',String(flow));f.textContent=flow?'Parar oração guiada':'Rezar ouvindo'};
  if(seq[pos])voice(side,seq[pos].title+'. '+seq[pos].body,devText(seq[pos]));
 }
 function narrate(){if(!flow||pos>=total||!root.isConnected)return;const c=seq[pos];speak(c.title+'. '+c.body,()=>{if(flow&&root.isConnected){if(pos<total-1){move(pos+1);setTimeout(narrate,350)}else{flow=false;move(pos+1)}}},()=>{flow=false;const b=side.querySelector('[data-flow]');if(b){b.setAttribute('aria-pressed','false');b.textContent='Rezar ouvindo'}},devText(c))}
 function draw(animate){
  const text=side.querySelector('.ro-text');
  const swap=()=>{side.innerHTML=panel();bind();paintBeads();const t=side.querySelector('.ro-text');if(animate&&t)t.classList.add('swap-in');if(pos>=total){visual.classList.add('ro-done');svg.querySelectorAll('[data-node]').forEach((el,i)=>el.style.setProperty('--n',i))}else visual.classList.remove('ro-done')};
  if(animate&&text&&!matchMedia('(prefers-reduced-motion: reduce)').matches){text.classList.add('swap-out');setTimeout(swap,150)}else swap();
 }
 function move(to,force){const next=clamp(to,total);if(next===pos&&!force)return;if(!flow)stopSpeech();pos=next;write(key,pos);haptic(pos>=total?[20,60,20]:seq[pos]&&!seq[pos].bead?14:7);paintBeads();draw(true);if(pos>=total){markPrayed();markDone('terco')}}
 visual.addEventListener('click',()=>{if(pos<total)move(pos+1)});
 visual.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(pos<total)move(pos+1)}});
 const onKey=e=>{if(!root.isConnected){document.removeEventListener('keydown',onKey);return}if(/input|textarea|select/i.test(e.target.tagName)||e.target.closest?.('dialog')||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'||(e.key===' '&&e.target.tagName!=='BUTTON')){e.preventDefault();if(pos<total)move(pos+1)}else if(e.key==='ArrowLeft'){e.preventDefault();move(pos-1)}};
 document.addEventListener('keydown',onKey);
 draw(false);
}
/* No terço, a voz do aparelho lê só a oração, sem repetir o título; o anúncio do mistério mantém o nome. */
function devText(c){return /^Contemple/.test(c.body)?undefined:c.body}
function rosaryGeometry(){
 const cx=150,cy=128,R=104,points={},order=[];let beads='';
 const slots=54,gap=0.2,start=Math.PI/2+gap,span=Math.PI*2-gap*2;
 const loop=[];for(let k=0;k<5;k++){loop.push('L'+k);for(let b=0;b<10;b++)loop.push('d'+k+'-'+b)}
 // a primeira conta grande fica no pingente, junto à medalha
 const ring=loop.filter(n=>n!=='L0');
 ring.forEach((n,i)=>{const a=start+span*(i/(ring.length-1));points[n]=[+(cx+Math.cos(a)*R).toFixed(1),+(cy+Math.sin(a)*R).toFixed(1)]});
 const my=cy+R+16;points.medal=[cx,my];points.L0=[cx,my+26];points.s2=[cx,my+46];points.s1=[cx,my+60];points.s0=[cx,my+74];points.A=[cx,my+96];points.cross=[cx,my+126];
 let chain='<circle class="ro-chain" cx="'+cx+'" cy="'+cy+'" r="'+R+'"/><path class="ro-chain" d="M'+cx+' '+(my+8)+'V'+(my+112)+'"/>';
 const glow='<circle class="ro-glow" r="12" cx="'+cx+'" cy="'+cy+'"/>';
 [...ring,'L0','s2','s1','s0','A'].forEach(n=>{const [x,y]=points[n],big=n[0]==='L'||n==='A';order.push(n);beads+='<circle data-node="'+n+'" class="ro-bead'+(big?' big':'')+'" cx="'+x+'" cy="'+y+'" r="'+(big?6.6:4.4)+'"/>'});
 beads+='<ellipse data-node="medal" class="ro-medal" cx="'+cx+'" cy="'+my+'" rx="9" ry="11"/><path data-node="cross" class="ro-cross" d="M'+cx+' '+(my+112)+'v32M'+(cx-10)+' '+(my+122)+'h20"/>';
 return {points,order,svg:'<svg viewBox="0 0 300 '+(my+152)+'" aria-hidden="true">'+chain+glow+beads+'</svg>'};
}
function prayerBook(root,slug){
 if(Object.hasOwn(P,slug)){
  const [title,cat,body,origin='Oração tradicional']=P[slug];
  surround(root,back('#oracoes','Todas as orações')+head(cat,title)+'<section class="panel dv-panel"><p class="eyebrow">'+origin+'</p><article class="reader-text dv-text">'+paragraphs(body)+'</article><div class="row dv-actions">'+voiceButton+markButton+'</div>'+voiceMsg+'</section>');bookmark(root,'oracoes/'+slug,title,'#oracoes/'+slug);voice(root,title+'. '+body);return;
 }
 surround(root,head('Biblioteca de oração','Orações','Escolha uma oração para ler, escutar ou guardar nos favoritos.')+
  '<section class="panel dv-panel"><div class="dv-filters"><label>Buscar oração<input type="search" data-q class="field" placeholder="Ex.: Ave-Maria"></label><label>Categoria<select data-cat class="field"><option>Todas</option>'+[...new Set(Object.values(P).map(v=>v[1]))].sort().map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label></div><div class="dv-links" data-results></div></section>');
 const search=root.querySelector('[data-q]'),cat=root.querySelector('[data-cat]'),results=root.querySelector('[data-results]');
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-\s]+/g,' ');
 function filter(){
  const matches=Object.entries(P).filter(([,v])=>(cat.value==='Todas'||v[1]===cat.value)&&norm(v[0]+' '+v[1]+' '+v[2]).includes(norm(search.value.trim())));
  results.innerHTML=matches.map(([id,v])=>'<a href="#oracoes/'+id+'"><strong>'+esc(v[0])+'</strong><span>'+esc(v[1])+'</span></a>').join('')||'<p role="status">Nenhuma oração encontrada. Experimente outra palavra ou categoria.</p>';
 }
 search.addEventListener('input',filter);cat.addEventListener('change',filter);filter();
}
const novenas={
 'aparecida':{title:'Nossa Senhora Aparecida',desc:'Nove dias com Maria, da escuta em Nazaré à oração com os apóstolos.',invocation:'Mãe Aparecida, acompanhai minha oração e conduzi-me a Jesus.',days:[
 ['Escutar','Lc 1,26–38','Maria se deixa interpelar pelo anúncio em sua casa. Em meio às vozes deste dia, abra espaço para escutar.','Senhor, pela intercessão de Nossa Senhora Aparecida, dai-me ouvidos atentos à vossa Palavra e à voz de quem precisa de mim.','Ouça alguém sem interromper.'],
 ['Sair ao encontro','Lc 1,39–45','A notícia recebida por Maria se transforma em visita. A fé também se expressa no caminho até a casa de outra pessoa.','Jesus, dai prontidão aos meus passos. Mostrai-me quem espera uma visita ou uma palavra de consolo.','Faça contato com uma pessoa que vive só.'],
 ['Agradecer','Lc 1,46–55','No cântico de Maria, os pequenos têm lugar. Recorde um bem recebido que você costuma considerar garantido.','Pai, recebei meu agradecimento. Ensinai-me a reconhecer os humildes por meio dos quais cuidais da minha vida.','Agradeça a alguém por um gesto específico.'],
 ['Acolher','Lc 2,1–7','Maria acolhe o Menino nas condições que encontra. Apresente as situações em que faltam recursos para cuidar de quem você ama.','Jesus de Belém, tornai minha casa acolhedora e nossas comunidades atentas às famílias sem abrigo.','Partilhe algo necessário com uma família.'],
 ['Guardar a Palavra','Lc 2,15–20','Maria guarda e medita o que escuta. Algumas palavras pedem tempo para dar fruto.','Senhor, guardai em mim uma palavra de esperança para os momentos em que tudo parece sem resposta.','Anote uma frase da leitura para reler à noite.'],
 ['Procurar Jesus','Lc 2,41–52','Maria e José voltam a Jerusalém à procura de Jesus. Reze pelas famílias que atravessam desencontros.','Pai de misericórdia, sustentai quem procura um filho ou espera uma reconciliação. Dai-me humildade para dar o primeiro passo.','Reserve tempo para uma conversa em família.'],
 ['Perceber a necessidade','Jo 2,1–11','Em Caná, Maria percebe o que falta durante uma festa. Pense em uma necessidade discreta que ainda não foi ouvida.','Cristo, abri meus olhos para o que falta à mesa dos outros e minhas mãos para repartir.','Separe alimentos ou tempo para uma ação solidária.'],
 ['Permanecer junto','Jo 19,25–27','Maria permanece junto à cruz. Em certas horas, estar presente já é um serviço de amor.','Jesus crucificado, dai constância à minha presença junto de quem sofre. Recebei a dor que hoje trago.','Ofereça companhia sem exigir explicações.'],
 ['Rezar em comunidade','At 1,12–14','Depois da Ascensão, Maria reza com os discípulos. Apresente a Deus a comunidade à qual você pertence.','Senhor, uni nossas famílias e paróquias na oração e no serviço. Pela intercessão da Mãe Aparecida, fazei-nos disponíveis ao Evangelho.','Inclua uma intenção da sua comunidade na oração de hoje.']
 ]},
 'sao-jose':{title:'São José',desc:'Uma novena pela família, pelo trabalho e pelas escolhas de cada dia.',invocation:'São José, guardião da Sagrada Família, rogai por nós.',days:[
 ['Discernimento','Mt 1,18–21','Antes de decidir, José considera o que fazer. Traga à oração uma decisão que ainda precisa amadurecer.','Pai, por intercessão de São José, dai-me a calma de pesar minhas escolhas e a coragem de corrigir o rumo.','Reserve alguns minutos para escutar antes de responder.'],
 ['Confiança','Mt 1,22–25','José acolhe Maria e assume sua responsabilidade pelo Menino. Recorde uma responsabilidade que pede renovada confiança.','Deus fiel, amparai quem assume hoje o cuidado de outra pessoa. Que ninguém caminhe sozinho.','Ofereça ajuda concreta a quem cuida de alguém.'],
 ['Simplicidade','Lc 2,4–7','Em Belém, José e Maria recebem Jesus em pobreza. Acolha diante de Deus os limites da sua casa.','Senhor Jesus, abençoai o que podemos oferecer. Libertai-nos da vergonha de pedir ajuda quando algo nos falta.','Partilhe uma refeição ou ofereça hospitalidade.'],
 ['Proteção','Mt 2,13–15','A partida para o Egito lembra as famílias obrigadas a deixar seu lugar. Reze pelos que buscam segurança.','Pai dos pequenos, abri caminhos de acolhida para quem foge do perigo. Fazei de mim um vizinho atento.','Informe-se sobre uma iniciativa de acolhida da sua comunidade.'],
 ['Recomeço','Mt 2,19–23','O retorno exige outra escolha de caminho. Apresente uma mudança que despertou insegurança em sua vida.','Senhor, acompanhai os nossos recomeços. Dai-nos prudência para encontrar o próximo passo possível.','Resolva uma pequena pendência que dificulta um recomeço.'],
 ['Trabalho digno','Mt 13,54–55','Em Nazaré, Jesus é reconhecido como filho do carpinteiro. Recorde as mãos que tornam possível a sua rotina.','Deus criador, sustentai quem procura emprego e quem trabalha sem reconhecimento. Que nossas decisões respeitem a dignidade de cada trabalhador.','Agradeça a uma pessoa cujo trabalho costuma passar despercebido.'],
 ['Presença','Lc 2,41–46','Maria e José procuram juntos o Menino. Pense em quem divide com você as responsabilidades da casa.','Pai, ensinai-nos a repartir os cuidados e a acolher as preocupações uns dos outros.','Assuma uma tarefa de cuidado que costuma ficar para outra pessoa.'],
 ['Paciência','Lc 2,48–50','Nem tudo se torna claro de imediato. Recorde uma conversa em que você precisou de mais tempo para compreender.','Senhor, guardai-me das conclusões precipitadas. Dai-me mansidão para perguntar e atenção para escutar.','Retome com serenidade uma conversa importante.'],
 ['Fidelidade','Lc 2,51–52','A vida de Nazaré se constrói em dias comuns. Agradeça por uma fidelidade silenciosa que sustenta sua família.','Deus de bondade, pela intercessão de São José, fortalecei as famílias e tornai-nos fiéis nos pequenos deveres.','Combine um gesto de cuidado que possa repetir durante a semana.']
 ]},
 'espirito-santo':{title:'Espírito Santo',desc:'Peça os dons do Espírito e transforme a oração em serviço.',invocation:'Vinde, Espírito Santo, habitai em nós.',days:[
 ['A promessa','Jo 14,15–17','Jesus promete aos discípulos o auxílio do Espírito. Fale a Deus de uma situação em que você precisa de companhia.','Pai, tornai meu coração disponível ao Espírito que prometestes. Que eu reconheça o vosso cuidado neste dia.','Reserve um momento sem distrações para a oração.'],
 ['Sabedoria','Sb 9,1–10','A sabedoria é pedida como dom. Reze sobre o valor que orienta suas decisões quando ninguém está olhando.','Espírito de sabedoria, fazei-me desejar o bem que permanece e escolher com amor.','Examine uma prioridade da sua semana.'],
 ['Entendimento','Lc 24,44–49','O Ressuscitado abre a inteligência dos discípulos. Traga uma passagem da Escritura que gostaria de compreender melhor.','Espírito de entendimento, iluminai minha leitura e dai-me humildade para aprender com a Igreja.','Releia o Evangelho do dia com atenção a um detalhe.'],
 ['Conselho','At 15,28–29','No discernimento da comunidade, a escuta acompanha a decisão. Reze pelas pessoas que precisam aconselhar outras.','Espírito de conselho, purificai minhas intenções e fazei minhas palavras servirem ao bem de quem as escuta.','Procure uma pessoa de confiança para discernir uma escolha.'],
 ['Fortaleza','At 4,29–31','A comunidade pede coragem para anunciar a Palavra. Nomeie o bem que você tem receio de fazer.','Espírito de fortaleza, sustentai minha perseverança e o ânimo de quem luta pela justiça.','Dê um passo concreto em uma tarefa difícil.'],
 ['Ciência','Sl 19(18),2–7','A criação desperta o olhar para a bondade do Criador. Contemple algo que costuma ignorar no caminho.','Espírito de ciência, ensinai-me a reconhecer a vossa obra e a cuidar da casa que recebemos.','Escolha um gesto de cuidado com a criação.'],
 ['Piedade','Rm 8,14–17','O Espírito nos conduz à confiança dos filhos. Reze pelas pessoas que têm dificuldade de chamar Deus de Pai.','Espírito de piedade, aproximai-me do Pai e tornai meu coração fraterno diante dos que me cercam.','Reze o Pai-Nosso com calma, incluindo alguém em sua intenção.'],
 ['Temor de Deus','Pr 9,10','A reverência abre espaço para a sabedoria. Reconheça diante de Deus que sua vida é um dom.','Espírito Santo, conservai em mim o respeito amoroso pela vossa presença e pela dignidade dos meus irmãos.','Escolha uma palavra respeitosa onde seria fácil responder com desprezo.'],
 ['Pentecostes','At 2,1–11','Discípulos antes reunidos a portas fechadas passam a anunciar as maravilhas de Deus. Entregue o serviço para o qual se sente chamado.','Espírito de Pentecostes, renovai vossa Igreja. Dai-nos linguagem que aproxime, coragem que sirva e caridade que permaneça.','Disponibilize uma habilidade para ajudar sua comunidade.']
 ]},
 'santa-teresinha':{title:'Santa Teresinha',desc:'Nove dias para exercitar a confiança e a caridade nos pequenos gestos.',invocation:'Santa Teresinha do Menino Jesus, rogai por nós.',days:[
 ['Pequenez','Mt 18,1–5','Jesus coloca uma criança no meio dos discípulos. Entregue a necessidade de ser sempre reconhecido.','Jesus, por intercessão de Santa Teresinha, ensinai-me a receber o vosso amor com simplicidade.','Faça um bem discreto.'],
 ['Confiança','Mt 6,25–34','Jesus convida os discípulos a observar as aves e os lírios. Apresente a preocupação que mais ocupa seu pensamento.','Pai, acolhei minhas inquietações e dai-me força para cuidar do que tenho diante de mim hoje.','Resolva com calma uma tarefa de cada vez.'],
 ['Escuta','Tg 1,19–22','A disposição para ouvir precede a resposta. Recorde uma pessoa com quem você costuma perder a paciência.','Senhor, ensinai-me a ouvir até o fim e a procurar o bem escondido nas pequenas conversas.','Faça uma pergunta sincera e escute a resposta.'],
 ['Caridade','1Cor 13,4–7','A caridade toma forma na paciência e na bondade. Pense em um gesto simples que alguém pode receber hoje.','Jesus, tornai minha bondade concreta nas tarefas partilhadas e nas demoras inesperadas.','Facilite o trabalho de outra pessoa.'],
 ['Misericórdia','Lc 6,36–38','A misericórdia de Deus inspira nossa maneira de julgar. Apresente uma ofensa que ainda pesa.','Pai misericordioso, curai nossas feridas e ajudai-nos a construir a paz com verdade e prudência.','Evite repetir um comentário que expõe desnecessariamente alguém.'],
 ['Oração escondida','Mt 6,5–8','Jesus convida à oração em segredo. Deixe diante do Pai o que suas palavras não alcançam.','Pai, recebei o silêncio que hoje consigo oferecer. Sustentai quem reza com dificuldade.','Faça uma breve pausa de silêncio.'],
 ['Serviço','Jo 13,3–15','Jesus inclina-se para lavar os pés dos discípulos. Observe que serviço simples pode assumir.','Cristo servidor, ponde amor em minhas mãos e gratidão em meu olhar para quem me serve.','Faça uma tarefa de serviço sem esperar agradecimento.'],
 ['Missão','Mt 9,35–38','O olhar compassivo de Jesus alcança as multidões. Reze por quem anuncia o Evangelho longe de casa.','Senhor da messe, sustentai os missionários e fazei de mim presença fraterna onde vivo.','Interceda por uma comunidade missionária.'],
 ['Perseverança','Jo 15,9–12','Permanecer no amor se aprende dia após dia. Agradeça por um pequeno gesto que conseguiu repetir nesta novena.','Jesus, guardai-me no vosso amor. Pela intercessão de Santa Teresinha, dai-me fidelidade para recomeçar a cada manhã.','Escolha um gesto de caridade para continuar amanhã.']
 ]}
};
function novelProgress(id){
 const x=read('novena.'+id,[]);return Array.isArray(x)?[...new Set(x.filter(n=>Number.isInteger(n)&&n>=0&&n<9))]:[];
}
function novenaBook(root,slug){
 const id=slug.split('/')[0];
 if(!Object.hasOwn(novenas,id)){
  surround(root,head('Devoções','Novenas','Escolha uma intenção e reserve um momento de oração por nove dias.')+'<div class="dv-grid">'+Object.entries(novenas).map(([key,n])=>{const count=novelProgress(key).length;return linkCard('#novenas/'+key,n.title,n.desc,count===9?'Novena concluída':count?count+' de 9 dias rezados':'Roteiro de 9 dias','novena-'+key)}).join('')+'</div>');return;
 }
 const n=novenas[id],done=novelProgress(id);const next=n.days.findIndex((_,i)=>!done.includes(i));
 let d=next===-1?8:next;const matched=slug.match(/\/([1-9])$/);if(matched)d=Number(matched[1])-1;
 function show(){
  const [title,ref,reflection,petition,action]=n.days[d],marked=done.includes(d);
  surround(root,back('#novenas','Todas as novenas')+head('Novena · Roteiro autoral',n.title)+art('novena-'+id,'tall')+
   '<section class="panel dv-panel"><div class="dv-spread"><h2>Os nove dias</h2><span class="muted">'+done.length+' de 9 rezados</span></div><nav class="dv-days" aria-label="Dias da novena">'+n.days.map((day,i)=>'<button type="button" data-day="'+i+'" class="'+(done.includes(i)?'completed ':'')+(i===d?'active':'')+'" aria-label="Dia '+(i+1)+', '+esc(day[0])+(done.includes(i)?', rezado':'')+'" '+(i===d?'aria-current="step"':'')+'>'+(i+1)+'</button>').join('')+'</nav>'+
   (done.length===9?'<p role="status" class="dv-notice">Novena concluída. Seus nove dias estão registrados.</p>':'')+'</section>'+
   '<section class="panel dv-panel"><p class="eyebrow">Dia '+(d+1)+' · '+scriptureLink(ref)+'</p><h2>'+esc(title)+'</h2><div class="reader-text dv-text"><p>'+esc(reflection)+'</p><p>Apresente a Deus a intenção desta novena.</p><p>'+esc(petition)+' '+esc(n.invocation)+'</p></div><p class="dv-call"><strong>Para viver hoje</strong> '+esc(action)+'</p><div class="row dv-actions">'+(marked?'<button class="btn" data-unmark>Desmarcar este dia</button>':'<button class="btn btn-primary" data-markday>Marcar dia como rezado</button>')+(d<8?'<button class="btn" data-nextday>Próximo dia</button>':'')+voiceButton+markButton+'</div>'+voiceMsg+'</section>');
  root.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{d=Number(b.dataset.day);show()});
  onclick(root,'[data-markday]',()=>{if(!done.includes(d))done.push(d);write('novena.'+id,done);show()});
  onclick(root,'[data-unmark]',()=>{const idx=done.indexOf(d);if(idx>=0)done.splice(idx,1);write('novena.'+id,done);show()});
  onclick(root,'[data-nextday]',()=>{d=Math.min(d+1,8);show()});
  voice(root,'Dia '+(d+1)+'. '+title+'. '+reflection+' Apresente a Deus a intenção desta novena. '+petition+' '+n.invocation+' Para viver hoje. '+action);
  bookmark(root,'novenas/'+id,'Novena · '+n.title,'#novenas/'+id);
 }
 show();
}
const lectios={
 'bom-pastor':{title:'O bom pastor',ref:'Jo 10,11–15',book:'JHN',chapter:10,start:11,end:15,desc:'A voz de quem conhece e cuida.',question:'Qual gesto do pastor revela sua relação com as ovelhas?',meditate:'Quem conhece você pelo nome? Recorde quando uma presença fiel ajudou você a atravessar um tempo de medo.',pray:'Jesus, bom Pastor, apresento as pessoas que me foram confiadas. Ensinai-me a cuidar com liberdade e ternura.',act:'Procure hoje uma pessoa que precisa de companhia e escute o que ela quer partilhar.'},
 'emaus':{title:'No caminho de Emaús',ref:'Lc 24,28–35',book:'LUK',chapter:24,start:28,end:35,desc:'Reconhecer o Senhor à mesa.',question:'Em que momento os discípulos reconhecem Jesus? O que fazem em seguida?',meditate:'Recorde uma conversa ou refeição em que você redescobriu a esperança.',pray:'Ficai conosco, Senhor, quando anoitecer. Abri nossos olhos para reconhecer vossa presença.',act:'Convide alguém para partilhar uma refeição ou disponha-se a ouvir sua história.'},
 'videira':{title:'Permanecer no amor',ref:'Jo 15,9–12',book:'JHN',chapter:15,start:9,end:12,desc:'O mandamento da amizade com Cristo.',question:'Quais palavras se repetem? Observe a ligação entre amor, alegria e mandamento.',meditate:'De que modo sua maneira de tratar uma pessoa próxima pode expressar o amor recebido de Deus?',pray:'Jesus, ensinai-me a permanecer em vosso amor. Olhai com bondade a pessoa de quem hoje me recordo.',act:'Escolha uma demonstração concreta de cuidado para oferecer ainda hoje.'},
 'samaritano':{title:'Fazer-se próximo',ref:'Lc 10,30–37',book:'LUK',chapter:10,start:30,end:37,desc:'Detenha o olhar junto ao caminho.',question:'Observe os verbos que descrevem as ações do samaritano. Qual deles chama sua atenção?',meditate:'Em seu caminho habitual, quem costuma precisar que você pare por um instante?',pray:'Senhor de misericórdia, tornai minhas mãos disponíveis para cuidar de quem sofre.',act:'Ofereça ajuda concreta e respeite a maneira como a pessoa deseja recebê-la.'},
 'marta-e-maria':{title:'À escuta de Jesus',ref:'Lc 10,38–42',book:'LUK',chapter:10,start:38,end:42,desc:'Uma visita, uma casa e duas irmãs.',question:'Como cada irmã recebe Jesus? Escute a resposta que ele dá a Marta.',meditate:'Que preocupação tem ocupado todo o seu espaço interior? Apresente-a sem pressa.',pray:'Jesus, visitante da nossa casa, fazei habitar em nós a atenção a vossa Palavra e o gosto de servir.',act:'Separe um momento do dia para ouvir outra pessoa com atenção inteira.'}
};
const phases=['Leitura','Meditação','Oração','Contemplação','Ação'];
function lectio(root,slug){
 if(!Object.hasOwn(lectios,slug)){
  surround(root,head('Leitura orante','Lectio divina','Escolha uma passagem para ler, meditar, rezar, contemplar e levar à vida.')+'<div class="dv-grid">'+Object.entries(lectios).map(([key,l])=>linkCard('#lectio/'+key,l.title,l.desc,l.ref,'lectio-'+key)).join('')+'</div>'+citation('Verbum Domini, 87 · Santa Sé',LECTIO_URL));return;
 }
 const l=lectios[slug],key='lectio.'+slug,notekey=key+'.nota';
 let idx=clamp(read(key,0),5);
 function show(){
  const complete=idx===5,heading=back('#lectio','Todas as leituras orantes')+head('Lectio divina · '+l.ref,l.title)+(idx===0||complete?art('lectio-'+slug,'wide'):'');
  if(complete){
   const note=read(notekey,'');
   surround(root,heading+'<section class="panel dv-panel"><p class="eyebrow">Cinco etapas percorridas</p><h2>Leitura orante concluída</h2><p>'+esc(l.act)+'</p>'+(note?'<h3>Sua anotação</h3><p class="dv-note">'+esc(note)+'</p>':'')+'<div class="row"><button class="btn btn-primary" data-repeat>Rezar novamente</button>'+markButton+'</div></section>');
   onclick(root,'[data-repeat]',()=>move(0));bookmark(root,'lectio/'+slug,'Lectio · '+l.title,'#lectio/'+slug);return;
  }
  const task=[l.question,l.meditate,l.pray,'Permaneça em silêncio diante de Deus. Quando a atenção se dispersar, volte a uma palavra da passagem. Termine este momento quando desejar.',l.act][idx];
  const refurl='#biblia/'+l.book+'/'+l.chapter+'/'+l.start;
  surround(root,heading+'<section class="panel dv-panel"><nav class="dv-phases" aria-label="Etapas da leitura orante">'+phases.map((v,i)=>'<button type="button" data-phase="'+i+'" class="'+(idx===i?'active':'')+'" '+(idx===i?'aria-current="step"':'')+'>'+v+'</button>').join('')+'</nav><p class="eyebrow">Etapa '+(idx+1)+' de 5</p><h2>'+phases[idx]+'</h2>'+
    (idx===0?'<div class="dv-passage"><div class="reader-text" data-passage role="status">Carregando passagem…</div><small class="muted" data-edition></small></div><a class="dv-back" href="'+refurl+'">Abrir o capítulo na Bíblia</a>':'')+
    '<p class="reader-text dv-text">'+esc(task)+'</p><label class="dv-input" for="dv-note">Minha anotação <small class="muted"> · guardada neste aparelho</small></label><textarea id="dv-note" class="field" rows="3" placeholder="Uma palavra, uma intenção ou um gesto…">'+esc(read(notekey,''))+'</textarea>'+
    '<div class="row dv-actions"><button class="btn" data-prev '+(idx===0?'disabled':'')+'>Voltar</button><button class="btn btn-primary" data-next>'+(idx===4?'Concluir leitura orante':'Próxima etapa')+'</button>'+voiceButton+'</div>'+voiceMsg+'</section>'+citation('Verbum Domini, 87 · Santa Sé',LECTIO_URL));
  root.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>move(Number(b.dataset.phase)));
  onclick(root,'[data-next]',()=>move(idx+1));onclick(root,'[data-prev]',()=>move(idx-1));
  root.querySelector('#dv-note').addEventListener('input',e=>write(notekey,e.target.value));
  voice(root,task);
  if(idx===0){
   const output=root.querySelector('[data-passage]'),edition=root.querySelector('[data-edition]');
   import('./bible.js').then(m=>m.getPassage(l.book,l.chapter,l.start,l.end)).then(v=>{
    if(!output.isConnected)return;if(!v?.trim())throw new Error();
    output.textContent=v;edition.textContent='Bíblia Portuguesa Mundial · edição em revisão';
    voice(root,l.ref+'. '+v+' '+task);
   }).catch(()=>{if(output.isConnected)output.textContent='Consulte '+l.ref+' pelo link para o capítulo.';});
  }
 }
 function move(to){idx=clamp(to,5);write(key,idx);show();}
 show();
}
function addStyle(){
 if(document.getElementById('devotions-css'))return;
 const style=document.createElement('style');style.id='devotions-css';style.textContent=`
 .dv{--dv-accent:var(--accent,#654374);--dv-line:var(--line,#ddd7de);--dv-tint:color-mix(in srgb,var(--dv-accent) 7%,transparent);max-width:1060px}
 .dv h2{font-family:var(--serif,Georgia,serif);font-weight:500;font-size:clamp(1.4rem,3vw,1.9rem);line-height:1.2;margin:.3rem 0 .75rem}
 .dv h3{font-family:inherit;font-size:1.05rem;margin:1rem 0 .35rem}
 .dv-head h1{margin:.2rem 0 .4rem}.dv-head p{margin:0 0 .3rem}.dv-head .muted{max-width:68ch;line-height:1.6}
 .dv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:1rem}
 .dv-card,.dv-panel{padding:clamp(1.15rem,3vw,2rem);min-width:0}
 .dv-card{display:block;color:inherit;text-decoration:none;transition:background .15s,border-color .15s}
 .dv-card:hover,.dv-card:focus-visible{border-color:var(--dv-accent);background:var(--dv-tint)}
 .dv-card p{font-size:1rem;line-height:1.55;color:var(--muted,inherit);margin:.45rem 0 0}
 .dv-scripture{color:inherit;text-decoration:underline;text-underline-offset:.18em}.dv-back,.dv-source a{color:var(--dv-accent);text-decoration:underline;text-underline-offset:.25em}
 .dv-back{font-size:.93rem;font-weight:600;align-self:flex-start}
 .dv .eyebrow{margin:0 0 .5rem}.dv-source,.dv-reset{font-size:.9rem;margin:0}
 .dv details summary{cursor:pointer;font-weight:650;line-height:1.6}
 .dv details ol{padding-left:1.45rem;line-height:1.95}
 .dv-spread,.dv-select{display:flex;gap:.7rem;align-items:center;justify-content:space-between;flex-wrap:wrap}
 .dv-select{font-size:.88rem;color:var(--muted,inherit)}.dv-select .field{width:auto;min-height:40px}
 .dv-progress{height:4px;border-radius:8px;overflow:hidden;background:var(--dv-line);margin:1rem 0 1.5rem}
 .dv-progress i{display:block;height:100%;background:var(--dv-accent)}
 .dv-beads{display:flex;align-items:center;flex-wrap:wrap;gap:.44rem;margin:.95rem 0}
 .dv-beads i{display:block;width:.67rem;height:.67rem;border:1.2px solid var(--dv-accent);border-radius:50%}
 .dv-beads .done{background:var(--dv-accent);opacity:.63}.dv-beads .now{background:var(--dv-accent);outline:2px solid var(--dv-accent);outline-offset:2px}
 .dv-beads span{font-size:.84rem;margin-left:.3rem}.dv-text{max-width:68ch;line-height:1.8}
 .dv-text p{margin:.55rem 0 1rem}.dv-actions{margin-top:1.25rem;flex-wrap:wrap;gap:.65rem}
 .dv .btn:disabled{opacity:.45;cursor:default}
 .dv-filters{display:grid;grid-template-columns:2fr 1fr;gap:1rem}.dv-filters label,.dv-input{display:block;font-weight:600;font-size:.9rem}
 .dv-filters .field,.dv textarea{display:block;margin-top:.3rem;width:100%;font:inherit}
 .dv-links{display:grid;gap:.1rem;margin-top:.7rem}.dv-links a{display:flex;justify-content:space-between;align-items:center;text-decoration:none;color:inherit;border-bottom:1px solid var(--dv-line);padding:.88rem .15rem;gap:.75rem}
 .dv-links a:last-child{border-bottom:0}.dv-links a:hover strong{text-decoration:underline}.dv-links a span{font-size:.9rem;text-align:right;color:var(--muted,inherit)}
 .dv-days,.dv-phases{display:flex;flex-wrap:wrap;gap:.45rem;margin:.8rem 0 .3rem}
 .dv-days button,.dv-phases button{border:1px solid var(--dv-line);background:transparent;color:inherit;cursor:pointer;border-radius:.65rem;font:inherit;font-size:.9rem;min-height:44px;min-width:44px}
 .dv-days .completed{background:var(--dv-tint);text-decoration:underline;text-underline-offset:.25em}
 .dv-days .active,.dv-phases .active{background:var(--dv-accent);color:white;border-color:var(--dv-accent)}
 .dv-phases{margin:0 0 1.5rem}.dv-phases button{padding:.45rem .75rem}
 .dv-call,.dv-notice,.dv-passage{border-left:3px solid var(--dv-accent);padding:.7rem 1rem;background:var(--dv-tint);line-height:1.65}
 .dv-call strong{display:block}.dv-passage{margin:1rem 0}.dv-passage [data-passage],.dv-note{white-space:pre-line}
 .dv-input{margin-top:1.15rem}.dv textarea{resize:vertical;padding:.7rem;min-height:78px}
 @media(max-width:520px){.dv-filters{grid-template-columns:1fr}.dv-actions .btn{flex:1 1 auto}.dv-links a{align-items:flex-start}.dv-days{gap:.28rem}.dv-select{width:100%;justify-content:flex-start}}
 `;
 document.head.append(style);
}
export function renderPrayer(root,section,slug=''){
 addStyle();if(Array.isArray(slug))slug=slug.join('/');slug=String(slug||'').replace(/^\/+|\/+$/g,'');
 if(section==='tercos')return rosaries(root,slug==='hoje'?dayGroup():slug);
 if(section==='novenas')return novenaBook(root,slug);
 if(section==='lectio')return lectio(root,slug);
 return prayerBook(root,slug);
}

export const prayerSearch=[
 ...Object.entries(P).map(([slug,[title,category]])=>({title,href:'#oracoes/'+slug,category:'Orações · '+category})),
 ...Object.entries(lectios).map(([slug,l])=>({title:l.title,href:'#lectio/'+slug,category:'Lectio Divina'})),
 ...Object.entries(mysteryGroups).map(([slug,m])=>({title:'Mistérios '+m.name,href:'#tercos/'+slug,category:'Rosário'}))
];

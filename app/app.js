import {startOffline,bindInstallPanel} from './install.js';
import {sacred} from './art/sacred.js';
import {groupedMarks,removeMarks} from './marks.js';
import {icon,esc,readStore,writeStore,savedItems,toggleSaved,isSaved,stopSpeech,toast,haptic,markPrayed,prayedDays,dayStamp,doneToday,markDone,speak,recordedFiles} from './shared.js';
import {enabled as accountOn,account,startAccount,finishGoogle} from './conta.js';
const main=document.querySelector('#main');
const nav=[['hoje','sun','Hoje'],['biblia','book','Bíblia'],['rezar','hands','Rezar'],['salvos','bookmark','Guardados']];
/* A que aba cada página pertence. O que não está aqui fica em Rezar. */
const tabOf={hoje:'hoje',abertura:'hoje',liturgia:'hoje',santos:'hoje',ajustes:'hoje',sobre:'hoje',conta:'hoje',privacidade:'hoje',biblia:'biblia',salmos:'biblia',salvos:'salvos',caderno:'salvos'};
const tabFor=base=>tabOf[base]||'rezar';
const entries=[
 ['liturgia','book','Liturgia diária','Leituras da Missa','Palavra','green'],
 ['biblia','headphones','Bíblia narrada','73 livros para ler e ouvir','Palavra','green'],
 ['tercos','rosary','Terços','Reze conta a conta','Oração','wine'],
 ['oracoes','hands','Orações','Para cada momento','Oração','gold'],
 ['novenas','candle','Novenas','Nove dias de oração','Oração','clay'],
 ['santos','saint','Santos do dia','Testemunhos de fé','Palavra','sage'],
 ['salmos','scroll','Salmos','Os 150 salmos','Palavra','blue'],
 ['musicas','music','Músicas','Cantos e instrumentais','Mídia','clay'],
 ['videos','video','Vídeos','Meditações e formação','Mídia','blue'],
 ['lectio','book','Lectio Divina','Leitura orante guiada','Oração','green'],
 ['formacao','cross','Formação','Missa, Catecismo e Liturgia das Horas','Formação','gold'],
 ['caderno','journal','Diário espiritual','Guarde suas intenções e reflexões','Pessoal','wine']
];
const mysteries=['gloriosos','gozosos','dolorosos','gloriosos','luminosos','dolorosos','gozosos'];
const extra=[
 ['Pai-Nosso','#oracoes/pai-nosso','Oração'],['Ângelus','#oracoes/angelus','Oração'],['Ave-Maria','#oracoes/ave-maria','Oração'],['Terço da Misericórdia','#tercos/misericordia','Terço'],
 ['Novena a São José','#novenas/sao-jose','Novena'],['Novena ao Espírito Santo','#novenas/espirito-santo','Novena'],['Novena de Santa Teresinha','#novenas/santa-teresinha','Novena'],
 ['Exame de consciência','#formacao/exame','Formação'],['Liturgia das Horas','#formacao/horas','Formação'],['Guia da Missa','#formacao/missa','Formação'],['Catecismo da Igreja Católica','#formacao/catecismo','Formação'],
 ['Salmo 23 · O bom pastor','#salmos/23','Salmos'],['Evangelho de João','#biblia/JHN/1/1','Bíblia'],['Novena a Nossa Senhora Aparecida','#novenas/aparecida','Novena']
];
const name=()=>{const n=readStore('theofides.name','');return typeof n==='string'?n:''};
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const group=key=>entries.find(x=>x[0]===key);
const navel=(base,mobile=false)=>nav.map(([url,glyph,label])=>`<a href="#${url}" ${url===base?'aria-current="page"':''}>${icon(glyph,mobile?21:17)}<span>${label}</span></a>`).join('');
const titles={hoje:'Hoje',rezar:'Rezar',explorar:'Rezar',salvos:'Guardados',ajustes:'Preferências',sobre:'Sobre e fontes',conta:'Conta',privacidade:'Privacidade',...Object.fromEntries(entries.map(x=>[x[0],x[2]]))};
const todayFormat=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'});
const searchDialog=document.querySelector('#search-dialog'),query=document.querySelector('#search-input');
let pageTicket=0,searchList=entries.map(e=>[e[2],'#'+e[0],e[4]+' · '+e[3]]).concat(extra),searchLoaded=false,viewDate='',lastFocus='';
const listRow=(href,glyph,title,desc,done=false)=>`<a class="day-row${done?' done':''}" href="${esc(href)}"><span class="day-icon">${icon(done?'check':glyph,20)}</span><span class="day-copy"><strong>${esc(title)}</strong>${desc?`<small>${esc(desc)}</small>`:''}${done?'<span class="sr-only">Feito hoje</span>':''}</span>${icon('chevron',16)}</a>`;
/* Obras em domínio público do Commons, com uma pintura local para quando não houver conexão. */
const spareArt='./art/verso-deserto.webp';
const blur={'./art/inicio-manha.webp':'#8b7a5c','./art/verso-deserto.webp':'#5b4a48','./art/verso-prodigo.webp':'#4a3320'};
for(const a of Object.values(sacred))if(a.lq)blur[a.src]=blur[a.small]=`url(${a.lq})`;
/* O fundo é um borrão da própria pintura: a página nunca mostra um buraco enquanto a imagem chega. */
const artImg=(src,alt='',first=false)=>`<img src="${esc(src)}" alt="${esc(alt)}" ${first?'fetchpriority="high" ':''}decoding="async" style="background:${esc(blur[src]||'#2a352c')} var(--focus,50% 30%)/cover" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${spareArt}'">`;
const dayArt=now=>sacred[mysteries[now.getDay()]+'-1']?.src||spareArt;
function botanical(){let leaves='';for(let i=0;i<7;i++){let x=i*10,y=-i*9;leaves+=`<path d="M${x} ${y}q-13 -3 -16 -20 15 5 16 20m3 -3q15 3 22 -10-15 -2-22 10"/>`}return `<svg class="botanical" aria-hidden="true" viewBox="0 0 115 110"><g transform="translate(21 95)" stroke="currentColor" stroke-width="1" fill="none"><path d="M-12 13Q20 -12 72 -68"/>${leaves}</g></svg>`}
function dailyVerse(today,summary){
 if(summary?.verse&&summary?.verseRef){return {line:summary.verse,ref:summary.verseRef,link:'#liturgia/'+dateKey(today)}}
 const options=[
 ['A minha alma tem sede de Deus, do Deus vivo.','Sl 42,3','#salmos/42'],['Bem-aventurados os que promovem a paz.','Mt 5,9','#biblia/MAT/5/9'],['Alegrai-vos sempre no Senhor.','Fl 4,4','#biblia/PHP/4/4'],['Permanecei no meu amor.','Jo 15,9','#biblia/JHN/15/9'],['O Senhor é meu pastor.','Sl 23,1','#salmos/23'],['Em tudo dai graças.','1Ts 5,18','#biblia/1TH/5/18'],['Vinde a mim, todos vós que estais cansados.','Mt 11,28','#biblia/MAT/11/28']
 ];const [line,ref,link]=options[today.getDay()];return {line,ref,link}
}
const litColors={green:['#3f6b4a','#9ccf9f'],white:['#b8964f','#f6eccf'],violet:['#6e4a7e','#c9a6d8'],red:['#a33b3b','#f0a0a0'],rose:['#c27a8e','#f2bfcc'],gold:['#b8934a','#f0d699'],black:['#3a3a36','#bbb']};
function applyLit(key){const c=litColors[key]||litColors.green;document.documentElement.style.setProperty('--lit',c[0]);document.documentElement.style.setProperty('--lit-dot',c[1])}
const greetingWord=h=>h<5?'Boa noite':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
function moment(now=new Date()){
 const h=now.getHours(),clock=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit'}).format(now);
 if(h>=5&&h<11)return {tag:clock+' · Manhã',title:'Oferecimento da manhã',text:'Entregue a Deus o dia que começa, antes das primeiras tarefas.',href:'#oracoes/oferecimento-da-manha',go:'Rezar agora',art:'./art/inicio-manha.webp',focus:'50% 25%'};
 if(h>=11&&h<14)return {tag:clock+' · Meio-dia',title:'Ângelus',text:'Ao meio-dia, a Igreja para e recorda a Anunciação do Senhor a Maria.',href:'#oracoes/angelus',go:'Rezar o Ângelus',art:sacred['gozosos-1']?.src,focus:'60% 40%'};
 if(h>=14&&h<17)return {tag:clock+' · Hora da Misericórdia',title:'Terço da Misericórdia',text:'Às três da tarde, a Igreja recorda a morte de Jesus na cruz.',href:'#tercos/misericordia',go:'Rezar o terço',art:'./art/verso-prodigo.webp',focus:'30% 30%'};
 if(h>=17&&h<20)return {tag:clock+(h<18?' · Fim da tarde':' · Começo da noite'),title:'Mistérios '+mysteries[now.getDay()],text:'Reze o terço do dia, conta a conta, no seu ritmo.',href:'#tercos/hoje',go:'Começar o terço',art:dayArt(now),focus:'50% 30%'};
 return {tag:clock+' · Noite',title:'Exame de consciência',text:'Releia o dia diante de Deus em cinco passos, antes de descansar.',href:'#formacao/exame',go:'Fazer o exame',art:spareArt,focus:'56% 30%'};
}
const ago=ms=>{const m=Math.round(ms/60000);if(m<2)return 'agora há pouco';if(m<60)return 'há '+m+' min';const h=Math.round(m/60);if(h<24)return 'há '+h+' h';const d=Math.round(h/24);return d===1?'ontem':'há '+d+' dias'};
/* Retomar a última página, quando ela não é um dos itens do dia. */
function continueRow(skip){
 const last=readStore('theofides.last',null);
 if(!last||typeof last.href!=='string'||!/^#[\w/-]+$/.test(last.href)||Date.now()-(Number(last.when)||0)>7*864e5||skip.some(h=>last.href===h||last.href.startsWith(h+'/')))return '';
 let part='';const m=last.href.match(/^#tercos\/(\w+)/);
 if(m){const slug=m[1]==='hoje'?mysteries[new Date().getDay()]:m[1],pos=Number(readStore('theofides.devocao.terco.'+slug,0))||0,total=slug==='misericordia'?63:74;if(pos>0&&pos<total)part=', '+Math.round(pos/total*100)+'% rezado'}
 return listRow(last.href,'repeat',last.title||'Última leitura','Continuar de onde parou'+part);
}
function activeCandle(){const list=readStore('theofides.candles',[]);return (Array.isArray(list)?list:[]).find(c=>Date.now()-c.lit<864e5)}
function candleCard(){
 const c=activeCandle(),until=c?new Intl.DateTimeFormat('pt-BR',{weekday:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(c.lit+864e5)):'';
 return `<div class="now-card candle-card"><div class="candle ${c?'lit':''}" aria-hidden="true"><span class="halo"></span><span class="flame"></span><span class="wick"></span><span class="wax"></span></div><div class="candle-copy">${c?`<span class="now-tag">${icon('candle',15)} Vela acesa · ${esc(ago(Date.now()-c.lit))}</span><p class="candle-intent">${esc(c.text||'Pelas intenções do meu coração.')}</p><span class="candle-meta">Arde até ${esc(until)}.</span><a class="text-link" href="#caderno">Guardar no diário ${icon('chevron',13)}</a>`:`<h3>Acenda uma vela</h3><span class="now-tag">${icon('candle',15)} Vela de intenção</span><p>Ela fica acesa por 24 horas com a sua intenção.</p><form data-candle><input class="field" name="intent" maxlength="90" placeholder="Por quem você reza?" aria-label="Intenção da vela"><button class="btn btn-primary">Acender</button></form>`}</div></div>`;
}
function weekStrip(){
 const days=prayedDays(),now=new Date(),start=new Date(now);start.setDate(now.getDate()-((now.getDay()+6)%7));
 const names=['seg','ter','qua','qui','sex','sáb','dom'];let count=0,cells='';
 for(let i=0;i<7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=dayStamp(d),on=days.has(k),today=k===dayStamp(now);if(on)count++;cells+=`<li class="${on?'on ':''}${today?'today':''}" title="${on?'Você rezou neste dia':''}"><b></b>${names[i]}</li>`}
 return `<div class="week" aria-label="Sua semana de oração: ${count} de 7 dias"><ol aria-hidden="true">${cells}</ol><span>${count?count===1?'1 dia de oração nesta semana':count+' dias de oração nesta semana':'Sua semana de oração começa hoje'}</span></div>`;
}
const shareImage=(text,ref)=>import('./share-image.js').then(m=>m.openShareImage({text,ref})).catch(()=>toast('O criador de imagens não abriu. Confira sua conexão.'));
/* Início: um próximo passo, três itens do dia e o versículo. Uma jornada (como a Quaresma) pode ocupar o lugar de moment(). */
function renderHome(container,summary={}){
 const now=new Date(),date=dateKey(now),v=dailyVerse(now,summary),greeting=name().trim(),mo=moment(now),done=doneToday();viewDate=date;
 const savedId='meditacao-'+date;if(summary.colorKey)applyLit(summary.colorKey);
 const saint=summary.saint&&summary.saint!=='Santos do dia'?summary.saint:'Testemunhos de fé';
 const day=[
  ['liturgia','#liturgia','book','Liturgia de hoje',summary.gospel?'Evangelho: '+summary.gospel:'Leituras, salmo e Evangelho'],
  ['terco','#tercos/hoje','rosary','Terço','Mistérios '+mysteries[now.getDay()]],
  ['santos','#santos','saint','Santo do dia',saint],
  ['lectio','#lectio','candle','Lectio Divina','Leitura orante guiada']
 ].filter(x=>x[1]!==mo.href).slice(0,3);
 container.innerHTML=`<div class="home-intro"><div><h1>${greetingWord(now.getHours())}${greeting?', <em>'+esc(greeting)+'</em>':''}.</h1><p class="today-line">${todayFormat.format(now)}</p></div>${summary.season?`<a class="lit-chip" href="#liturgia/${date}" title="Abrir o calendário litúrgico"><i></i>${esc(summary.season)}</a>`:''}</div>
 <div class="home-grid"><article class="next-step"><span class="next-art" style="--focus:${mo.focus}">${artImg(mo.art||spareArt,'',true)}</span><div class="next-copy"><span class="next-tag">${esc(mo.tag)}</span><h2>${esc(mo.title)}</h2><p>${esc(mo.text)}</p><a class="next-btn" href="${mo.href}">${esc(mo.go)}</a></div></article>
 <section class="home-day" aria-label="Para hoje"><div class="day-list">${day.map(([k,href,g,t,d])=>listRow(href,g,t,d,done.has(k))).join('')}${continueRow(day.map(x=>x[1]).concat(mo.href))}</div>${weekStrip()}</section>
 <article class="verse-card"><div class="verse-top"><h2 class="verse-label">Versículo do dia</h2><div class="verse-actions"><button id="share-verse" class="verse-save" title="Criar imagem do versículo" aria-label="Criar imagem do versículo">${icon('image',20)}</button><button id="save-verse" class="verse-save ${isSaved(savedId)?'marked':''}" title="Salvar versículo" aria-label="Salvar versículo" aria-pressed="${isSaved(savedId)}">${icon('bookmark',20)}</button></div></div><blockquote>${esc(v.line)}</blockquote><a class="verse-ref" href="${v.link}">${esc(v.ref)}</a>${botanical()}</article></div>`;
 container.querySelector('#save-verse').onclick=e=>{const b=e.currentTarget,fresh=toggleSaved(savedId,v.ref+' · '+v.line,v.link);b.classList.toggle('marked',fresh);b.setAttribute('aria-pressed',String(fresh));b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');haptic()};
 container.querySelector('#share-verse').onclick=()=>shareImage(v.line,v.ref);
}
function bindCandle(container){
 const form=container.querySelector('[data-candle]');if(!form)return;
 form.onsubmit=e=>{e.preventDefault();const text=form.intent.value.trim();const list=readStore('theofides.candles',[]);if(!writeStore('theofides.candles',[{id:Date.now(),lit:Date.now(),text},...(Array.isArray(list)?list:[])].slice(0,30)))return;haptic(20);markPrayed();
  const card=form.closest('.now-card');const tmp=document.createElement('div');tmp.innerHTML=candleCard();const fresh=tmp.firstElementChild;fresh.querySelector('.candle').classList.remove('lit');card.replaceWith(fresh);requestAnimationFrame(()=>requestAnimationFrame(()=>fresh.querySelector('.candle').classList.add('lit')));toast('Vela acesa. Ela arde por 24 horas.')};
}
function intro(kicker,title,desc=''){return `<header class="page-intro"><h1>${esc(title)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</header>`}
function renderPray(root){
 const now=new Date(),tiles=[
  ['tercos/hoje','Terço','Mistérios '+mysteries[now.getDay()],sacred[mysteries[now.getDay()]+'-1']?.small||spareArt,'50% 30%'],
  ['novenas','Novenas','Nove dias de oração',sacred['novena-sao-jose']?.small,'50% 20%'],
  ['tercos/misericordia','Misericórdia','Terço das três da tarde','./art/verso-prodigo.webp','30% 28%'],
  ['formacao/exame','Exame de consciência','Cinco passos com calma',spareArt,'56% 30%']];
 const list=(title,keys)=>`<section class="pray-list"><h2>${title}</h2><div class="day-list">${keys.map(k=>{const e=group(k);return listRow('#'+k,e[1],e[2],e[3])}).join('')}</div></section>`;
 root.innerHTML=intro('','Rezar')+`<div class="pray-tiles">${tiles.map(([href,t,d,src,focus])=>`<a class="pray-tile" href="#${href}" style="--focus:${focus}">${artImg(src||spareArt)}<span><strong>${t}</strong><small>${d}</small></span></a>`).join('')}</div>${candleCard()}<div class="pray-lists">${list('Orar com a Palavra',['oracoes','lectio','salmos','liturgia'])}${list('Aprender e escutar',['formacao','santos','musicas','videos'])}</div>`;
 bindCandle(root);
}
function renderSaved(root){
 root.innerHTML=intro('Seu espaço','Guardados','Seus versículos destacados e as páginas que você guardou.')+`<div class="saved-tabs" role="group" aria-label="O que mostrar"><button type="button" class="chip" data-tab="marks">Destaques</button><button type="button" class="chip" data-tab="pages">Páginas</button></div><div class="saved-list"></div><a class="journal-link" href="#caderno">${icon('journal',23)}<span><strong>Diário espiritual</strong><small>Suas intenções e reflexões</small></span>${icon('chevron',17)}</a>${account()?'':accountRow()}`;
 const list=root.querySelector('.saved-list');let tab=groupedMarks().length?'marks':'pages';
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
 function drawMarks(){const a=groupedMarks();list.innerHTML=a.length?a.map((m,i)=>`<article class="mk-card" data-mark="${m.color}"><div class="mk-head"><h2><a href="${esc(m.href)}">${esc(m.ref)}</a></h2><button type="button" class="icon-button" data-image="${i}" aria-label="Criar imagem de ${esc(m.ref)}">${icon('image',20)}</button><button type="button" class="icon-button" data-unmark="${i}" aria-label="Remover destaque de ${esc(m.ref)}">${icon('trash',17)}</button></div><p>${esc(m.text)}</p>${m.note?`<p class="mk-note-text">${esc(m.note)}</p>`:''}</article>`).join(''):`<div class="empty panel"><span class="tile-icon tone-gold">${icon('pen',26)}</span><h2>Seus destaques ficam aqui</h2><p>Na Bíblia, toque em um versículo para dar cor, anotar ou criar uma imagem.</p><a class="btn btn-primary" href="#biblia">Abrir a Bíblia</a></div>`;
  list.querySelectorAll('[data-image]').forEach(b=>b.onclick=()=>{const m=a[Number(b.dataset.image)];shareImage(m.text,m.ref)});
  list.querySelectorAll('[data-unmark]').forEach(b=>b.onclick=()=>{const m=a[Number(b.dataset.unmark)];if(m.note&&b.dataset.confirm!=='1'){b.dataset.confirm='1';toast('Este destaque tem uma nota. Toque de novo para remover.');return}if(removeMarks(m.ids)){toast('Destaque removido.');draw()}})}
 function draw(){root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));if(tab==='marks')return drawMarks();const a=savedItems();list.innerHTML=a.length?a.map((v,i)=>`<div class="saved-row"><a href="${esc(/^#[\w/-]+$/.test(v.href)?v.href:'#rezar')}">${icon('bookmark',18)}<span>${esc(v.title)}</span></a><button type="button" data-remove="${i}" class="icon-button" aria-label="Remover ${esc(v.title)} dos guardados">${icon('trash',16)}</button></div>`).join(''):`<div class="empty panel"><span class="tile-icon tone-gold">${icon('bookmark',26)}</span><h2>Suas páginas salvas ficam aqui</h2><p>Toque no marcador de uma leitura ou oração para guardá-la.</p><a class="btn btn-primary" href="#rezar">Escolher uma oração</a></div>`;list.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{let v=a[Number(b.dataset.remove)];const row=b.closest('.saved-row');row.classList.add('out');setTimeout(()=>{toggleSaved(v.id,v.title,v.href);draw()},300)})}draw();
}
function renderJournal(root){
 const key='theofides.journal',draftKey='theofides.journalDraft';
 root.innerHTML=intro('Seu espaço','Diário espiritual','Um lugar para suas intenções, agradecimentos e reflexões.')+`<form class="panel stack journal-form"><label class="label">Tipo de anotação<select class="field" name="kind"><option>Intenção</option><option>Agradecimento</option><option>Reflexão</option></select></label><label class="label">Sua anotação<textarea class="field" rows="5" maxlength="5000" required name="body" placeholder="O que você traz para a oração de hoje?"></textarea></label><div class="row"><button class="btn btn-primary">Guardar anotação</button><small class="muted">Guardada neste navegador.</small></div></form><section class="stack notes"></section>`;
 const f=root.querySelector('form'),notes=root.querySelector('.notes'),draft=readStore(draftKey,{});if(draft&&typeof draft==='object'){f.body.value=draft.body||'';f.kind.value=draft.kind||'Intenção'}f.oninput=()=>writeStore(draftKey,{body:f.body.value,kind:f.kind.value});
 function draw(){const a=readStore(key,[]);notes.innerHTML=a.length?'<h2>Minhas anotações</h2>'+a.map(n=>`<article class="panel note"><div class="row"><strong>${esc(n.kind)}</strong><small>${new Date(n.id).toLocaleDateString('pt-BR')}</small></div><p>${esc(n.body)}</p><button class="text-link" data-delete="${n.id}">Excluir</button></article>`).join(''):'';notes.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(b.dataset.confirm!=='1'){b.dataset.confirm='1';b.textContent='Confirmar exclusão';return}writeStore(key,readStore(key,[]).filter(n=>n.id!==Number(b.dataset.delete)));draw()})}
 f.onsubmit=e=>{e.preventDefault();if(!f.body.value.trim()){f.body.focus();return}if(writeStore(key,[{id:Date.now(),kind:f.kind.value,body:f.body.value.trim()},...readStore(key,[])])){f.reset();writeStore(draftKey,{});toast('Anotação guardada.');draw()}};draw();
}
function themePref(){const t=readStore('theofides.theme','auto');return ['auto','dia','noite'].includes(t)?t:'auto'}
const resolvedTheme=()=>{const t=themePref();return t==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'noite':'dia'):t};
function paintTheme(){const t=resolvedTheme();document.documentElement.dataset.theme=t;const b=document.querySelector('#theme-toggle');if(b){b.innerHTML=icon(t==='noite'?'sun':'moon',20);b.setAttribute('aria-label',t==='noite'?'Usar tema claro':'Usar tema noturno');b.title=b.getAttribute('aria-label')}document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=t==='noite'?'#0e1714':'#faf7ef')}
function setTheme(pref,origin){
 writeStore('theofides.theme',pref);
 const go=()=>paintTheme();
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){go();return}
 const r=origin?.getBoundingClientRect?.(),x=r?r.left+r.width/2:innerWidth/2,y=r?r.top+r.height/2:0;
 const root=document.documentElement;root.style.setProperty('--vt-x',x+'px');root.style.setProperty('--vt-y',y+'px');root.classList.add('theme-vt');
 const vt=document.startViewTransition(go);vt.finished.finally(()=>root.classList.remove('theme-vt'));
}
function setScale(v){const n=Math.min(1.4,Math.max(.85,Number(v)||1));writeStore('theofides.readScale',n);document.documentElement.style.setProperty('--read-scale',String(n))}
/* Só aparece quando a conta está configurada (conta-config.js). */
const accountRow=()=>{if(!accountOn)return '';const me=account();return `<div class="day-list account-row">${listRow('#conta','saint',me?'Sua conta':'Entrar ou criar conta',me?me.email:'Opcional. Leve preferências e salvos a outro aparelho')}</div>`};
function renderSettings(root){
 const voiceMode=readStore('theofides.voiceMode','gravada')==='aparelho'?'aparelho':'gravada';const pref=themePref(),scale=Number(readStore('theofides.readScale',1))||1,haptics=readStore('theofides.haptics',true);
 root.innerHTML=intro('Seu espaço','Preferências',account()?'Ajuste a capela ao seu jeito de rezar. Suas escolhas vão com a sua conta.':'Ajuste a capela ao seu jeito de rezar. Tudo fica guardado neste aparelho.')+accountRow()+`<div class="settings-grid">
 <form class="panel stack settings-form"><h2>Você</h2><label class="label">Como quer ser chamado?<input name="nickname" class="field" value="${esc(name())}" maxlength="32" autocomplete="given-name" placeholder="Seu nome"></label><label class="label">Velocidade da narração<select class="field" name="rate">${[.75,.85,1,1.15,1.25,1.5].map(n=>`<option value="${n}">${String(n).replace('.',',')}×</option>`).join('')}</select></label><label class="row" style="font-weight:600"><input type="checkbox" name="haptics" ${haptics?'checked':''} style="width:20px;height:20px;accent-color:var(--green)"> Vibrar levemente a cada conta do terço</label><div><button class="btn btn-primary">Salvar preferências</button></div></form>
 <article class="panel stack"><h2>Leitura</h2><div><p class="label" id="theme-label">Tema</p><div class="seg" role="group" aria-labelledby="theme-label">${[['auto','auto','Automático'],['dia','sun','Dia'],['noite','moon','Noite']].map(([k,g,l])=>`<button type="button" data-theme-pref="${k}" aria-pressed="${pref===k}">${icon(g,16)} ${l}</button>`).join('')}</div><p class="muted" style="font-size:.85rem;margin-top:8px">O automático segue o modo claro ou escuro do aparelho.</p></div>
 <label class="label">Tamanho do texto de leitura<div class="scale-row"><span>A</span><input type="range" name="scale" min="0.85" max="1.4" step="0.05" value="${scale}" aria-valuetext="${Math.round(scale*100)}%"><span>A</span></div></label><p class="scale-sample">O Senhor é meu pastor, nada me faltará. Em verdes prados ele me faz descansar.</p>
 <div><p class="label" id="voice-label">Voz da narração</p><div class="seg" role="group" aria-labelledby="voice-label">${[['gravada','headphones','Voz gravada'],['aparelho','volume','Voz do aparelho']].map(([k,g,l])=>`<button type="button" data-voice-pref="${k}" aria-pressed="${voiceMode===k}">${icon(g,16)} ${l}</button>`).join('')}</div><p class="muted" style="font-size:.85rem;margin-top:8px">A voz gravada narra orações, terços, novenas, Lectio Divina e o exame de consciência. Bíblia, liturgia e santos usam a melhor voz em português do aparelho.</p><div class="row" style="margin-top:10px"><button class="btn" type="button" data-voice-test>${icon('play',16)} Ouvir exemplo</button><button class="btn" type="button" data-audio-download>${icon('bookmark',16)} Baixar orações para ouvir offline</button></div><small class="muted" data-audio-status role="status"></small></div></article>
 <article class="panel stack offline-panel"><h2>Instalar e usar offline</h2><p><strong>iPhone</strong> · Abra a capela no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Ative Abrir como App da Web, se aparecer, e toque em Adicionar.</p><p><strong>Android</strong> · No Chrome, abra o menu ⋮, escolha a opção de instalar ou adicionar à tela inicial e confirme.</p><div><button class="btn btn-primary" id="install-native" type="button" hidden>Instalar Theofides</button></div><h3>Biblioteca neste aparelho</h3><p>Depois de instalar, abra pelo ícone com internet e aguarde a confirmação abaixo. A Bíblia completa, os salmos, os terços, as novenas, o calendário de 2026 e 2027 e as mídias originais ficam disponíveis offline.</p><strong id="offline-status" role="status" aria-live="polite">Verificando disponibilidade…</strong><div><button id="prepare-offline" class="btn" type="button" hidden>Tentar download novamente</button></div><p class="muted">A voz da Bíblia depende do idioma instalado no aparelho. Vídeos do YouTube, páginas externas e consultas de liturgia fora desses dois anos exigem conexão.</p><a class="text-link" href="#abertura">Ver tela de abertura</a></article>
 <article class="panel stack"><h2>Cópia dos seus dados</h2><p>Favoritos, diário, velas, progresso dos terços e das novenas ficam só neste navegador. Baixe uma cópia para levar a outro aparelho ou guardar.</p><div class="row"><button class="btn" type="button" data-export>${icon('bookmark',16)} Baixar cópia</button><label class="btn" style="cursor:pointer">${icon('repeat',16)} Restaurar cópia<input type="file" accept="application/json,.json" data-import hidden></label></div></article></div>`;
 const f=root.querySelector('form'),rate=readStore('theofides.voiceRate',1);if(![...f.rate.options].some(o=>Number(o.value)===Number(rate)))f.rate.add(new Option(String(rate)+'×',rate));f.rate.value=rate;
 f.onsubmit=e=>{e.preventDefault();writeStore('theofides.name',f.nickname.value.trim());writeStore('theofides.voiceRate',Number(f.rate.value));writeStore('theofides.haptics',f.haptics.checked);profileBadge();toast('Preferências salvas.')};
 root.querySelectorAll('[data-theme-pref]').forEach(b=>b.onclick=()=>{setTheme(b.dataset.themePref,b);root.querySelectorAll('[data-theme-pref]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 const range=root.querySelector('[name=scale]');range.oninput=()=>{setScale(range.value);range.setAttribute('aria-valuetext',Math.round(range.value*100)+'%')};
 root.querySelector('[data-export]').onclick=()=>{const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('theofides.'))data[k]=localStorage.getItem(k)}const blob=new Blob([JSON.stringify({app:'theofides',version:1,saved:new Date().toISOString(),data},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='theofides-copia-'+dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Cópia baixada.')};
 root.querySelector('[data-import]').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const json=JSON.parse(await file.text());if(json.app!=='theofides'||typeof json.data!=='object')throw 0;Object.entries(json.data).forEach(([k,v])=>{if(k.startsWith('theofides.')&&typeof v==='string')localStorage.setItem(k,v)});window.dispatchEvent(new CustomEvent('theofides:store',{detail:'theofides.saved'}));toast('Cópia restaurada.');paintTheme();profileBadge()}catch{toast('Este arquivo não é uma cópia do Theofides.')}e.target.value=''};
 root.querySelectorAll('[data-voice-pref]').forEach(b=>b.onclick=()=>{writeStore('theofides.voiceMode',b.dataset.voicePref);root.querySelectorAll('[data-voice-pref]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));stopSpeech()});
 const test=root.querySelector('[data-voice-test]');test.onclick=()=>{if(test.dataset.on){stopSpeech();test.dataset.on='';test.innerHTML=icon('play',16)+' Ouvir exemplo';return}test.dataset.on='1';test.innerHTML=icon('stop',16)+' Parar';const done=()=>{test.dataset.on='';test.innerHTML=icon('play',16)+' Ouvir exemplo'};speak('Glória ao Pai. Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.',done,done)};
 root.querySelector('[data-audio-download]').onclick=async e=>{const b=e.currentTarget,status=root.querySelector('[data-audio-status]');b.disabled=true;const files=await recordedFiles();let ok=0;for(const f of files){try{const r=await fetch(f);if(r.ok){await r.arrayBuffer();ok++}}catch{}if(!status.isConnected)return;status.textContent='Baixando orações gravadas: '+ok+' de '+files.length}status.textContent=ok===files.length?'Orações gravadas prontas para ouvir offline.':'Parte das gravações não baixou. Confira a conexão e tente de novo.';b.disabled=false};
 bindInstallPanel(root);
}
const sources=[
 ['Bíblia Portuguesa Mundial','Texto bíblico em domínio público e edição com deuterocanônicos.','https://ebible.org/find/details.php?id=porbrbsl'],
 ['Canção Nova','Liturgia diária e santo do dia, no Brasil.','https://liturgia.cancaonova.com/'],
 ['Vatican News','Calendário dos santos e notícias da Igreja.','https://www.vaticannews.va/pt/santo-do-dia.html'],
 ['Santa Sé','Documentos da Igreja, Catecismo e Rosário.','https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html']
];
function renderAbout(root){
 root.innerHTML=intro('Theofides','Sobre e fontes','A Theofides é uma capela digital independente, em português do Brasil.')+`<div class="about-grid"><article class="panel stack"><h2>Fontes de leitura</h2>${sources.map(([t,d,u])=>`<a class="source-item" href="${u}" target="_blank" rel="noopener noreferrer"><strong>${t} ${icon('external',14)}</strong><span>${d}</span></a>`).join('')}</article><article class="panel stack"><h2>Sobre o conteúdo</h2><p>As referências da Missa seguem o calendário brasileiro indicado na seção de liturgia. Para a proclamação na celebração, consulte o Lecionário aprovado. O leitor bíblico traz uma tradução independente, identificada nos créditos.</p><p>As novenas autorais, as meditações e os instrumentais criados para a capela são identificados em suas páginas. A Bíblia é narrada pela voz em português disponível no aparelho.</p><h3>Seu espaço pessoal</h3><p>Favoritos, anotações e progresso ficam no navegador em que você usa a capela. Limpar os dados do navegador remove esses registros${accountOn?', menos o que estiver guardado na sua conta':''}.</p><a class="text-link" href="#privacidade">Privacidade</a></article></div>`;
}
function profileBadge(){const n=name().trim()[0];const b=document.querySelector('#profile');if(n)b.textContent=n.toLocaleUpperCase('pt-BR');else b.innerHTML=icon('sparkle',17)}
const contentBases=['liturgia','santos','biblia','salmos','tercos','oracoes','novenas','lectio','musicas','videos','formacao'];
function remember(base,host){
 if(!contentBases.includes(base))return;
 const h1=host.querySelector('h1')?.textContent?.trim(),title=(h1&&h1.length<80?h1:titles[base]);
 const entry={href:location.hash||'#'+base,title,section:titles[base],when:Date.now()};
 writeStore('theofides.last',entry);
 const recent=readStore('theofides.recent',[]);writeStore('theofides.recent',[entry,...(Array.isArray(recent)?recent:[]).filter(r=>r.href!==entry.href)].slice(0,6));
 if(base!=='musicas'&&base!=='videos')markPrayed();
 if(['liturgia','santos','lectio'].includes(base))markDone(base);
}
const depthOf=raw=>{const [b,...p]=(raw||'hoje').replace(/^#\/?/,'').split('/');const deep=p.filter(Boolean).length;return b==='hoje'||!b?0:['rezar','explorar','salvos'].includes(b)||(b==='biblia'&&!deep)?1:2+deep};
let lastDepth=depthOf(location.hash);
async function render(){
 const id=++pageTicket,raw=location.hash.replace(/^#\/?/,'')||'hoje';if(raw==='main'){history.replaceState(null,'','#hoje');return render()}
 const [base,...parts]=raw.split('/'),slug=parts.join('/'),parent=tabFor(base);
 stopSpeech();document.querySelectorAll('audio,video').forEach(e=>e.pause());document.querySelector('.nav-main').innerHTML=navel(parent);document.querySelector('#mobile-nav').innerHTML=navel(parent,true);profileBadge();document.title=(titles[base]||'Página')+' · Theofides';
 const host=document.createElement('div');host.className=base==='hoje'||base==='abertura'?'home-page':'inside-page';if(id>1)host.classList.add('page-enter');main.replaceChildren(host);window.scrollTo({top:0,behavior:'instant'});
 if(!['hoje','abertura','rezar','explorar','biblia','salvos'].includes(base)){const crumbs=document.createElement('nav');crumbs.className='crumbs';crumbs.setAttribute('aria-label','Você está em');crumbs.innerHTML=`<a href="#${parent}">${nav.find(n=>n[0]===parent)[2]}</a> ${icon('chevron',12)}<span>${esc(titles[base]||'Página')}</span>`;main.insertBefore(crumbs,host)}
 try{
 if(base==='hoje'||base==='abertura'){const quick=await Promise.race([import('./daily.js'),new Promise(r=>setTimeout(()=>r(null),350))]);if(id!==pageTicket)return;if(quick){renderHome(host,quick.getDaySummary(new Date()));return}renderHome(host);const d=await import('./daily.js');if(id===pageTicket){renderHome(host,d.getDaySummary(new Date()));host.querySelectorAll(':scope>*').forEach(x=>x.style.animation='none')}return}
 if(base==='rezar'||base==='explorar')return renderPray(host);if(base==='salvos')return renderSaved(host);if(base==='caderno')return renderJournal(host);if(base==='ajustes')return renderSettings(host);if(base==='sobre')return renderAbout(host);
 if(base==='conta'||base==='privacidade'){const m=await import('./conta-tela.js');if(id!==pageTicket)return;if(base==='conta'){m.renderAccount(host,googleResult);googleResult=''}else m.renderPrivacy(host);return}
 if(['liturgia','santos'].includes(base))await (await import('./daily.js')).renderDaily(host,{saint:base==='santos'});
 else if(['biblia','salmos'].includes(base))await (await import('./bible.js')).renderBible(host,{psalm:base==='salmos'});
 else if(['tercos','oracoes','novenas','lectio'].includes(base))await (await import('./prayer.js')).renderPrayer(host,base,slug);
 else if(['musicas','videos'].includes(base))await (await import('./media.js')).renderMedia(host,base,slug);
 else if(base==='formacao')await (await import('./formation.js')).renderFormation(host,slug);
 else{host.innerHTML=intro('Navegação','Página não encontrada')+'<a class="btn" href="#hoje">Voltar ao início</a>';return}
 if(id===pageTicket)setTimeout(()=>{if(id===pageTicket)remember(base,host)},500);
 }catch(err){console.error(err);if(id===pageTicket&&base!=='hoje')host.innerHTML='<div class="panel stack"><h2>Esta página não carregou</h2><p>Confira sua conexão e tente novamente.</p><button class="btn" id="reload-view">Tentar novamente</button></div>';host.querySelector('#reload-view')?.addEventListener('click',render)}
}
function navigate(){
 if(searchDialog.open)searchDialog.close();
 const d=depthOf(location.hash);document.documentElement.dataset.nav=d<lastDepth?'back':'forward';lastDepth=d;
 render();
}
/* ----- busca ----- */
let selected=0;
function mark(text,q){const t=esc(text);if(!q)return t;const n=norm(text),i=n.indexOf(q);return i<0?t:esc(text.slice(0,i))+'<mark>'+esc(text.slice(i,i+q.length))+'</mark>'+esc(text.slice(i+q.length))}
function renderSearch(){
 const q=norm(query.value.trim());let html='';
 if(!q){const recent=readStore('theofides.recent',[]).filter(r=>r&&/^#[\w/-]+$/.test(r.href)).slice(0,4);if(recent.length)html+=`<div class="search-caption">Recentes</div>`+recent.map(r=>row(r.title,r.href,r.section,'')).join('')}
 let matches=searchList.filter(x=>!q||norm(x[0]+' '+x[2]).includes(q));const unique=new Set();matches=matches.filter(x=>!unique.has(x[1])&&unique.add(x[1]));
 if(q)matches.sort((a,b)=>(norm(a[0]).startsWith(q)?0:1)-(norm(b[0]).startsWith(q)?0:1));
 matches=matches.slice(0,q?25:7);
 html+=`<div class="search-caption">${q?'Resultados':'Na biblioteca'}</div>`+(matches.length?matches.map(([title,href,category])=>row(title,href,category,q)).join(''):`<p class="muted">Nada encontrado para “${esc(query.value.trim())}”. Para procurar palavras nos versículos, use a busca da <a href="#biblia" style="text-decoration:underline">Bíblia narrada</a>.</p>`);
 const wrap=document.querySelector('#search-results');wrap.innerHTML=html;selected=0;paintSelection();
 wrap.querySelectorAll('a').forEach(a=>a.onclick=()=>searchDialog.close());
}
function row(title,href,category,q){return `<a class="search-match" role="option" href="${esc(href)}"><span><strong>${mark(title,q)}</strong><small>${esc(category||'')}</small></span>${icon('chevron',16)}</a>`}
function paintSelection(){const items=[...document.querySelectorAll('#search-results .search-match')];items.forEach((a,i)=>a.setAttribute('aria-selected',String(i===selected)));items[selected]?.scrollIntoView({block:'nearest'})}
query.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();searchDialog.close();return}const items=document.querySelectorAll('#search-results .search-match');if(!items.length)return;if(e.key==='ArrowDown'){e.preventDefault();selected=(selected+1)%items.length;paintSelection()}else if(e.key==='ArrowUp'){e.preventDefault();selected=(selected-1+items.length)%items.length;paintSelection()}else if(e.key==='Enter'){e.preventDefault();items[selected]?.click()}});
async function openSearch(){lastFocus=document.activeElement?.id;query.value='';renderSearch();searchDialog.showModal();query.focus();if(!searchLoaded){searchLoaded=true;const modules=await Promise.allSettled([import('./media.js'),import('./prayer.js'),import('./daily.js')]);for(const m of modules){if(m.status!=='fulfilled')continue;for(const item of m.value.mediaSearch||m.value.prayerSearch||m.value.saintsIndex?.()||[]){if(item.title&&item.href)searchList.push([item.title,item.href,item.category||(m.value.saintsIndex?'Santos do dia':'Biblioteca')])}}if(searchDialog.open)renderSearch()}}
const isMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
document.querySelector('#search-open').innerHTML=icon('search',19)+`<span class="st-label">Buscar</span><kbd>${isMac?'⌘':'Ctrl'} K</kbd>`;document.querySelector('#search-close').innerHTML=icon('close');document.querySelector('#search-glyph').innerHTML=icon('search');
document.querySelector('#search-open').onclick=openSearch;document.querySelector('#search-close').onclick=()=>searchDialog.close();
searchDialog.addEventListener('click',e=>{if(e.target===searchDialog){const r=searchDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)searchDialog.close()}});searchDialog.addEventListener('close',()=>document.getElementById(lastFocus)?.focus());query.oninput=renderSearch;
document.querySelector('#profile').onclick=()=>location.hash='ajustes';document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus()};
document.querySelector('#theme-toggle').onclick=e=>setTheme(resolvedTheme()==='noite'?'dia':'noite',e.currentTarget);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(themePref()==='auto')paintTheme()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!searchDialog.open)openSearch()}else if(e.key==='/'&&!/input|textarea|select/i.test(e.target.tagName)&&!searchDialog.open){e.preventDefault();openSearch()}});
window.addEventListener('hashchange',navigate);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&['','#hoje'].includes(location.hash)&&viewDate!==dateKey())render()});
/* Rótulos que vinham acima dos títulos passam para baixo deles, como linha de contexto. */
function settleLabels(scope){scope.querySelectorAll('.eyebrow').forEach(el=>{const next=el.nextElementSibling;if(next&&/^H[1-3]$/.test(next.tagName)){next.after(el);el.classList.replace('eyebrow','meta-line')}})}
new MutationObserver(()=>settleLabels(main)).observe(main,{childList:true,subtree:true});
paintTheme();
startOffline();
/* A conta mudou algo neste aparelho: atualiza a aparência e as páginas que mostram esses dados. */
window.addEventListener('theofides:conta',e=>{if(!e.detail.changed)return;paintTheme();document.documentElement.style.setProperty('--read-scale',String(Math.min(1.4,Math.max(.85,Number(readStore('theofides.readScale',1))||1))));profileBadge();if(['','#hoje','#salvos'].includes(location.hash))render()});
let googleResult='';
if(/[?&](code|error)=/.test(location.search))googleResult=await finishGoogle();
startAccount();
/* Com a tela pronta, busca em segundo plano as imagens das próximas páginas. */
const warm=()=>{for(const src of [sacred[mysteries[new Date().getDay()]+'-1']?.small,sacred['novena-sao-jose']?.small,'./art/verso-prodigo.webp',dayArt(new Date())])if(src)new Image().src=src;import('./daily.js').then(d=>d.saintImage(d.getDaySummary(new Date()).saint)).then(i=>{if(i){const p=new Image();p.src=i.src}}).catch(()=>{})};
if(!navigator.connection?.saveData)setTimeout(()=>(window.requestIdleCallback||setTimeout)(warm),2500);
render().finally(()=>window.theofidesSplash?.ready());

import {startOffline,bindInstallPanel} from './install.js';
import {icon,esc,readStore,writeStore,savedItems,toggleSaved,isSaved,stopSpeech,toast} from './shared.js';
const main=document.querySelector('#main');
const nav=[['hoje','sun','Hoje'],['explorar','compass','Explorar'],['salvos','bookmark','Salvos']];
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
const homeQuick=['biblia','tercos','oracoes','novenas','santos','salmos'];
const collections=[
 ['tercos/hoje','rosary','TERÇO GUIADO','Mistérios do dia','Rezar o terço','rosary'],
 ['biblia/JHN/1/1','bible','BÍBLIA NARRADA','Evangelho de João','Ouvir e acompanhar','headphones'],
 ['novenas/aparecida','lilies','NOVENA','Nossa Senhora Aparecida','Começar a novena','candle']
];
const extra=[
 ['Pai-Nosso','#oracoes/pai-nosso','Oração'],['Ave-Maria','#oracoes/ave-maria','Oração'],['Terço da Misericórdia','#tercos/misericordia','Terço'],
 ['Novena a São José','#novenas/sao-jose','Novena'],['Novena ao Espírito Santo','#novenas/espirito-santo','Novena'],['Novena de Santa Teresinha','#novenas/santa-teresinha','Novena'],
 ['Exame de consciência','#formacao/exame','Formação'],['Liturgia das Horas','#formacao/horas','Formação'],['Guia da Missa','#formacao/missa','Formação'],['Catecismo da Igreja Católica','#formacao/catecismo','Formação'],
 ['Salmo 23 · O bom pastor','#salmos/23','Salmos'],['Evangelho de João','#biblia/JHN/1/1','Bíblia'],['Novena a Nossa Senhora Aparecida','#novenas/aparecida','Novena']
];
const name=()=>{const n=readStore('theofides.name','');return typeof n==='string'?n:''};
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const group=key=>entries.find(x=>x[0]===key);
const navel=(base,mobile=false)=>nav.map(([url,glyph,label])=>`<a href="#${url}" ${url===base?'aria-current="page"':''}>${icon(glyph,mobile?21:17)}<span>${label}</span></a>`).join('');
const titles={hoje:'Hoje',explorar:'Explorar',salvos:'Salvos',ajustes:'Preferências',sobre:'Sobre e fontes',...Object.fromEntries(entries.map(x=>[x[0],x[2]]))};
const todayFormat=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'});
const searchDialog=document.querySelector('#search-dialog'),query=document.querySelector('#search-input');
let pageTicket=0,searchList=entries.map(e=>[e[2],'#'+e[0],e[4]+' · '+e[3]]).concat(extra),searchLoaded=false,viewDate='',lastFocus='';
function sectionHeading(title,href='',label=''){return `<div class="section-heading"><h2>${title}</h2>${href?`<a class="text-link" href="${href}">${label}${icon('chevron',15)}</a>`:''}</div>`}
function tile(item,quick=false){const [url,glyph,title,desc,,tone]=item;return `<a class="${quick?'quick-card':'library-card'}" href="#${url}"><span class="tile-icon tone-${tone}">${icon(glyph,quick?26:24)}</span><span><strong>${title}</strong>${quick?'':`<small>${desc}</small>`}</span>${quick?'':icon('chevron',16)}</a>`}
function botanical(){let leaves='';for(let i=0;i<7;i++){let x=i*10,y=-i*9;leaves+=`<path d="M${x} ${y}q-13 -3 -16 -20 15 5 16 20m3 -3q15 3 22 -10-15 -2-22 10"/>`}return `<svg class="botanical" aria-hidden="true" viewBox="0 0 115 110"><g transform="translate(21 95)" stroke="currentColor" stroke-width="1" fill="none"><path d="M-12 13Q20 -12 72 -68"/>${leaves}</g></svg>`}
function dailyVerse(today,summary){
 if(summary?.verse&&summary?.verseRef){return {line:summary.verse,ref:summary.verseRef,link:'#liturgia/'+dateKey(today)}}
 const options=[
 ['A minha alma tem sede de Deus, do Deus vivo.','Sl 42,3','#salmos/42'],['Bem-aventurados os que promovem a paz.','Mt 5,9','#biblia/MAT/5/9'],['Alegrai-vos sempre no Senhor.','Fl 4,4','#biblia/PHP/4/4'],['Permanecei no meu amor.','Jo 15,9','#biblia/JHN/15/9'],['O Senhor é meu pastor.','Sl 23,1','#salmos/23'],['Em tudo dai graças.','1Ts 5,18','#biblia/1TH/5/18'],['Vinde a mim, todos vós que estais cansados.','Mt 11,28','#biblia/MAT/11/28']
 ];const [line,ref,link]=options[today.getDay()];return {line,ref,link}
}
function renderHome(container,summary={}){
 const now=new Date(),date=dateKey(now),v=dailyVerse(now,summary),greeting=name().trim();viewDate=date;
 const savedId='meditacao-'+date;
 container.innerHTML=`<div class="home-intro"><div><div class="eyebrow date-line"><i></i>${todayFormat.format(now)}</div><h1>Paz e bem${greeting?', '+esc(greeting):''}.</h1></div><a class="calendar-link" href="#liturgia/${date}">${icon('calendar',17)} Calendário</a></div>
 <div class="lead-grid"><article class="hero-card"><div class="hero-copy"><div class="eyebrow hero-kicker"><span class="mini-line"></span>Na capela de hoje</div><h2>Liturgia diária</h2><p>${esc(summary.celebration||'Leituras, salmo e Evangelho da Missa de hoje.')}</p><a class="hero-btn" href="#liturgia">${icon('book',18)} Acompanhar liturgia</a></div></article>
 <article class="verse-card"><div class="verse-top"><div class="eyebrow">${icon('sparkle',15)} Versículo do dia</div><button id="save-verse" class="verse-save ${isSaved(savedId)?'marked':''}" title="Salvar versículo" aria-label="Salvar versículo" aria-pressed="${isSaved(savedId)}">${icon('bookmark',18)}</button></div><span class="quote-glyph" aria-hidden="true">“</span><blockquote>${esc(v.line)}</blockquote><a class="verse-ref" href="${v.link}"><i></i>${esc(v.ref)}</a>${botanical()}</article></div>
 <section class="home-section">${sectionHeading('Acesso rápido','#explorar','Ver biblioteca')}<div class="quick-grid">${homeQuick.map(k=>tile(group(k),true)).join('')}</div></section>
 <section class="home-section featured">${sectionHeading('Para sua oração')}<div class="feature-grid">${collections.map(([route,img,cat,heading,action,ico])=>`<a class="feature-card" href="#${route}"><div class="feature-image"><img loading="lazy" src="./art/${img}.webp" alt=""><span class="media-badge">${icon(ico,15)}</span></div><div class="feature-copy"><span class="eyebrow">${cat}</span><h3>${heading}</h3><span class="feature-action">${action} ${icon('chevron',14)}</span></div></a>`).join('')}</div></section>
 <section class="home-section listen">${sectionHeading('Escutar e contemplar')}<div class="library-grid">${['musicas','videos','lectio','formacao','caderno'].map(k=>tile(group(k))).join('')}</div></section>`;
 container.querySelector('#save-verse').onclick=e=>{const fresh=toggleSaved(savedId,v.ref+' · '+v.line,v.link);e.currentTarget.classList.toggle('marked',fresh);e.currentTarget.setAttribute('aria-pressed',String(fresh))};
}
function intro(kicker,title,desc=''){return `<header class="page-intro"><div class="eyebrow date-line"><i></i>${esc(kicker)}</div><h1>${esc(title)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</header>`}
function renderLibrary(root){
 root.innerHTML=intro('Biblioteca','Explorar','Escolha uma leitura, uma devoção ou um momento de escuta.')+`<div class="filter-row" aria-label="Filtrar biblioteca">${['Tudo','Palavra','Oração','Mídia','Formação','Pessoal'].map((c,i)=>`<button class="chip" data-filter="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</div><div class="library-grid" id="library-items"></div>`;
 const draw=filter=>{root.querySelector('#library-items').innerHTML=entries.filter(e=>filter==='Tudo'||e[4]===filter).map(e=>tile(e)).join('');root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter))};
 root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>draw(b.dataset.filter));draw('Tudo');
}
function renderSaved(root){
 root.innerHTML=intro('Seu espaço','Salvos','Reencontre os textos, as orações e as mídias que você guardou.')+`<div class="saved-list"></div><a class="journal-link" href="#caderno">${icon('journal',23)}<span><strong>Diário espiritual</strong><small>Suas intenções e reflexões</small></span>${icon('chevron',17)}</a>`;
 const list=root.querySelector('.saved-list');
 function draw(){const a=savedItems();list.innerHTML=a.length?a.map((v,i)=>`<div class="saved-row"><a href="${esc(/^#[\w/-]+$/.test(v.href)?v.href:'#explorar')}">${icon('bookmark',18)}<span>${esc(v.title)}</span></a><button type="button" data-remove="${i}" class="icon-button" aria-label="Remover ${esc(v.title)} dos salvos">${icon('trash',16)}</button></div>`).join(''):`<div class="empty panel"><span class="tile-icon tone-gold">${icon('bookmark',26)}</span><h2>Seus favoritos ficam aqui</h2><p>Toque no marcador de uma leitura ou oração para guardá-la.</p><a class="btn btn-primary" href="#explorar">Explorar a biblioteca</a></div>`;list.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{let v=a[Number(b.dataset.remove)];toggleSaved(v.id,v.title,v.href);draw()})}draw();
}
function renderJournal(root){
 const key='theofides.journal',draftKey='theofides.journalDraft';
 root.innerHTML=intro('Seu espaço','Diário espiritual','Um lugar para suas intenções, agradecimentos e reflexões.')+`<form class="panel stack journal-form"><label class="label">Tipo de anotação<select class="field" name="kind"><option>Intenção</option><option>Agradecimento</option><option>Reflexão</option></select></label><label class="label">Sua anotação<textarea class="field" rows="5" maxlength="5000" required name="body" placeholder="O que você traz para a oração de hoje?"></textarea></label><div class="row"><button class="btn btn-primary">Guardar anotação</button><small class="muted">Guardada neste navegador.</small></div></form><section class="stack notes"></section>`;
 const f=root.querySelector('form'),notes=root.querySelector('.notes'),draft=readStore(draftKey,{});if(draft&&typeof draft==='object'){f.body.value=draft.body||'';f.kind.value=draft.kind||'Intenção'}f.oninput=()=>writeStore(draftKey,{body:f.body.value,kind:f.kind.value});
 function draw(){const a=readStore(key,[]);notes.innerHTML=a.length?'<h2>Minhas anotações</h2>'+a.map(n=>`<article class="panel note"><div class="row"><strong>${esc(n.kind)}</strong><small>${new Date(n.id).toLocaleDateString('pt-BR')}</small></div><p>${esc(n.body)}</p><button class="text-link" data-delete="${n.id}">Excluir</button></article>`).join(''):'';notes.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(b.dataset.confirm!=='1'){b.dataset.confirm='1';b.textContent='Confirmar exclusão';return}writeStore(key,readStore(key,[]).filter(n=>n.id!==Number(b.dataset.delete)));draw()})}
 f.onsubmit=e=>{e.preventDefault();if(!f.body.value.trim()){f.body.focus();return}if(writeStore(key,[{id:Date.now(),kind:f.kind.value,body:f.body.value.trim()},...readStore(key,[])])){f.reset();writeStore(draftKey,{});toast('Anotação guardada.');draw()}};draw();
}
function renderSettings(root){
 root.innerHTML=intro('Seu espaço','Preferências')+`<form class="panel stack settings-form"><label class="label">Como quer ser chamado?<input name="nickname" class="field" value="${esc(name())}" maxlength="32" autocomplete="given-name"></label><label class="label">Velocidade da narração<select class="field" name="rate">${[.75,.85,1,1.15,1.25,1.5].map(n=>`<option value="${n}">${String(n).replace('.',',')}×</option>`).join('')}</select></label><div><button class="btn btn-primary">Salvar preferências</button></div></form><article class="panel stack offline-panel"><h2>Instalar e usar offline</h2><p><strong>iPhone</strong> · Abra a capela no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Ative Abrir como App da Web, se aparecer, e toque em Adicionar.</p><p><strong>Android</strong> · No Chrome, abra o menu ⋮, escolha a opção de instalar ou adicionar à tela inicial e confirme.</p><div><button class="btn btn-primary" id="install-native" type="button" hidden>Instalar Theofides</button></div><h3>Biblioteca neste aparelho</h3><p>Depois de instalar, abra pelo ícone com internet e aguarde a confirmação abaixo. A Bíblia completa, os salmos, os terços, as novenas, o calendário de 2026 e 2027 e as mídias originais ficam disponíveis offline.</p><strong id="offline-status" role="status" aria-live="polite">Verificando disponibilidade…</strong><div><button id="prepare-offline" class="btn" type="button" hidden>Tentar download novamente</button></div><p class="muted">A voz da Bíblia depende do idioma instalado no aparelho. Vídeos do YouTube, páginas externas e consultas de liturgia fora desses dois anos exigem conexão.</p><a class="text-link" href="#abertura">Ver tela de abertura</a></article>`;
 const f=root.querySelector('form'),rate=readStore('theofides.voiceRate',1);if(![...f.rate.options].some(o=>Number(o.value)===Number(rate)))f.rate.add(new Option(String(rate)+'×',rate));f.rate.value=rate;f.onsubmit=e=>{e.preventDefault();writeStore('theofides.name',f.nickname.value.trim());writeStore('theofides.voiceRate',Number(f.rate.value));profileBadge();toast('Preferências salvas.')};bindInstallPanel(root);
}
const sources=[
 ['Bíblia Portuguesa Mundial','Texto bíblico em domínio público e edição com deuterocanônicos.','https://ebible.org/find/details.php?id=porbrbsl'],
 ['Canção Nova','Liturgia diária e santo do dia, no Brasil.','https://liturgia.cancaonova.com/'],
 ['Vatican News','Calendário dos santos e notícias da Igreja.','https://www.vaticannews.va/pt/santo-do-dia.html'],
 ['Santa Sé','Documentos da Igreja, Catecismo e Rosário.','https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html']
];
function renderAbout(root){
 root.innerHTML=intro('Theofides','Sobre e fontes','A Theofides é uma capela digital independente, em português do Brasil.')+`<div class="about-grid"><article class="panel stack"><h2>Fontes de leitura</h2>${sources.map(([t,d,u])=>`<a class="source-item" href="${u}" target="_blank" rel="noopener noreferrer"><strong>${t} ${icon('external',14)}</strong><span>${d}</span></a>`).join('')}</article><article class="panel stack"><h2>Sobre o conteúdo</h2><p>As referências da Missa seguem o calendário brasileiro indicado na seção de liturgia. Para a proclamação na celebração, consulte o Lecionário aprovado. O leitor bíblico traz uma tradução independente, identificada nos créditos.</p><p>As novenas autorais, as meditações e os instrumentais criados para a capela são identificados em suas páginas. A Bíblia é narrada pela voz em português disponível no aparelho.</p><h3>Seu espaço pessoal</h3><p>Favoritos, anotações e progresso ficam no navegador em que você usa a capela. Limpar os dados do navegador remove esses registros.</p></article></div>`;
}
function profileBadge(){document.querySelector('#profile').textContent=(name().trim()[0]||'✦').toLocaleUpperCase('pt-BR')}
async function render(){
 const id=++pageTicket,raw=location.hash.replace(/^#\/?/,'')||'hoje';if(raw==='main'){history.replaceState(null,'','#hoje');return render()}
 const [base,...parts]=raw.split('/'),slug=parts.join('/'),parent=base==='hoje'?'hoje':['salvos','caderno','ajustes'].includes(base)?'salvos':'explorar';
 stopSpeech();document.querySelectorAll('audio,video').forEach(e=>e.pause());document.querySelector('.nav-main').innerHTML=navel(parent);document.querySelector('#mobile-nav').innerHTML=navel(parent,true);profileBadge();document.title=(titles[base]||'Página')+' · Theofides';
 const host=document.createElement('div');host.className=base==='hoje'?'home-page':'inside-page';main.replaceChildren(host);window.scrollTo(0,0);
 if(base!=='hoje'&&base!=='abertura'){const crumbs=document.createElement('div');crumbs.className='crumbs';crumbs.innerHTML=`<a href="#hoje">Hoje</a> ${icon('chevron',12)} ${base==='explorar'?'':`<a href="#${parent}">${parent==='salvos'?'Meu espaço':'Explorar'}</a> ${icon('chevron',12)}`}<span>${esc(titles[base]||'Página')}</span>`;main.insertBefore(crumbs,host)}
 try{
 if(base==='hoje'||base==='abertura'){renderHome(host);const d=await import('./daily.js');if(id===pageTicket)renderHome(host,d.getDaySummary(new Date()));return}
 if(base==='explorar')return renderLibrary(host);if(base==='salvos')return renderSaved(host);if(base==='caderno')return renderJournal(host);if(base==='ajustes')return renderSettings(host);if(base==='sobre')return renderAbout(host);
 if(['liturgia','santos'].includes(base))return await (await import('./daily.js')).renderDaily(host,{saint:base==='santos'});
 if(['biblia','salmos'].includes(base))return await (await import('./bible.js')).renderBible(host,{psalm:base==='salmos'});
 if(['tercos','oracoes','novenas','lectio'].includes(base))return await (await import('./prayer.js')).renderPrayer(host,base,slug);
 if(['musicas','videos'].includes(base))return await (await import('./media.js')).renderMedia(host,base,slug);
 if(base==='formacao')return await (await import('./formation.js')).renderFormation(host,slug);
 host.innerHTML=intro('Navegação','Página não encontrada')+'<a class="btn" href="#explorar">Abrir biblioteca</a>'
 }catch(err){console.error(err);if(id===pageTicket&&base!=='hoje')host.innerHTML='<div class="panel stack"><h2>Esta página não carregou</h2><p>Confira sua conexão e tente novamente.</p><button class="btn" id="reload-view">Tentar novamente</button></div>';host.querySelector('#reload-view')?.addEventListener('click',render)}
}
function renderSearch(){
 const q=norm(query.value.trim());let matches=searchList.filter(x=>!q||norm(x[0]+' '+x[2]).includes(q));let unique=new Set();matches=matches.filter(x=>!unique.has(x[1])&&unique.add(x[1])).slice(0,q?25:7);
 const wrap=document.querySelector('#search-results');wrap.innerHTML=`<div class="search-caption">${q?'Resultados':'Na biblioteca'}</div>`+(matches.length?matches.map(([title,href,category])=>`<a class="search-match" href="${esc(href)}"><span><strong>${esc(title)}</strong><small>${esc(category)}</small></span>${icon('chevron',16)}</a>`).join(''):`<p class="muted">Nenhum item encontrado. Para localizar palavras nos versículos, use a busca da <a href="#biblia">Bíblia narrada</a>.</p>`);
 wrap.querySelectorAll('a').forEach(a=>a.onclick=()=>searchDialog.close());
}
async function openSearch(){lastFocus=document.activeElement?.id;query.value='';renderSearch();searchDialog.showModal();query.focus();if(!searchLoaded){searchLoaded=true;const modules=await Promise.allSettled([import('./media.js'),import('./prayer.js'),import('./daily.js')]);for(const m of modules){if(m.status!=='fulfilled')continue;for(const item of m.value.mediaSearch||m.value.prayerSearch||m.value.saintsIndex?.()||[]){if(item.title&&item.href)searchList.push([item.title,item.href,item.category||(m.value.saintsIndex?'Santos do dia':'Biblioteca')])}}renderSearch()}}
document.querySelector('#search-open').innerHTML=icon('search',21);document.querySelector('#search-close').innerHTML=icon('close');document.querySelector('#search-glyph').innerHTML=icon('search');document.querySelector('#search-open').onclick=openSearch;document.querySelector('#search-close').onclick=()=>searchDialog.close();searchDialog.addEventListener('click',e=>{if(e.target===searchDialog){const r=searchDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)searchDialog.close()}});searchDialog.addEventListener('close',()=>document.getElementById(lastFocus)?.focus());query.oninput=renderSearch;
document.querySelector('#profile').onclick=()=>location.hash='ajustes';document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus()};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!searchDialog.open)openSearch()}});
window.addEventListener('hashchange',render);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&['','#hoje'].includes(location.hash)&&viewDate!==dateKey())render()});
const launch=document.querySelector('#launch-screen');
let exitTimer;
function syncLaunch(){
 clearTimeout(exitTimer);
 const preview=location.hash==='#abertura';
 const enter=document.querySelector('#enter-chapel');
 enter.hidden=!preview;launch.setAttribute('aria-hidden',String(!preview));
 if(preview){launch.hidden=false;launch.classList.remove('depart');document.title='Tela de abertura · Theofides';enter.focus({preventScroll:true});return}
 if(!launch.hidden){launch.classList.add('depart');exitTimer=setTimeout(()=>{launch.hidden=true;launch.classList.remove('depart')},250)}
}
window.addEventListener('hashchange',syncLaunch);
startOffline();
render().finally(()=>{
 if(location.hash==='#abertura')syncLaunch();
 else if(!launch.hidden){exitTimer=setTimeout(syncLaunch,Math.max(0,950-performance.now()))}
});

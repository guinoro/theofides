import {speak, stopSpeech, toggleSaved, isSaved, icon, esc, readStore, writeStore, toast, haptic} from './shared.js';
import {colors, readMarks, updateMarks, markId, tidy, quote, reference, passageHref} from './marks.js';

const dataUrl = new URL('./data/bible.json', import.meta.url);
const sourceUrl = 'https://ebible.org/find/details.php?id=porbrbsl';
const storagePrefix = 'theofides.reader.';
const abbreviations = 'Gn Ex Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Esd Ne Tb Jt Est 1Mc 2Mc Jó Sl Pr Ecl Ct Sb Eclo Is Jr Lm Br Ez Dn Os Jl Am Ab Jn Mq Na Hab Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Cor 2Cor Gl Ef Fl Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pd 2Pd 1Jo 2Jo 3Jo Jd Ap'.split(' ');
const alternatives = {ECLESIASTICO: 'SIR', SIRACIDA: 'SIR', DAN: 'DAG', ESTER: 'ESG', ESTH: 'ESG', TOBIT: 'TOB', OBA: 'OBA', OBADIAS: 'OBA', Fp: 'PHP', Atos: 'ACT', 'Cantico dos Canticos': 'SNG', 'Primeira Carta aos Corintios': '1CO'};
let dataset;
let currentMount = 0;

function loadBible() {
  if (!dataset) {
    dataset = fetch(dataUrl).then(response => {
      if (!response.ok) throw new Error('Texto indisponível');
      return response.json();
    }).catch(error => {
      dataset = undefined;
      throw error;
    });
  }
  return dataset;
}

function readValue(key, defaultValue) {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + key)) ?? defaultValue;
  } catch {
    return defaultValue;
  }
}

function setValue(key, value) {
  try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)); } catch {}
}

function fold(text) {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function findBook(books, query) {
  if (!query) return undefined;
  if (/^\d+$/.test(query)) return books[Number(query) - 1];
  const exactName = books.find(book => book.name.toLowerCase() === query.toLowerCase());
  if (exactName) return exactName;
  const alias = fold(query).replace(/[.\s-]/g, '');
  // Jo designa João nas referências brasileiras. Jó é identificado pelo nome acentuado acima.
  if (alias === 'jo') return books.find(book => book.id === 'JHN');
  const byCode = books.find(book => fold(book.id) === alias);
  if (byCode) return byCode;
  const byAbbrev = books.find((book, position) => fold(abbreviations[position]) === alias || fold(book.name).replace(/\s/g, '') === alias);
  if (byAbbrev) return byAbbrev;
  const other = Object.entries(alternatives).find(([name]) => fold(name).replace(/\s/g, '') === alias);
  return other ? books.find(book => book.id === other[1]) : undefined;
}

export async function getPassage(bookCode, chapterNumber, startVerse, endVerse) {
  const books = await loadBible();
  const book = findBook(books, String(bookCode));
  const lines = book?.chapters[Number(chapterNumber) - 1];
  if (!lines) return '';
  const first = startVerse == null ? 1 : Number.parseInt(startVerse, 10);
  const last = endVerse == null ? (startVerse == null ? Infinity : first) : Number.parseInt(endVerse, 10);
  return lines.filter(([label]) => {
    const [start, end = start] = label.split('-').map(Number);
    return start <= last && end >= first;
  }).map(([number, text]) => `${number} ${text}`).join('\n');
}

function numberIndex(verses, number) {
  if (!number) return 0;
  const found = verses.findIndex(([label]) => {
    if (String(number) === label) return true;
    const [first, last] = label.split('-').map(Number);
    return Number(number) >= first && Number(number) <= (last || first);
  });
  return Math.max(0, found);
}

function limitChapter(value, book) {
  return Math.min(book.chapters.length, Math.max(1, Math.trunc(Number(value) || 1)));
}

function addStyles() {
  if (document.getElementById('bible-reader-style')) return;
  const style = document.createElement('style');
  style.id = 'bible-reader-style';
  style.textContent = `
  .bf{display:grid;gap:1.3rem;max-width:1050px;margin-inline:auto;width:100%;min-width:0}
  .bf button,.bf input,.bf select{font:inherit}
  .bf-head h1{font-family:Georgia,serif;font-weight:500;line-height:1.15;letter-spacing:-.045em;font-size:clamp(2.25rem,5vw,3.5rem);margin:.2rem 0 .45rem}
  .bf-head p,.bf-tools p,.bf-credits p{margin:.35rem 0;line-height:1.55}
  .bf .panel{padding:clamp(1rem,3.5vw,2rem);min-width:0}
  .bf .row,.bf-tools,.bf-controls,.bf-nav,.bf-choices{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem}
  .bf-tools{align-items:flex-end;gap:1rem}
  .bf-tools label,.bf-search label{display:grid;gap:.35rem;font-size:.9rem;font-weight:650}
  .bf-tools select,.bf-search input,.bf-size select{border:1px solid #aaa6;border-radius:.55rem;color:inherit;background:var(--card,#fff);padding:.65rem .8rem;min-height:44px}
  .bf-tools select{width:100%}
  .bf-book{flex:2 1 200px}.bf-chapter{flex:1 1 110px}
  .bf-search{margin-top:1rem}.bf summary{cursor:pointer;min-height:32px;padding:.25rem 0;font-weight:650}
  .bf-search form{display:flex;align-items:end;gap:.5rem;margin:.6rem 0}
  .bf-search label{flex:1;min-width:0}.bf-search input{width:100%;box-sizing:border-box}
  .bf-results{display:grid;gap:.25rem;margin:.6rem 0;max-height:22rem;overflow:auto}
  .bf-results button{border:0;border-radius:.45rem;padding:.6rem .8rem;background:transparent;color:inherit;text-align:start;cursor:pointer;display:grid;gap:.25rem}
  .bf-results button:hover,.bf-results button:focus-visible{background:color-mix(in srgb,currentColor 7%,transparent)}
  .bf-results span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.93rem}
  .bf-reader{position:relative;scroll-margin-top:5rem}.bf-title{margin:0;font:500 clamp(1.8rem,4vw,2.6rem)/1.18 Georgia,serif;letter-spacing:-.035em}
  .bf-reader-top{display:flex;justify-content:space-between;align-items:center;gap:.7rem;flex-wrap:wrap}
  .bf-size{display:flex;gap:.4rem;align-items:center;font-size:.85rem}.bf-size select{padding:.25rem .4rem;min-height:36px}
  .bf-speaking .bf-playbar{position:sticky;top:var(--bf-sticky,0);z-index:3}.bf-playbar{padding:.55rem .3rem .25rem;background:var(--card,#fff);border-block:1px solid #aaa4;margin:.9rem 0}.bf-controls{margin:0}.bf .btn[hidden]{display:none}.bf-rate{margin-inline-start:auto}.bf-rate select{background:transparent;color:inherit;border:1px solid #aaa7;border-radius:.4rem;padding:.4rem;min-height:37px}.bf-status{font-size:.9rem;min-height:1.4rem;margin:.4rem 0}
  .bf-verses{max-width:47rem;margin:1rem auto;font:400 var(--bf-type,1.2rem)/1.75 Georgia,'Times New Roman',serif}
  .bf-verse{padding:.33em .5em;border-radius:.35rem;margin:.15em 0;scroll-margin-block:35vh 35vh}
  .bf-verse[aria-current=true]{background:rgba(150,113,56,.13);box-shadow:inset 2px 0 #a3814c}
  .bf-n{font:650 .72em/1 sans-serif;color:inherit;opacity:.75;vertical-align:super;border:0;background:none;cursor:pointer;padding:.15em .45em .15em .05em;min-width:1.55em;text-align:start}
  .bf-nav{justify-content:space-between;border-top:1px solid #aaa5;padding-top:1rem}.bf-nav button:disabled{opacity:.45;cursor:default}
  .bf .btn{min-height:40px;display:inline-flex;gap:.4rem;align-items:center;justify-content:center}
  .bf-credits{font-size:.91rem}.bf-credits a{text-decoration:underline;color:inherit}.bf-choices{margin-top:.75rem}
  .bf-pill{padding:.45rem .75rem;line-height:1.4;min-height:36px;background:transparent;border:1px solid #aaa6;border-radius:2rem;cursor:pointer;color:inherit}
  @media(max-width:460px){.bf-tools{gap:.6rem}.bf-book{flex:1.7 1 0}.bf-chapter{flex:1 1 0}.bf-size span{display:none}.bf .panel{padding:1rem}.bf-search form{flex-wrap:wrap}.bf-search label{flex:1 1 180px}}
  `;
  document.head.appendChild(style);
}

function button(label, id, primary=false) {
  return `<button type="button" class="btn${primary ? ' btn-primary' : ''}" data-bf="${id}">${label}</button>`;
}

export async function renderBible(root, {psalm=false}={}) {
  const mount = ++currentMount;
  addStyles();
  const wrapper = document.createElement('section');
  wrapper.className = 'bf';
  root.replaceChildren(wrapper);
  const active = () => mount === currentMount && root.contains(wrapper);
  wrapper.innerHTML = `<header class="bf-head"><h1>${psalm ? 'Salmos' : 'Bíblia narrada'}</h1><p class="muted">${psalm ? 'Os 150 salmos para ler, escutar e rezar.' : 'Toque em um versículo para destacar, anotar ou compartilhar.'}</p></header><div class="panel" role="status">Carregando o texto bíblico…</div>`;
  let books;
  try {
    books = await loadBible();
  } catch {
    if (!active()) return;
    wrapper.lastElementChild.innerHTML = `O texto bíblico ainda não está disponível neste aparelho. ${button('Tentar novamente','retry')}`;
    wrapper.querySelector('button').onclick = () => renderBible(root, {psalm});
    return;
  }
  if (!active()) return;
  const key = psalm ? 'psalm' : 'bible';
  const resume = readValue(key, {});
  let path;
  try { path = decodeURIComponent(location.hash.slice(1)).split('/'); } catch { path = []; }
  const selected = psalm ? books.find(b => b.id === 'PSA') : findBook(books, path[1] || resume.id) || findBook(books,'JHN');
  let book = selected;
  const routedChapter = path[psalm ? 1 : 2];
  let chapter = limitChapter(routedChapter || (path[1] ? 1 : resume.chapter) || (psalm ? 23 : 1), book);
  const routedVerse = path[psalm ? 2 : 3];
  let verse = numberIndex(book.chapters[chapter - 1], routedVerse || (!path[1] && resume.verse));
  let speaking = false;
  let speechSession = 0;
  let message = '';
  let picked = [];
  let sheet = null;
  let size = readValue('text-size','normal');
  if (!['normal','grande','maior'].includes(size)) size = 'normal';
  const $ = sel => wrapper.querySelector(sel);
  const view = id => $(`[data-bf="${id}"]`);
  const verses = () => book.chapters[chapter - 1];
  const title = () => psalm ? `Salmo ${chapter}` : `${book.name} ${chapter}`;
  const href = (v) => psalm ? `#salmos/${chapter}${v ? '/'+v : ''}` : `#biblia/${book.id}/${chapter}${v ? '/'+v : ''}`;
  const favoriteId = () => `biblia-${book.id}-${chapter}`;
  const record = () => setValue(key, {id:book.id, chapter, verse:verses()[verse][0]});
  function stop() {
    speechSession++;
    speaking = false;
    stopSpeech();
  }
  function saveLocation() {
    record();
    try { history.replaceState(history.state, '', href(verses()[verse][0])); } catch {}
  }
  function controls() {
    const playing = view('listen');
    playing.innerHTML = `${icon(speaking ? 'pause' : 'play',16)} ${speaking ? 'Pausar' : 'Ouvir' + (verse > 0 ? ' daqui' : (psalm ? ' salmo' : ' capítulo'))}`;
    playing.setAttribute('aria-pressed', String(speaking));
    wrapper.classList.toggle('bf-speaking', speaking);
    wrapper.style.setProperty('--bf-sticky', (document.querySelector('.masthead')?.offsetHeight || 0) + 'px');
    view('stop').hidden = !speaking && !message.startsWith('Pausado');
    const saved = isSaved(favoriteId());
    view('save').innerHTML = `${icon('bookmark',16)} ${saved ? 'Salvo' : 'Salvar'}`;
    view('save').setAttribute('aria-pressed', String(saved));
    view('status').textContent = message || `Versículo ${verses()[verse][0]} de ${verses().at(-1)[0]} · Voz do dispositivo`;
    $('.bf-verse[aria-current=true]')?.removeAttribute('aria-current');
    const paragraph = $(`[data-vrow="${verse}"]`);
    if (speaking || verse > 0) paragraph?.setAttribute('aria-current','true');
  }
  function readVerse(token) {
    if (!active() || token !== speechSession || !speaking) return;
    controls();
    record();
    const row = $(`[data-vrow="${verse}"]`);
    if (row && verse > 0) {
      const r = row.getBoundingClientRect();
      if (r.top < 20 || r.bottom > innerHeight-25) row.scrollIntoView({block:'center',behavior:'instant'});
    }
    const text = [verse === 0 ? book.captions?.[chapter] : '', verses()[verse][1]].filter(Boolean).join(' ');
    speak(text,() => {
      if (!active() || token !== speechSession) return;
      if (verse + 1 < verses().length) {
        verse++;
        readVerse(token);
      } else {
        speaking = false;
        verse = 0;
        message = 'Leitura concluída.';
        saveLocation();
        controls();
      }
    },() => {
      if (token !== speechSession || !active()) return;
      speaking = false;
      message = 'A voz não pôde iniciar. Verifique a voz em português nas configurações do aparelho e tente novamente.';
      controls();
    });
  }
  function listen() {
    if (speaking) {
      stop();
      message = `Pausado no versículo ${verses()[verse][0]}. Toque para continuar.`;
      saveLocation();
      controls();
      return;
    }
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      message = 'Este navegador não oferece narração. Abra no Safari, Chrome ou Edge com uma voz em português instalada.';
      controls();
      return;
    }
    message = '';
    speaking = true;
    readVerse(++speechSession);
  }
  function selectVerse(index) {
    const keepReading = speaking;
    stop();
    verse = Math.min(verses().length - 1, Math.max(0, index));
    message = '';
    saveLocation();
    controls();
    if (keepReading) listen();
  }
  /* ----- marcar versículos ----- */
  const label = i => verses()[i][0];
  const pickedVerses = () => picked.map(i => ({id:markId(book.id, chapter, label(i)), text:tidy(verses()[i][1]), bookName:book.name}));
  const pickedRef = () => reference(book.id, book.name, chapter, picked.map(label));
  const pickedText = () => pickedVerses().map(v => v.text).join(' ');
  function paintMarks() {
    const all = readMarks();
    wrapper.querySelectorAll('.bf-verse').forEach(row => {
      const i = Number(row.dataset.vrow), mark = all[markId(book.id, chapter, label(i))], on = picked.includes(i);
      if (mark?.c) row.dataset.mark = mark.c; else delete row.dataset.mark;
      row.classList.toggle('noted', Boolean(mark?.n));
      row.classList.toggle('picked', on);
      row.querySelector('.bf-n').setAttribute('aria-pressed', String(on));
    });
  }
  function closeSheet() {
    picked = [];
    window.removeEventListener('hashchange', closeSheet);
    document.removeEventListener('keydown', sheetKeys);
    sheet?.remove();
    sheet = null;
    wrapper.classList.remove('bf-marking');
    if (active()) paintMarks();
  }
  function sheetKeys(e) { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) closeSheet(); }
  function openNote() {
    const targets = pickedVerses(), first = targets[0];
    const dialog = document.createElement('dialog');
    dialog.className = 'mk-note';
    dialog.setAttribute('aria-labelledby', 'mk-note-title');
    dialog.innerHTML = `<form method="dialog"><h2 id="mk-note-title">${esc(pickedRef())}</h2><label class="label">Sua nota<textarea class="field" rows="5" maxlength="2000" placeholder="O que este versículo diz a você hoje?">${esc(readMarks()[first.id]?.n || '')}</textarea></label><div class="row"><button class="btn btn-primary" value="save">Guardar nota</button><button class="btn" value="cancel">Cancelar</button></div></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close', () => {
      const text = dialog.querySelector('textarea').value.trim();
      const save = dialog.returnValue === 'save';
      dialog.remove();
      if (!save || !updateMarks([first], {n:text})) return;
      toast(text ? 'Nota guardada em Salvos.' : 'Nota removida.');
      if (active()) { paintMarks(); paintSheet(); }
    });
    dialog.showModal();
  }
  function paintSheet() {
    if (!sheet) return;
    const all = readMarks(), marks = pickedVerses().map(v => all[v.id]);
    sheet.querySelector('h2').textContent = pickedRef();
    sheet.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(marks.every(m => m?.c === b.dataset.color))));
    sheet.querySelector('[data-mk=note]').textContent = marks[0]?.n ? 'Ver nota' : 'Anotar';
  }
  function openSheet() {
    sheet = document.createElement('section');
    sheet.className = 'mk-sheet';
    sheet.setAttribute('aria-label', 'Versículo selecionado');
    sheet.innerHTML = `<div class="mk-head"><h2 role="status"></h2><button type="button" class="icon-button" data-mk="close" aria-label="Fechar">${icon('close',20)}</button></div>
    <div class="mk-colors" role="group" aria-label="Cor do destaque">${colors.map(([id,name]) => `<button type="button" data-color="${id}">${name}</button>`).join('')}</div>
    <button type="button" class="btn btn-primary" data-mk="image">${icon('image',19)} Criar imagem</button>
    <div class="mk-more"><button type="button" class="btn" data-mk="copy">Copiar</button><button type="button" class="btn" data-mk="note">Anotar</button><button type="button" class="btn" data-mk="listen">Ouvir</button></div>`;
    sheet.onclick = async e => {
      const b = e.target.closest('button');
      if (!b || !picked.length) return;
      if (b.dataset.color) {
        const remove = b.getAttribute('aria-pressed') === 'true';
        if (updateMarks(pickedVerses(), {c:remove ? '' : b.dataset.color})) { haptic(); paintMarks(); paintSheet(); }
      }
      const action = b.dataset.mk;
      if (action === 'close') closeSheet();
      if (action === 'note') openNote();
      if (action === 'listen') { const from = picked[0]; closeSheet(); stop(); selectVerse(from); listen(); }
      if (action === 'copy') {
        const link = location.origin + location.pathname + passageHref(book.id, chapter, label(picked[0]));
        try { await navigator.clipboard.writeText(`${quote(pickedText())} (${pickedRef()})\n${link}`); toast('Versículo copiado.'); }
        catch { toast('Não foi possível copiar neste navegador.'); }
      }
      if (action === 'image') {
        const passage = {text:pickedText(), ref:pickedRef()};
        try { (await import('./share-image.js')).openShareImage(passage); }
        catch { toast('O criador de imagens não abriu. Confira sua conexão.'); }
      }
    };
    document.body.append(sheet);
    window.addEventListener('hashchange', closeSheet);
    document.addEventListener('keydown', sheetKeys);
    wrapper.classList.add('bf-marking');
  }
  /* Tocar escolhe o versículo; tocar no vizinho estende o trecho. */
  function pick(index) {
    const first = picked[0], last = picked.at(-1);
    if (picked.length === 1 && index === first) return closeSheet();
    if (index === first) picked = picked.slice(1);
    else if (picked.includes(index)) picked = picked.filter(i => i < index);
    else if (picked.length && (index === first - 1 || index === last + 1)) picked = [...picked, index].sort((a,b) => a-b);
    else picked = [index];
    haptic();
    if (!sheet) openSheet();
    paintMarks();
    paintSheet();
    const r = $(`[data-vrow="${index}"]`).getBoundingClientRect(), limit = sheet.getBoundingClientRect().top - 12;
    if (innerWidth <= 680 && r.bottom > limit) window.scrollBy({top:Math.min(r.bottom - limit, r.top - 80), behavior:'smooth'});
  }
  function openChapter(nextBook, nextChapter, verseLabel, scroll) {
    if (sheet) closeSheet();
    stop();
    book = nextBook;
    chapter = limitChapter(nextChapter, book);
    verse = numberIndex(verses(), verseLabel);
    message = '';
    saveLocation();
    renderReader();
    if (scroll) {
      const target = verseLabel ? $(`[data-vrow="${verse}"]`) : $('.bf-reader');
      target?.scrollIntoView({block:verseLabel ? 'center':'start'});
    }
  }
  function adjacent(offset) {
    const nextNumber = chapter + offset;
    if (nextNumber > 0 && nextNumber <= book.chapters.length) return [book,nextNumber];
    const nextBook = books[books.indexOf(book) + offset];
    return nextBook && !psalm ? [nextBook, offset === 1 ? 1 : nextBook.chapters.length] : null;
  }

  wrapper.lastElementChild.remove();
  wrapper.insertAdjacentHTML('beforeend', `<section class="panel"><div class="bf-tools">
    ${psalm ? '' : `<label class="bf-book">Livro<select data-bf="book"><optgroup label="Antigo Testamento">${books.slice(0,46).map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</optgroup><optgroup label="Novo Testamento">${books.slice(46).map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</optgroup></select></label>`}
    <label class="bf-chapter">${psalm ? 'Escolher salmo':'Capítulo'}<select data-bf="chapter"></select></label></div>
    ${psalm ? '<div class="bf-choices" aria-label="Salmos por intenção"><button class="bf-pill" data-ps="23">Confiança · Sl 23</button><button class="bf-pill" data-ps="51">Perdão · Sl 51</button><button class="bf-pill" data-ps="91">Proteção · Sl 91</button><button class="bf-pill" data-ps="100">Gratidão · Sl 100</button></div>' : ''}
    <details class="bf-search"><summary>Buscar uma passagem</summary><form><label>Palavra ou referência<input data-bf="query" type="search" maxlength="120" placeholder="${psalm ? 'Ex.: pastor ou Sl 23,1' : 'Ex.: misericórdia ou Jo 3,16'}" required></label><button class="btn" type="submit">Buscar</button></form><small class="muted" data-bf="hits" role="status"></small><div class="bf-results"></div></details></section>
    <article class="panel bf-reader"></article>
    <details class="panel bf-credits"><summary>Sobre esta edição</summary><p>Texto da Bíblia Portuguesa Mundial (BPM), em domínio público, selecionado segundo o cânon católico de 73 livros. Ester e Daniel incluem as partes gregas. Os salmos seguem a numeração hebraica, que pode diferir da usada na Missa.</p><p>O eBible identifica esta tradução brasileira como um texto em revisão. Para as leituras da celebração, consulte o lecionário aprovado. A narração usa a síntese de voz disponível no seu aparelho.</p><p><a href="${sourceUrl}" rel="noopener" target="_blank">Consultar a edição original no eBible</a></p></details>`);
  function renderReader() {
    if (!psalm) view('book').value = book.id;
    view('chapter').innerHTML = book.chapters.map((_,i) => `<option value="${i+1}">${psalm ? 'Salmo ' : ''}${i+1}</option>`).join('');
    view('chapter').value = chapter;
    const reader = $('.bf-reader');
    reader.innerHTML = `<div class="bf-reader-top"><h2 class="bf-title">${esc(title())}</h2>
    <label class="bf-size"><span>Texto</span><select aria-label="Tamanho do texto" data-bf="size"><option value="normal">Normal</option><option value="grande">Grande</option><option value="maior">Maior</option></select></label></div>
    <div class="bf-playbar"><div class="bf-controls">${button('Ouvir','listen',true)}${button('Parar','stop')}${button('Salvar','save')}<label class="bf-rate"><select aria-label="Velocidade da narração" data-bf="rate">${[0.75,1,1.25,1.5].map(speed => `<option value="${speed}">${String(speed).replace('.',',')}×</option>`).join('')}</select></label></div><p role="status" data-bf="status" class="bf-status muted"></p></div>
    ${book.intro && chapter === 1 ? `<details class="bf-credits"><summary>Prólogo do livro</summary><p>${esc(book.intro)}</p></details>` : ''}
    <div class="bf-verses" aria-label="Texto bíblico">${book.captions?.[chapter] ? `<p><em>${esc(book.captions[chapter])}</em></p>` : ''}${verses().map(([label,text],i) => `<p class="bf-verse" data-vrow="${i}"><button type="button" class="bf-n" data-verse="${i}" aria-pressed="false" aria-label="Marcar versículo ${esc(label)}">${esc(label)}</button>${esc(tidy(text))}</p>`).join('')}</div>
    <div class="bf-nav">${button(psalm ? 'Salmo anterior':'Capítulo anterior','prev')}${button(psalm ? 'Próximo salmo':'Próximo capítulo','next')}</div>`;
    view('size').value = size;
    const applySize = () => {
      size = view('size').value;
      wrapper.style.setProperty('--bf-type',{normal:'1.2rem', grande:'1.43rem', maior:'1.68rem'}[size]);
      setValue('text-size',size);
    };
    applySize();
    view('size').onchange = applySize;
    view('listen').onclick = listen;
    view('stop').onclick = () => {
      stop();
      verse = 0;
      message = 'Narração encerrada.';
      saveLocation();
      controls();
      $('.bf-reader').scrollIntoView({block:'start'});
    };
    const rate = view('rate');
    const savedRate = Number(readStore('theofides.voiceRate',1)) || 1;
    if (![...rate.options].some(option => Number(option.value) === savedRate)) {
      rate.add(new Option(String(savedRate).replace('.',',')+'×', String(savedRate)));
    }
    rate.value = String(savedRate);
    rate.onchange = () => {
      writeStore('theofides.voiceRate', Number(rate.value));
      if (speaking) { stop(); listen(); }
    };
    view('save').onclick = () => { toggleSaved(favoriteId(),title(),href()); controls(); };
    for (const [id,delta] of [['prev',-1],['next',1]]) {
      const next = adjacent(delta);
      view(id).disabled = !next;
      if (next) view(id).onclick = () => openChapter(...next,undefined,true);
    }
    $('.bf-verses').onclick = e => {
      const row = e.target.closest('[data-vrow]');
      if (row && !String(getSelection())) pick(Number(row.dataset.vrow));
    };
    controls();
    paintMarks();
  }
  view('chapter').onchange = e => openChapter(book, e.target.value);
  if (!psalm) view('book').onchange = e => openChapter(findBook(books, e.target.value),1);
  $('.bf-choices')?.addEventListener('click',e => {
    if (e.target.dataset.ps) openChapter(book, Number(e.target.dataset.ps),undefined,true);
  });
  function search() {
    const query = view('query').value.trim();
    const results = $('.bf-results');
    results.replaceChildren();
    if (!query) return;
    const options = psalm ? [book] : books;
    const reference = /^(.*?)\s*(\d{1,3})(?:\s*[:,.]\s*(\d{1,3}))?$/.exec(query);
    const referenceBook = reference && (psalm && !reference[1] ? book : findBook(books,reference[1].trim()));
    if (referenceBook && options.includes(referenceBook)) {
      const requestedChapter = Number(reference[2]);
      const vv = referenceBook.chapters[requestedChapter-1];
      if (!vv || (reference[3] && !vv.some(([label]) => label.split('-')[0] === reference[3] || (label.includes('-') && Number(reference[3])>=Number(label.split('-')[0]) && Number(reference[3])<=Number(label.split('-')[1]))))) {
        view('hits').textContent='Esta referência não aparece nesta edição.';
        return;
      }
      $('.bf-search').open = false;
      openChapter(referenceBook, requestedChapter, reference[3],true);
      return;
    }
    const needle = fold(query);
    if (needle.length < 2) {
      view('hits').textContent = 'Digite pelo menos duas letras.';
      return;
    }
    const hits=[];
    let total=0;
    for (const b of options) for (const [index,lines] of b.chapters.entries()) for (const [label,txt] of lines) {
      if (fold(txt).includes(needle)) {
        total++;
        if (hits.length < 50) hits.push([b,index+1,label,txt]);
      }
    }
    view('hits').textContent = total ? `${total} ${total === 1 ? 'versículo encontrado' : 'versículos encontrados'}.${total > hits.length ? ' Exibindo os primeiros 50. Refine a busca para ver outros.' : ''}` : 'Nenhum versículo encontrado.';
    results.innerHTML = hits.map(([b,c,v,t],i) => `<button type="button" data-hit="${i}"><strong>${esc(b.name)} ${c},${esc(v)}</strong><span>${esc(t)}</span></button>`).join('');
    results.onclick = e => {
      const el = e.target.closest('[data-hit]');
      if (!el) return;
      $('.bf-search').open = false;
      openChapter(...hits[Number(el.dataset.hit)].slice(0,3),true);
    };
  }
  $('.bf-search form').onsubmit = e => {e.preventDefault();search();};
  renderReader();
  record();
  if (routedVerse) requestAnimationFrame(() => { if (active()) $(`[data-vrow="${verse}"]`)?.scrollIntoView({block:'center'}); });
}

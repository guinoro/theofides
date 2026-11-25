import { toggleSaved, isSaved, stopSpeech, esc, icon } from './shared.js';

const music = [
  { id: 'primeira-luz', title: 'Primeira luz', source: 'Theofides', type: 'Instrumental', length: '0:58', file: 'primeira-luz.mp3', description: 'Piano e harpa anunciam o dia em uma peça breve para a oração da manhã.' },
  { id: 'silencio-da-capela', title: 'Silêncio da capela', source: 'Theofides', type: 'Instrumental', length: '1:14', file: 'silencio-da-capela.mp3', description: 'Um tema sereno de flauta sobre acordes de órgão, para um momento de recolhimento.' },
  { id: 'ao-cair-da-tarde', title: 'Ao cair da tarde', source: 'Theofides', type: 'Instrumental', length: '1:12', file: 'ao-cair-da-tarde.mp3', description: 'Viola, piano e flauta acompanham a prece de quem entrega o dia a Deus.' },
  { id: 'belissimo-esposo', title: 'Belíssimo Esposo', source: 'Comunidade Católica Shalom', type: 'Adoração', youtube: 'ycMiym91-Vg', description: 'Canto de contemplação do álbum Ressuscitou, de Cristiano Pinheiro e Fernando Martins.', official: 'https://comshalom.org/7-lindas-versoes-da-cancao-belissimo-esposo/' },
  { id: 'lindo-ceu', title: 'Lindo Céu', source: 'Adriana Arydes', type: 'Louvor', youtube: 'tveh2Z9akew', description: 'Clipe da cantora católica Adriana Arydes com Junho Chu e André Cavalcante.' }
];
const videos = [
  { id: 'oracao-da-manha', title: 'Oração da manhã', type: 'Meditação', source: 'Theofides', length: '0:56', file: 'oracao-da-manha.mp4', description: 'Uma breve oração para acompanhar em silêncio, com texto na tela e a trilha instrumental Primeira luz.' },
  { id: 'terco-de-aparecida', title: 'Terço de Aparecida', type: 'Terço', source: 'TV Aparecida', youtube: 'gwXlJfhDgIM', description: 'Reze os mistérios gloriosos com o padre Antonio Maria, na edição de 12 de julho de 2026.', official: 'https://a12.com/tv/programas/terco-de-aparecida/' },
  { id: 'lectio-divina', title: 'Os passos da Lectio Divina', type: 'Formação', source: 'Padre Paulo Ricardo', youtube: '874qyB5mXL4', description: 'Aula da série Ensinai-nos a orar sobre a leitura, a meditação, a oração e a contemplação.', official: 'https://padrepauloricardo.org/aulas/quais-sao-os-passos-da-lectio-divina' },
  { id: 'eucaristia', title: 'Eucaristia, alimento para chegar ao Céu', type: 'Pregação', source: 'Canção Nova', youtube: 'ZtZVlMxyiIM', description: 'Pregação do padre José Augusto sobre a Eucaristia, apresentada em 17 de setembro de 2018.' },
  { id: 'angelus', title: 'Angelus Domini', type: 'Angelus', source: 'Vatican News · Português', youtube: 't72Gnb5e_ls', description: 'Registro do Angelus de 11 de dezembro de 2016, com o papa Francisco.' }
];
const cssURL = new URL('./media/media.css', import.meta.url).href;
const base = new URL('./media/', import.meta.url).href;
const fileURL = name => base + name;
const watchURL = item => 'https://www.youtube.com/watch?v=' + item.youtube;

export const mediaSearch = [
  ...music.map(item => ({ title: item.title, href: '#musicas/' + item.id, category: 'Música' })),
  ...videos.map(item => ({ title: item.title, href: '#videos/' + item.id, category: 'Vídeo' }))
];

function cover(item, kind) {
  if (item.file) return '<img class="mf-cover" alt="" src="' + fileURL(item.id + '.jpg') + '">';
  return '<span class="mf-mark mf-' + kind + '" aria-hidden="true">' + icon(kind === 'musicas' ? 'music' : 'video', 26) + '</span>';
}
function selectionLinks(items, kind) {
  return items.map(item => '<a class="mf-item" href="#' + kind + '/' + item.id + '">' + cover(item, kind) +
    '<span class="mf-item-label"><span class="mf-item-title">' + esc(item.title) + '</span><span class="mf-meta">' + esc(item.source) + ' · ' + esc(item.type) + '</span></span>' +
    '<span class="mf-end">' + (item.length || 'YouTube') + '</span></a>').join('');
}
function localPlayback(item, isVideo) {
  if (isVideo) {
    return '<video class="mf-video" controls playsinline preload="metadata" poster="' + fileURL(item.id + '.jpg') + '" aria-label="' + esc(item.title) + '">' +
      '<source src="' + fileURL(item.file) + '" type="video/mp4"><track kind="captions" srclang="pt-BR" label="Português" src="' + fileURL('oracao-da-manha.vtt') + '"></video>' +
      '<details class="mf-transcript"><summary>Texto da oração</summary><p>Senhor Jesus, entrego esta manhã em tuas mãos. Dá-me um coração atento à tua Palavra e aos que caminham comigo. Que o meu trabalho de hoje seja um gesto de amor ao próximo. Fica comigo, Senhor. Amém.</p></details>';
  }
  return '<audio controls preload="metadata" aria-label="' + esc(item.title) + '" src="' + fileURL(item.file) + '"></audio>' +
    '<label class="mf-repeat"><input type="checkbox" data-loop> Repetir esta faixa</label>';
}
function youtubePlayback(item) {
  return '<div class="mf-embed"><button type="button" class="mf-embed-trigger" data-embed aria-label="Carregar ' + esc(item.title) + ' do YouTube"><span class="mf-play" aria-hidden="true">'+icon('play',22)+'</span><span>Reproduzir do YouTube</span></button></div>' +
    '<div class="row mf-actions"><a class="btn" href="' + watchURL(item) + '" target="_blank" rel="noopener noreferrer">Abrir no YouTube</a>' +
    (item.official ? '<a class="btn" href="' + item.official + '" target="_blank" rel="noopener noreferrer">Página oficial</a>' : '') + '</div><small class="muted">O vídeo precisa de internet. Se o canal limitar a reprodução aqui, use o botão para abrir no YouTube.</small>';
}
function saveLabel(key) {
  return isSaved(key) ? 'Remover dos favoritos' : 'Salvar nos favoritos';
}
export function renderMedia(root, section, slug = '') {
  if (!document.querySelector('link[data-mf-styles]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = cssURL;
    style.dataset.mfStyles = 'true';
    document.head.appendChild(style);
  }
  const isVideo = section === 'videos';
  const items = isVideo ? videos : music;
  const item = items.find(entry => entry.id === slug);
  const label = isVideo ? 'Vídeos' : 'Músicas';
  const originalTitle = isVideo ? 'Meditação em vídeo' : 'Instrumentais para rezar';
  const onlineTitle = isVideo ? 'De canais católicos' : 'Para cantar e rezar';
  const sectionIntro = isVideo ? 'Meditações, terços e formação para acompanhar no seu tempo.' : 'Escolha uma trilha para a sua oração.';
  if (!item) {
    root.innerHTML = '<div class="mf-wrap stack"><header><p class="eyebrow">Mediateca</p><h1 class="section-title">' + label + '</h1><p class="muted">' + sectionIntro + '</p></header>' +
      '<section class="panel mf-list"><h2>' + originalTitle + '</h2>' + selectionLinks(items.filter(entry => entry.file), section) + '</section>' +
      '<section class="panel mf-list"><h2>' + onlineTitle + '</h2>' + selectionLinks(items.filter(entry => entry.youtube), section) + '</section></div>';
    return;
  }
  const key = 'media:' + item.id;
  const next = items[(items.indexOf(item) + 1) % items.length];
  const localArt = item.file && !isVideo ? '<img class="mf-detail-art" src="' + fileURL(item.id + '.jpg') + '" alt="">' : '';
  root.innerHTML = '<div class="mf-wrap stack"><a class="mf-back" href="#' + section + '">' + label + '</a><article class="panel mf-detail"><div class="mf-heading">' + localArt + '<header><p class="eyebrow">' + esc(item.type) + '</p><h1 class="section-title">' + esc(item.title) + '</h1><p class="mf-credit">' + esc(item.source) + (item.length ? ' · ' + item.length : '') + '</p></header></div>' +
    '<p class="mf-desc">' + esc(item.description) + '</p>' + (item.file ? localPlayback(item, isVideo) : youtubePlayback(item)) +
    '<div class="row mf-actions"><button type="button" class="btn" data-save aria-pressed="' + isSaved(key) + '">' + saveLabel(key) + '</button>' +
    (item.file ? '<a class="btn" href="' + fileURL(item.file) + '" download="' + item.file + '">Baixar ' + (isVideo ? 'vídeo' : 'faixa') + '</a>' : '') +
    '</div></article><section class="panel mf-list"><h2>A seguir</h2>' + selectionLinks([next], section) + '</section></div>';
  const audio = root.querySelector('audio, video');
  if (audio) {
    audio.addEventListener('play', stopSpeech);
    root.querySelector('[data-loop]')?.addEventListener('change', event => { audio.loop = event.target.checked; });
  }
  const load = root.querySelector('[data-embed]');
  load?.addEventListener('click', () => {
    stopSpeech();
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + item.youtube + '?playsinline=1&autoplay=1&hl=pt-BR';
    frame.title = item.title + ' · ' + item.source;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    load.replaceWith(frame);
  });
  root.querySelector('[data-save]').addEventListener('click', event => {
    toggleSaved(key, item.title, '#' + section + '/' + item.id);
    event.currentTarget.textContent = saveLabel(key);
    event.currentTarget.setAttribute('aria-pressed', String(isSaved(key)));
  });
}

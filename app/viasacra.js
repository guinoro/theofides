/* Via-Sacra: abertura, 14 estações e encerramento, uma por tela.
   Pinturas: Giandomenico Tiepolo, Oratório do Crucifixo, igreja de San Polo, Veneza (1747-1749). */
import {icon, esc, readStore, writeStore, speak, stopSpeech, haptic, markPrayed, markDone, dayStamp} from './shared.js';
import {quote} from './marks.js';
import {sacred} from './art/sacred.js';

/* Páginas das fotos no Wikimedia Commons, para o crédito que a licença pede. */
const commons = 'https://commons.wikimedia.org/wiki/File:Chiesa_di_San_Polo_(Venice)_-_VIA_CRUCIS_';
const photos = ["I_-_Jesus_is_sentenced_to_death_by_Giandomenico_Tiepolo.jpg",
  "II_-_Jesus_carries_his_cross_by_Giandomenico_Tiepolo.jpg",
  "III_-_Jesus_falls_the_first_time_by_Giandomenico_Tiepolo.jpg",
  "IV_-_Jesus_meets_his_mother_by_Giandomenico_Tiepolo.jpg",
  "V_-_Simon_of_Cyrene_helps_Jesus_carry_the_cross_by_Giandomenico_Tiepolo.jpg",
  "VI_-_Veronica_wipes_the_face_of_Jesus_by_Giandomenico_Tiepolo.jpg",
  "VII_-_Jesus_falls_the_second_time_by_Giandomenico_Tiepolo.jpg",
  "VIII_-_Jesus_meets_the_women_of_Jerusalem_who_weep_by_Giandomenico_Tiepolo.jpg",
  "IX_-_Jesus_falls_the_third_time.jpg",
  "X_-_Jesus_is_stripped_of_his_garments.jpg",
  "XI_-_Jesus_is_nailed_to_the_cross.jpg",
  "XII_-_Jesus_dies_on_the_cross.jpg",
  "XIII_-_Jesus_down_from_the_cross_and_his_body_is_returned_to_his_mother.jpg",
  "XIV_-_Entombment_of_Christ_by_Giandomenico_Tiepolo.jpg"];
const photoLink = n => `<a href="${esc(commons + photos[n - 1])}" target="_blank" rel="noopener">Didier Descouens</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY-SA 4.0</a>`;
const store = 'theofides.viasacra';
const versicle = ['Nós vos adoramos, ó Cristo, e vos bendizemos.', 'Porque pela vossa santa cruz remistes o mundo.'];

/* [título, referência, link, texto bíblico, meditação, oração, foco da pintura] */
export const stations = [
  ['Jesus é condenado à morte', 'Marcos 15,15', 'MRK/15/15', 'Pilatos, querendo agradar a multidão, soltou-lhes Barrabás, e entregou Jesus, depois de açoitá-lo, para ser crucificado.',
    'Pilatos sabia que Jesus era inocente. Faltou coragem para contrariar a multidão. Quantas vezes eu também fiquei calado para não perder a aprovação de alguém?',
    'Senhor, dá-me coragem para defender quem é acusado injustamente.', '50% 100%'],
  ['Jesus toma a sua cruz', 'João 19,17', 'JHN/19/17', 'Ele saiu, carregando a sua cruz, para o lugar chamado “Lugar da Caveira”, que em hebraico é chamado “Gólgota”,',
    'Jesus não procurou a dor. Ele aceitou a cruz porque não quis desistir de nós. Pense no peso que você carrega hoje. Ele conhece esse peso por dentro.',
    'Senhor, caminha comigo no que não consigo carregar sozinho.', '60% 75%'],
  ['Jesus cai pela primeira vez', 'Isaías 53,4', 'ISA/53/4', 'Certamente ele tomou sobre si as nossas enfermidades e carregou os nossos sofrimentos; contudo, nós o consideramos atingido por praga, ferido por Deus e afligido.',
    'O corpo de Jesus chega ao limite. Deus se deixou ver no chão, cansado. Cair não afasta você dele. É ali que ele também está.',
    'Senhor, quando eu cair, lembra-me de que estás perto.', '55% 85%'],
  ['Jesus encontra sua mãe', 'Lucas 2,35', 'LUK/2/35', 'Sim, uma espada traspassará a tua própria alma, para que os pensamentos de muitos corações sejam revelados.”',
    'Maria não pode tirar a cruz do filho. Ela fica por perto, e isso já é muito. Há dores que ninguém resolve, mas que a presença de quem ama torna possíveis.',
    'Maria, ensina-me a ficar ao lado de quem sofre.', '50% 45%'],
  ['Simão de Cirene ajuda Jesus', 'Lucas 23,26', 'LUK/23/26', 'Quando o levavam, agarraram um certo Simão de Cirene, que vinha do campo, e colocaram a cruz sobre ele para carregá-la atrás de Jesus.',
    'Simão voltava do trabalho e foi obrigado a ajudar. O que parecia um azar virou o encontro da vida dele. Às vezes Deus chega no imprevisto que atrapalha o nosso dia.',
    'Senhor, abre meus olhos para quem precisa de ajuda no meu caminho.', '60% 60%'],
  ['Verônica enxuga o rosto de Jesus', 'Salmo 27,8', 'PSA/27/8', 'Quando disseste: “Busque a minha face”, meu coração te disse: “Buscarei a tua face, SENHOR.”',
    'A tradição guardou o gesto de uma mulher que saiu da multidão com um pano na mão. Ela não mudou a sentença. Fez o bem que estava ao seu alcance.',
    'Senhor, que eu reconheça o teu rosto em quem está ferido.', '25% 45%'],
  ['Jesus cai pela segunda vez', 'Isaías 53,5', 'ISA/53/5', 'Mas ele foi traspassado por nossas transgressões. Ele foi esmagado por nossas iniquidades. O castigo que nos trouxe a paz estava sobre ele; e pelas suas feridas fomos curados.',
    'Cair de novo dói mais do que a primeira vez, porque traz a vergonha junto. Se você repete o mesmo erro, não se esconda de Deus. Levante-se com ele.',
    'Senhor, livra-me do desânimo quando eu voltar a cair.', '75% 85%'],
  ['Jesus fala às mulheres de Jerusalém', 'Lucas 23,28', 'LUK/23/28', 'Mas Jesus, voltando-se para elas, disse: “Filhas de Jerusalém, não chorem por mim, mas chorem por vocês mesmas e por seus filhos.',
    'Mesmo ferido, Jesus se preocupa com as mães e com os filhos delas. Ele não quer só a nossa emoção. Quer que o nosso coração mude.',
    'Senhor, transforma a minha compaixão em atitude.', '35% 45%'],
  ['Jesus cai pela terceira vez', 'Mateus 11,28', 'MAT/11/28', '“Venham a mim, todos vocês que estão cansados e sobrecarregados, e eu lhes darei descanso.',
    'Jesus está quase no fim do caminho e cai outra vez. Quem disse “venham a mim” conhece o cansaço extremo. Você pode chegar até ele do jeito que está, sem forças.',
    'Senhor, sê o meu descanso quando eu não aguentar mais.', '50% 75%'],
  ['Jesus é despojado de suas vestes', 'Salmo 22,18', 'PSA/22/18', 'Eles dividem as minhas vestes entre si. Eles lançam sortes sobre a minha roupa.',
    'Tiram de Jesus tudo o que ele tinha, até a roupa. Tiram também a privacidade e o respeito. Ele se une a todas as pessoas que já foram humilhadas.',
    'Senhor, faz-me respeitar o corpo e a dignidade de cada pessoa.', '55% 40%'],
  ['Jesus é pregado na cruz', 'Lucas 23,34', 'LUK/23/34', 'Jesus disse: “Pai, perdoa-lhes, pois eles não sabem o que estão fazendo.” Dividindo as suas vestes entre si, lançaram sortes.',
    'No pior momento, Jesus reza por quem o fere. O perdão dele chega antes do nosso pedido. Perdoar pode levar tempo. Comece pedindo a graça de querer.',
    'Senhor, ajuda-me a entregar a ti a mágoa que ainda guardo.', '55% 90%'],
  ['Jesus morre na cruz', 'Lucas 23,46', 'LUK/23/46', 'Jesus, clamando em alta voz, disse: “Pai, nas tuas mãos entrego o meu espírito!” Tendo dito isso, ele expirou.',
    'Fique em silêncio por um instante. Ele deu a vida por você.',
    'Pai, em tuas mãos entrego a minha vida.', '50% 30%'],
  ['Jesus é descido da cruz', 'João 19,38', 'JHN/19/38', 'Depois destas coisas, José de Arimateia, que era discípulo de Jesus, mas em segredo por medo dos judeus, pediu a Pilatos que pudesse levar o corpo de Jesus. Pilatos lhe deu permissão. Ele veio, pois, e levou o seu corpo.',
    'José de Arimateia seguia Jesus às escondidas. Quando quase todos foram embora, ele apareceu. Nunca é tarde para assumir a própria fé.',
    'Senhor, tira de mim o medo de dizer que sou teu.', '55% 75%'],
  ['Jesus é colocado no túmulo', 'Mateus 27,60', 'MAT/27/60', 'e o colocou em seu próprio túmulo novo, que ele havia escavado na rocha. Então, rolou uma grande pedra para a porta do túmulo e foi embora.',
    'A pedra fecha o túmulo e tudo parece terminado. Os discípulos ainda não sabem o que vem depois. Se hoje a sua vida está nesse silêncio, espere. Deus trabalha também no escuro.',
    'Senhor, sustenta a minha esperança enquanto espero.', '50% 70%']
];
const opening = {title:'Antes de começar', body:'A Via-Sacra acompanha Jesus da condenação até o túmulo, em 14 paradas. Vá no seu ritmo. Se der, reze um Pai-Nosso em cada estação.', prayer:'Em nome do Pai e do Filho e do Espírito Santo. Senhor Jesus, quero percorrer contigo este caminho. Abre meu coração para o teu amor. Amém.'};
const closing = {title:'A cruz não é o fim', ref:'Lucas 24,6', href:'LUK/24/6', text:'Ele não está aqui, mas ressuscitou. Lembrem-se do que ele lhes disse quando ainda estava na Galileia,', body:'O caminho termina na manhã da ressurreição. Leve para o seu dia a estação que mais falou com você.', prayer:'Senhor Jesus, obrigado por não desistires de mim. Ensina-me a viver como quem foi salvo. Amém.'};
const last = stations.length + 1;

export function renderViaSacra(root) {
  const saved = readStore(store, {});
  let pos = saved && saved.day === dayStamp() && saved.pos > 0 && saved.pos < last ? Math.trunc(saved.pos) : 0;
  let speaking = false;
  root.innerHTML = '<section class="vs" aria-label="Via-Sacra"></section>';
  const box = root.firstElementChild;
  const verseLink = href => { const [b, c, v] = href.split('/'); return b === 'PSA' ? `#salmos/${c}/${v}` : `#biblia/${b}/${c}/${v}`; };
  function draw(focus) {
    stopSpeech();
    speaking = false;
    const n = pos >= 1 && pos < last ? pos : 0, s = n ? stations[n - 1] : null, page = pos === 0 ? opening : closing;
    const src = n ? `./art/via/${String(n).padStart(2, '0')}.webp` : pos === 0 ? './art/via/02.webp' : sacred['gloriosos-1']?.src || './art/via/14.webp';
    const title = s ? s[0] : page.title, scripture = s ? [s[1], s[2], s[3]] : page.text ? [page.ref, page.href, page.text] : null;
    const body = s ? s[4] : page.body, prayer = s ? s[5] : page.prayer;
    box.innerHTML = `<div class="vs-art" style="--focus:${s ? s[6] : pos === 0 ? '60% 75%' : '50% 30%'}"><img src="${esc(src)}" alt="${n ? esc(title) + ', de Giandomenico Tiepolo' : ''}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='./art/via/14.webp'">
    <div class="vs-bar" role="progressbar" aria-label="Estações" aria-valuemin="0" aria-valuemax="14" aria-valuenow="${Math.min(pos, 14)}">${stations.map((_, i) => `<i class="${i < pos ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="vs-text"><p class="vs-count">${n ? `${n}ª estação de 14` : pos === 0 ? 'Via-Sacra' : 'Encerramento'}</p><h1 tabindex="-1">${esc(title)}</h1>
    ${n ? `<p class="vs-versicle">${esc(versicle[0])}<br><strong>${esc(versicle[1])}</strong></p>` : ''}
    ${scripture ? `<blockquote>${esc(quote(scripture[2]))}<a href="${verseLink(scripture[1])}">${esc(scripture[0])}</a></blockquote>` : ''}
    <p class="vs-body">${esc(body)}</p><p class="vs-prayer">${esc(prayer)}</p>
    ${pos === 0 ? '<p class="review-note">Meditações da Theofides, aguardando revisão de um padre ou catequista.</p>' : ''}
    ${n ? `<p class="vs-credit">Pintura de Giandomenico Tiepolo, igreja de San Polo, Veneza. Foto reduzida: ${photoLink(n)}.</p>` : ''}</div>
    <div class="vs-actions">${pos ? `<button type="button" class="vs-round" data-vs="prev" aria-label="Voltar">${icon('left', 20)}</button>` : ''}<button type="button" class="vs-round" data-vs="listen" aria-label="Ouvir" aria-pressed="false">${icon('play', 19)}</button>${pos === last ? '<a class="vs-next" href="#hoje">Concluir</a>' : `<button type="button" class="vs-next" data-vs="next">${pos === 0 ? 'Começar' : n === 14 ? 'Encerrar' : 'Próxima estação'}</button>`}</div>`;
    if (focus) { window.scrollTo({top:0, behavior:'instant'}); box.querySelector('h1').focus({preventScroll:true}); }
    if (n && n < 14) new Image().src = `./art/via/${String(n + 1).padStart(2, '0')}.webp`;
    const listen = box.querySelector('[data-vs=listen]');
    const off = () => { speaking = false; if (listen.isConnected) { listen.innerHTML = icon('play', 19); listen.setAttribute('aria-pressed', 'false'); listen.setAttribute('aria-label', 'Ouvir'); } };
    listen.onclick = () => {
      if (speaking) { stopSpeech(); off(); return; }
      speaking = true;
      listen.innerHTML = icon('pause', 19);
      listen.setAttribute('aria-pressed', 'true');
      listen.setAttribute('aria-label', 'Parar');
      speak([n ? `${n}ª estação. ${title}.` : title + '.', n ? versicle.join(' ') : '', scripture ? scripture[2] : '', body, prayer].filter(Boolean).join(' '), off, off);
    };
  }
  function move(step) {
    const next = Math.min(last, Math.max(0, pos + step));
    if (next === pos) return;
    pos = next;
    writeStore(store, {day:dayStamp(), pos});
    haptic(pos === last ? [20, 60, 20] : 10);
    if (pos === last) { markPrayed(); markDone('via-sacra'); }
    draw(true);
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-vs]');
    if (b?.dataset.vs === 'next') move(1);
    if (b?.dataset.vs === 'prev') move(-1);
  });
  const keys = e => {
    if (!box.isConnected) { document.removeEventListener('keydown', keys); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  };
  document.addEventListener('keydown', keys);
  draw(false);
}

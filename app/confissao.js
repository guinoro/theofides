/* Volta à confissão: cinco passos para quem está longe do sacramento.
   O que a pessoa marca ou escreve é íntimo: fica fora da cópia de dados (a chave não começa com "theofides.") e some em 30 dias. */
import {icon, esc, toast, haptic, stopSpeech} from './shared.js';
import {quote} from './marks.js';

const store = 'privado-theofides.confissao';
const lifetime = 30 * 864e5;
const catechism = 'https://www.vatican.va/archive/cathechism_po/index_new/p2s2cap1_1420-1532_po.html';

function readNotes() {
  try {
    const n = JSON.parse(localStorage.getItem(store));
    if (n && Date.now() - n.when < lifetime) return {marks:Array.isArray(n.marks) ? n.marks : [], text:typeof n.text === 'string' ? n.text : ''};
    localStorage.removeItem(store);
  } catch {}
  return {marks:[], text:''};
}
function writeNotes(n) {
  try {
    if (n.marks.length || n.text.trim()) localStorage.setItem(store, JSON.stringify({...n, when:Date.now()}));
    else localStorage.removeItem(store);
  } catch { toast('Este navegador não conseguiu guardar as anotações.'); }
}
export function clearConfession() { try { localStorage.removeItem(store); } catch {} }
readNotes(); /* apaga o que venceu */

export const exam = [
  ['Com Deus', [
    ['d1', 'Deixei Deus de lado e vivi como se ele não existisse.'],
    ['d2', 'Faltei à Missa de domingo por escolha minha.'],
    ['d3', 'Usei o nome de Deus com raiva ou desrespeito.'],
    ['d4', 'Coloquei minha confiança em superstições.'],
    ['d5', 'Deixei de agradecer e só procurei Deus na necessidade.']]],
  ['Com as pessoas', [
    ['p1', 'Magoei alguém com palavras, gritos ou desprezo.'],
    ['p2', 'Usei de violência ou desejei o mal.'],
    ['p3', 'Menti, enganei ou espalhei algo que prejudicou alguém.'],
    ['p4', 'Fui infiel a quem confiava em mim.'],
    ['p5', 'Peguei o que não era meu ou fui injusto com dinheiro e trabalho.'],
    ['p6', 'Guardei ódio e me recusei a perdoar.'],
    ['p7', 'Vi alguém precisar de ajuda e não fiz nada.']]],
  ['Comigo', [
    ['c1', 'Descuidei da minha saúde com excessos.'],
    ['c2', 'Usei meu corpo ou o de outra pessoa sem amor e respeito.'],
    ['c3', 'Deixei a inveja ou o orgulho guiar minhas escolhas.'],
    ['c4', 'Fugi de responsabilidades que eram minhas.']]]
];
const allMarks = new Map(exam.flatMap(g => g[1]));

export const steps = [
  {title:'Você pode voltar', next:'Quero me preparar'},
  {title:'Olhar a vida com verdade', next:'Continuar'},
  {title:'Como começar a conversa', next:'O que acontece lá'},
  {title:'Na hora da confissão', next:'E depois?'},
  {title:'Recomeçar', next:''}
];
export const doubts = [
  ['E se eu esquecer algum pecado?', 'Diga o que lembrar, com sinceridade. Se esqueceu sem querer, ele também está perdoado. Se era algo grave e você lembrar depois, conte na próxima confissão.'],
  ['O padre pode contar para alguém?', 'Não, em nenhuma situação. O sigilo da confissão é absoluto.'],
  ['E se eu tiver vergonha?', 'É normal. Você pode dizer isso ao padre: “Estou com vergonha.” Em muitas igrejas também dá para se confessar sem ficar frente a frente.'],
  ['Minha situação é complicada. Posso ir?', 'Pode. Uma nova união ou outra situação difícil precisa de conversa com calma. Vá assim mesmo e conte ao padre. Ele ajuda você a ver o próximo passo.'],
  ['Onde eu me confesso?', 'Ligue ou mande mensagem para uma paróquia perto de você e pergunte os horários. Você também pode pedir ao padre para marcar uma hora.']
];
const contrition = 'Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois tão bom e amável. Prometo, com a vossa graça, esforçar-me para ser bom. Meu Jesus, misericórdia.';

export function renderConfession(root) {
  let step = 0;
  root.innerHTML = '<section class="cf"></section>';
  const box = root.firstElementChild;
  const privacy = `<p class="cf-privacy">O que você marcar ou escrever fica só neste aparelho, fora da cópia de dados, e some em 30 dias. <button type="button" data-cf="clear">Apagar tudo</button></p>`;
  const passage = (text, ref, href) => `<blockquote>${esc(quote(text))}<a href="${href}">${esc(ref)}</a></blockquote>`;
  const bodies = [
    () => `<img class="cf-art" src="./art/verso-prodigo.jpg" alt="O retorno do filho pródigo, de Rembrandt"><h1 tabindex="-1">${steps[0].title}</h1>
      ${passage('Mas, estando ele ainda longe, seu pai o viu e, movido de compaixão, correu, lançou-se ao seu pescoço e o beijou.', 'Lucas 15,20', '#biblia/LUK/15/20')}
      <p>Não importa se faz um ano ou trinta. Na confissão, Deus perdoa e a Igreja recebe você de volta. O padre não está ali para dar bronca: ele acolhe em nome de Cristo.</p>
      <p>São cinco passos curtos. Você pode parar e continuar depois.</p><p class="review-note">Textos da Theofides, aguardando revisão de um padre ou catequista.</p>`,
    () => { const n = readNotes(); return `<h1 tabindex="-1">${steps[1].title}</h1><p>Peça ajuda ao Espírito Santo e leia devagar. Marque só o que fizer sentido para você. Não precisa procurar culpa onde não há.</p>
      ${exam.map(([title, items]) => `<fieldset class="cf-group"><legend>${title}</legend>${items.map(([id, text]) => `<label><input type="checkbox" value="${id}" ${n.marks.includes(id) ? 'checked' : ''}><span>${esc(text)}</span></label>`).join('')}</fieldset>`).join('')}
      <label class="label">Algo mais que você queira lembrar<textarea class="field" rows="4" maxlength="3000" autocomplete="off">${esc(n.text)}</textarea></label>
      <p class="cf-note">O que fizeram contra você não é pecado seu. Se quiser, conte ao padre para receber apoio.</p>${privacy}`; },
    () => `<h1 tabindex="-1">${steps[2].title}</h1><p>Não precisa decorar fórmula. Diga a verdade, e o padre guia o resto:</p>
      <p class="cf-say">“Padre, faz muitos anos que não me confesso. O senhor me ajuda?”</p>
      <h2>Dúvidas comuns</h2><div class="cf-doubts">${doubts.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`,
    () => { const n = readNotes(), list = n.marks.map(id => allMarks.get(id)).filter(Boolean); return `<h1 tabindex="-1">${steps[3].title}</h1>
      <ol class="cf-order"><li><strong>Sinal da cruz.</strong> O padre acolhe você.</li><li><strong>Você conta seus pecados.</strong> Comece dizendo há quanto tempo não se confessa. Os graves devem ser ditos com clareza, sem detalhes desnecessários.</li><li><strong>O padre aconselha</strong> e dá uma penitência, que costuma ser uma oração ou um gesto.</li><li><strong>Você reza o ato de contrição.</strong> Pode ler daqui.</li><li><strong>O padre dá a absolvição.</strong> Você responde “Amém”.</li></ol>
      <section class="cf-prayer"><h2>Ato de contrição</h2><p>${esc(contrition)}</p></section>
      ${list.length || n.text.trim() ? `<details class="cf-list"><summary>Minhas anotações</summary>${list.length ? `<ul>${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${n.text.trim() ? `<p>${esc(n.text)}</p>` : ''}</details>${privacy}` : ''}`; },
    () => `<h1 tabindex="-1">${steps[4].title}</h1>
      ${passage('Cria em mim um coração puro, ó Deus. Renova dentro de mim um espírito reto.', 'Salmo 51,10', '#salmos/51/10')}
      <p>Faça a penitência que o padre pediu assim que puder. Se você prejudicou alguém, veja como reparar.</p><p>Volte à Missa no próximo domingo. Se cair de novo, volte à confissão também. É para isso que ela existe.</p>
      <p>A Igreja pede que cada fiel confesse seus pecados graves ao menos uma vez por ano. Muita gente se confessa com mais frequência, porque faz bem.</p>
      <button type="button" class="btn cf-done" data-cf="done">${icon('check', 18)} Já me confessei: apagar anotações</button>
      <p class="cf-privacy"><a href="${catechism}" target="_blank" rel="noopener">Ler no Catecismo, números 1422 a 1498</a></p>`
  ];
  function draw(focus) {
    stopSpeech();
    box.innerHTML = `<div class="cf-bar" role="progressbar" aria-label="Passos" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${step + 1}"><span>Passo ${step + 1} de ${steps.length}</span><div>${steps.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div></div><div class="cf-body">${bodies[step]()}</div>
    <div class="cf-actions">${step ? '<button type="button" class="btn" data-cf="prev">Voltar</button>' : ''}${step < steps.length - 1 ? `<button type="button" class="btn btn-primary" data-cf="next">${steps[step].next}</button>` : '<a class="btn btn-primary" href="#hoje">Concluir</a>'}</div>`;
    if (focus) { window.scrollTo({top:0, behavior:'instant'}); box.querySelector('h1').focus({preventScroll:true}); }
  }
  const collect = () => writeNotes({marks:[...box.querySelectorAll('.cf-group input:checked')].map(i => i.value), text:box.querySelector('textarea').value});
  box.addEventListener('input', () => { if (step === 1) collect(); });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-cf]');
    if (!b) return;
    const act = b.dataset.cf;
    if (act === 'next' || act === 'prev') { step += act === 'next' ? 1 : -1; haptic(); draw(true); }
    if (act === 'clear') { clearConfession(); draw(false); toast('Anotações apagadas.'); }
    if (act === 'done') { clearConfession(); haptic([20, 60, 20]); b.disabled = true; toast('Anotações apagadas. Que bom ter você de volta.'); }
  });
  draw(false);
}

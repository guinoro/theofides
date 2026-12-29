/* Cria a imagem de um versículo (Stories 1080×1920 ou quadrada 1080×1080) e abre o menu de compartilhar do aparelho.
   Tudo é desenhado aqui mesmo, sem servidor, e funciona offline. */
import {icon, esc, readStore, writeStore, haptic} from './shared.js';
import {quote} from './marks.js';

const site = 'theofides.vercel.app';
const maxLength = 560;
const backgrounds = {
  prodigo:{name:'O retorno do filho pródigo, de Rembrandt', src:'./art/verso-prodigo.jpg', story:[.29,.36,1.22,.4,.23], square:[.29,.36,1.05,.36,.27]},
  deserto:{name:'Cristo no deserto, de Ivan Kramskoi', src:'./art/verso-deserto.jpg', story:[.54,.22,1,.5,.22], square:[.54,.22,1.02,.56,.24]},
  papel:{name:'Pergaminho', paper:'#faf7ef', ink:'#1e3529', accent:'#87672b', line:'#c9a55c'},
  noite:{name:'Noite', paper:'#14281f', ink:'#fff6e0', accent:'#e6c887', line:'#6b6540'}
};
const sizes = {story:[1080,1920], square:[1080,1080]};
const images = new Map();
function loadImage(src) {
  if (!images.has(src)) images.set(src, new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { images.delete(src); reject(new Error('Imagem indisponível')); };
    img.src = src;
  }));
  return images.get(src);
}
const serif = (px, italic) => `${italic ? 'italic ' : ''}400 ${px}px Bask, Georgia, serif`;
const sans = (px, weight=600) => `${weight} ${px}px DM, system-ui, sans-serif`;

function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
/* Maior corpo de letra que cabe na área. */
function fit(ctx, text, width, height, max, min) {
  for (let px = max; ; px -= 2) {
    ctx.font = serif(px, true);
    const lines = wrap(ctx, text, width), step = Math.round(px * 1.36);
    if (lines.length * step <= height || px <= min) return {px, lines, step};
  }
}
/* Leva o ponto de interesse da pintura (sx, sy) até a posição (tx, ty) da imagem, sem deixar bordas vazias. */
function drawCover(ctx, img, w, h, [sx, sy, zoom, tx, ty]) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.min(0, Math.max(w - dw, w * tx - dw * sx)), Math.min(0, Math.max(h - dh, h * ty - dh * sy)), dw, dh);
}

export async function drawVerse(canvas, {text, ref, background='prodigo', format='story'}) {
  const [w, h] = sizes[format], bg = backgrounds[background], story = format === 'story';
  const [art, mark] = await Promise.all([
    bg.src ? loadImage(bg.src) : null, bg.src ? null : loadImage('./icons/mark.svg'),
    document.fonts.load(serif(60, true)), document.fonts.load(serif(60)), document.fonts.load(sans(34))
  ]);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  const phrase = quote(text);
  /* Nos Stories, o Instagram cobre a base da tela: a assinatura fica acima dessa faixa. */
  const pad = 96, base = h - (story ? 250 : 92);
  if (art) {
    drawCover(ctx, art, w, h, bg[format]);
    const box = fit(ctx, phrase, w - pad * 2, h * (story ? .36 : .42), story ? 76 : 58, 34);
    const top = base - 116 - box.lines.length * box.step;
    const veil = ctx.createLinearGradient(0, 0, 0, h);
    const from = Math.max(0, top / h - .17), solid = Math.max(from + .05, top / h + .03);
    veil.addColorStop(from, 'rgba(11,20,15,0)');
    veil.addColorStop(solid, 'rgba(11,20,15,.78)');
    veil.addColorStop(1, 'rgba(11,20,15,.96)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff6e0';
    ctx.textAlign = 'left';
    ctx.font = serif(box.px, true);
    box.lines.forEach((line, i) => ctx.fillText(line, pad, top + box.px + i * box.step));
    ctx.font = sans(38);
    ctx.fillText(ref, pad, base);
    ctx.textAlign = 'right';
    ctx.font = serif(54);
    ctx.fillText('Theofides', w - pad, base - 6);
    ctx.font = sans(25, 500);
    ctx.fillText(site, w - pad, base + 36);
  } else {
    ctx.fillStyle = bg.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = bg.line;
    ctx.lineWidth = 3;
    const m = story ? 56 : 44;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(m, m, w - m * 2, h - m * 2, 16); else ctx.rect(m, m, w - m * 2, h - m * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    const head = story ? 270 : 92, size = story ? 170 : 112;
    ctx.drawImage(mark, w / 2 - size * .48, head, size * .96, size);
    const foot = base - (story ? 30 : 34), from = head + size + 50, to = foot - 130;
    const box = fit(ctx, phrase, w - (story ? 260 : 220), to - from, story ? 86 : 62, 34);
    const top = from + (to - from - box.lines.length * box.step) / 2;
    ctx.fillStyle = bg.ink;
    ctx.font = serif(box.px, true);
    box.lines.forEach((line, i) => ctx.fillText(line, w / 2, top + box.px + i * box.step));
    ctx.fillStyle = bg.accent;
    ctx.font = sans(38);
    ctx.fillText(ref, w / 2, foot - 58);
    ctx.fillStyle = bg.ink;
    ctx.font = serif(54);
    ctx.fillText('Theofides', w / 2, foot + 6);
    ctx.font = sans(25, 500);
    ctx.fillText(site, w / 2, foot + 46);
  }
}
const toFile = (canvas, name) => new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(new File([blob], name, {type:'image/jpeg'})) : reject(new Error('Imagem vazia')), 'image/jpeg', .92));
const slug = ref => ref.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function openShareImage({text, ref}) {
  document.getElementById('share-image')?.remove();
  const last = readStore('theofides.shareImage', {}) || {};
  let background = backgrounds[last.background] ? last.background : 'prodigo';
  let format = sizes[last.format] ? last.format : 'story';
  let file = null, ticket = 0;
  const tooLong = text.length > maxLength;
  const dialog = document.createElement('dialog');
  dialog.id = 'share-image';
  dialog.className = 'si';
  dialog.setAttribute('aria-labelledby', 'si-title');
  dialog.innerHTML = `<div class="si-head"><button type="button" class="icon-button" data-si="close" aria-label="Voltar à leitura">${icon('left',22)}</button><h2 id="si-title" tabindex="-1">Criar imagem</h2><span></span></div>
  <div class="si-stage"><canvas role="img" aria-label="${esc(ref)}. ${esc(text)}"></canvas></div>
  <div class="si-tools">
  <p class="si-status" role="status"></p>
  <div class="si-backs" role="group" aria-label="Fundo da imagem">${Object.entries(backgrounds).map(([id, b]) => `<button type="button" data-back="${id}" aria-label="${esc(b.name)}" title="${esc(b.name)}">${b.src ? `<img src="${b.src}" alt="">` : `<span style="background:${b.paper};color:${b.accent}">Aa</span>`}</button>`).join('')}</div>
  <div class="si-format" role="group" aria-label="Formato"><button type="button" data-format="story">Stories e Status</button><button type="button" data-format="square">Quadrado</button></div>
  <div class="si-actions"><button type="button" class="btn btn-primary" data-si="share"></button><button type="button" class="btn" data-si="download" aria-label="Baixar imagem" title="Baixar imagem">${icon('download',20)}</button></div></div>`;
  document.body.append(dialog);
  const $ = q => dialog.querySelector(q);
  const status = $('.si-status'), share = $('[data-si=share]'), save = $('[data-si=download]'), canvas = $('canvas');
  const close = () => { window.removeEventListener('hashchange', close); if (dialog.open) dialog.close(); dialog.remove(); };
  /* A imagem fica pronta antes do toque: o Safari só abre o menu se a chamada vier direto do gesto. */
  async function update() {
    const t = ++ticket;
    file = null;
    share.disabled = save.disabled = true;
    status.textContent = '';
    dialog.querySelectorAll('[data-back]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.back === background)));
    dialog.querySelectorAll('[data-format]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.format === format)));
    if (tooLong) { status.textContent = 'O trecho é longo demais para uma imagem. Escolha menos versículos.'; return; }
    try {
      const work = document.createElement('canvas');
      await drawVerse(work, {text, ref, background, format});
      if (t !== ticket) return;
      canvas.width = work.width;
      canvas.height = work.height;
      canvas.getContext('2d').drawImage(work, 0, 0);
      const made = await toFile(work, `theofides-${slug(ref)}.jpg`);
      if (t !== ticket) return;
      file = made;
      const can = Boolean(navigator.canShare?.({files:[file]}));
      share.innerHTML = can ? 'Compartilhar' : 'Baixar imagem';
      share.dataset.mode = can ? 'share' : 'download';
      save.hidden = !can;
      share.disabled = save.disabled = false;
    } catch (err) {
      if (t !== ticket) return;
      console.error(err);
      status.textContent = 'Não foi possível montar esta imagem. Tente outro fundo.';
    }
  }
  const remember = () => writeStore('theofides.shareImage', {background, format});
  dialog.onclick = async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.si === 'close') close();
    if (b.dataset.back) { background = b.dataset.back; haptic(); remember(); update(); }
    if (b.dataset.format) { format = b.dataset.format; haptic(); remember(); update(); }
    if (b.dataset.si === 'download' && file) { download(file); status.textContent = 'Imagem baixada.'; }
    if (b.dataset.si === 'share' && file) {
      if (b.dataset.mode === 'download') { download(file); status.textContent = 'Imagem baixada.'; return; }
      try { await navigator.share({files:[file]}); }
      catch (err) { if (err?.name !== 'AbortError') status.textContent = 'O menu de compartilhar não abriu. Use o botão de baixar.'; }
    }
  };
  dialog.addEventListener('close', close);
  window.addEventListener('hashchange', close);
  share.textContent = 'Compartilhar';
  dialog.showModal();
  $('#si-title').focus({preventScroll:true});
  update();
}

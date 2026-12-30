/* Telas #conta e #privacidade. */
import {icon, esc, toast, haptic} from './shared.js';
import {config} from './conta-config.js';
import {enabled, account, status, enterWithGoogle, sendCode, enterWithCode, sync, leave, eraseAccount} from './conta.js';

const head = (title, desc) => `<header class="page-intro"><h1 tabindex="-1">${title}</h1><p>${desc}</p></header>`;
const states = {'':'', indo:'Sincronizando…', ok:'Tudo guardado na conta.', 'sem-rede':'Sem conexão. O que você marcar agora sobe quando a internet voltar.', erro:'Não consegui sincronizar. Tente de novo daqui a pouco.'};
const reason = e => e?.code === 429 ? 'Muitas tentativas seguidas. Espere um minuto e tente de novo.' : e?.code ? '' : 'Sem conexão. Confira a internet e tente de novo.';

export function renderAccount(root, result) {
  if (!enabled) { root.innerHTML = head('Conta', 'A conta ainda não está disponível. Seus dados continuam guardados neste aparelho.') + '<a class="btn" href="#ajustes">Voltar às preferências</a>'; return; }
  let email = '';
  const listen = () => { if (!root.isConnected) return window.removeEventListener('theofides:conta', listen); const p = root.querySelector('[data-status]'); if (p) p.textContent = states[status.state]; if (Boolean(account()) !== Boolean(root.querySelector('[data-inside]'))) draw(); };
  window.addEventListener('theofides:conta', listen);
  const alertBox = '<p class="ct-alert" role="alert"></p>', warn = text => { root.querySelector('.ct-alert').textContent = text; };

  function draw(step = '') {
    const me = account();
    if (me) return inside(me);
    if (step === 'code') return code();
    root.innerHTML = head('Sua conta', 'É opcional. Serve para levar suas preferências e seus salvos a outro aparelho.') + `<div class="ct"><section class="panel stack">
      <label class="ct-consent"><input type="checkbox" name="agree"><span>Tenho 18 anos ou mais e concordo que a Theofides guarde na minha conta minhas preferências, salvos, destaques, notas e dias de oração. Sei que esses dados podem revelar a minha religião.</span></label>
      <a class="text-link" href="#privacidade">Ler a política de privacidade ${icon('chevron', 13)}</a>${alertBox}
      ${config.google ? '<button type="button" class="btn btn-primary ct-main" data-google>Entrar com o Google</button>' : ''}
      ${config.email ? `<form class="stack" data-email novalidate><label class="label">Seu e-mail<input class="field" type="email" name="email" autocomplete="email" inputmode="email" maxlength="254" required value="${esc(email)}"></label><button class="btn ${config.google ? '' : 'btn-primary'} ct-main">Receber um código por e-mail</button></form>` : ''}
      <p class="muted">Na primeira vez, a conta é criada na hora. O que já está neste aparelho será juntado a ela.</p></section>
      <section class="ct-side"><h2>Sem conta, tudo continua funcionando</h2><p>O diário, as velas e as anotações da confissão nunca vão para a conta. Eles ficam só neste aparelho.</p></section></div>`;
    const agreed = () => { if (root.querySelector('[name=agree]').checked) return true; warn('Marque a caixa acima para continuar.'); root.querySelector('[name=agree]').focus(); return false; };
    if (result === 'falhou') warn('A entrada não foi concluída. Tente de novo.');
    result = '';
    root.querySelector('[data-google]')?.addEventListener('click', e => { if (!agreed()) return; e.currentTarget.disabled = true; enterWithGoogle().catch(() => { root.querySelector('[data-google]').disabled = false; warn('Não consegui abrir o Google. Tente de novo.'); }); });
    root.querySelector('[data-email]')?.addEventListener('submit', async e => {
      e.preventDefault();
      if (!agreed()) return;
      const f = e.currentTarget, b = f.querySelector('button');
      email = f.email.value.trim();
      if (!f.email.checkValidity()) { warn('Confira o e-mail digitado.'); f.email.focus(); return; }
      b.disabled = true; warn('');
      try { await sendCode(email); draw('code'); } catch (err) { b.disabled = false; warn(reason(err) || 'Não consegui enviar o código. Tente de novo daqui a pouco.'); }
    });
  }
  function code() {
    root.innerHTML = head('Digite o código', `Enviamos um código para ${esc(email)}. Se não chegar em um minuto, olhe o spam.`) + `<div class="ct"><form class="panel stack" novalidate><label class="label">Código<input class="field ct-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required></label>${alertBox}<button class="btn btn-primary ct-main">Entrar</button><button type="button" class="text-link" data-back>Usar outro e-mail ou pedir outro código</button></form></div>`;
    const f = root.querySelector('form');
    f.code.focus();
    root.querySelector('[data-back]').onclick = () => draw();
    f.onsubmit = async e => {
      e.preventDefault();
      const value = f.code.value.replace(/\D/g, ''), b = f.querySelector('.btn-primary');
      if (value.length < 6) { warn('O código tem pelo menos 6 números.'); return; }
      b.disabled = true; warn('');
      try { await enterWithCode(email, value); haptic(20); toast('Você entrou na sua conta.'); draw(); } catch (err) { b.disabled = false; warn(reason(err) || 'Código errado ou vencido. Confira ou peça outro.'); }
    };
  }
  function inside(me) {
    root.innerHTML = head('Sua conta', esc(me.email)) + `<div class="ct" data-inside><section class="panel stack"><h2>Sincronização</h2><p data-status role="status">${states[status.state]}</p><p class="muted">Vão para a conta: nome, tema e ajustes de leitura, páginas salvas, destaques com notas, dias de oração e o Caminho da Quaresma.</p><div><button type="button" class="btn" data-sync>${icon('repeat', 16)} Sincronizar agora</button></div></section>
      <section class="panel stack"><h2>Sair deste aparelho</h2><p>Os dados continuam na conta. Se o aparelho for de outra pessoa, apague também daqui.</p>${alertBox}<div class="row"><button type="button" class="btn" data-leave>Sair e manter aqui</button><button type="button" class="btn" data-leave="erase">Sair e apagar daqui</button></div></section>
      <section class="ct-side"><h2>Apagar a conta</h2><p>Apaga a conta e tudo o que está guardado nela. O que está neste aparelho fica. Não dá para desfazer.</p><div class="row"><button type="button" class="btn ct-danger" data-erase>Apagar minha conta</button><a class="text-link" href="#privacidade">Política de privacidade</a></div></section></div>`;
    root.querySelector('[data-sync]').onclick = () => sync();
    root.querySelectorAll('[data-leave]').forEach(b => b.onclick = async () => {
      const erase = b.dataset.leave === 'erase';
      b.disabled = true;
      if (await leave(erase)) { toast(erase ? 'Você saiu. Os dados foram apagados deste aparelho.' : 'Você saiu da conta.'); draw(); }
      else { b.disabled = false; warn('Não apaguei daqui porque há dados que ainda não subiram para a conta. Confira a internet e tente de novo.'); }
    });
    root.querySelector('[data-erase]').onclick = async e => {
      const b = e.currentTarget;
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Toque de novo para apagar de vez'; return; }
      b.disabled = true;
      try { await eraseAccount(); toast('Conta apagada.'); draw(); } catch { b.disabled = false; toast('Não consegui apagar a conta. Confira a internet e tente de novo.'); }
    };
  }
  draw();
}

export function renderPrivacy(root) {
  const mail = `<a class="text-link" href="mailto:${esc(config.contact)}">${esc(config.contact)}</a>`;
  root.innerHTML = head('Privacidade', 'O que a Theofides guarda, onde e como você apaga.') + `<article class="panel stack ct-policy">
  <h2>Sem conta</h2><p>Você não precisa de conta. Seus dados ficam só no navegador deste aparelho, e a Theofides não os recebe.</p><p>Como em todo site, a hospedagem registra dados técnicos de acesso, como o endereço IP. Vídeos do YouTube, imagens de santos e links externos são carregados de outros sites, que têm regras próprias.</p>
  ${enabled ? `<h2>Com conta</h2><p>Guardamos seu e-mail e o que você escolheu levar: nome, tema e ajustes de leitura, páginas salvas, destaques e notas da Bíblia, dias de oração e o progresso no Caminho da Quaresma. Se você entrar com o Google, ele também informa seu nome e sua foto de perfil, que o app não usa.</p>
  <p>Esses dados podem revelar a sua religião. A lei os trata como sensíveis, por isso só os guardamos com o seu consentimento, para sincronizar seus aparelhos. Não vendemos, não usamos em anúncios e não mandamos propaganda.</p>
  <h2>O que nunca vai para a conta</h2><p>As anotações da confissão, o diário e as velas de intenção.</p>
  <h2>Onde ficam</h2><p>No Supabase, o serviço que cuida do login e do banco de dados. O site fica na Vercel. Essas empresas podem processar dados fora do Brasil. Quem administra a Theofides tem acesso técnico ao banco.</p>
  <h2>Seus direitos</h2><p>Você pode ver, corrigir e baixar seus dados em Preferências. Em <a class="text-link" href="#conta">Conta</a>, pode apagar tudo a qualquer momento e assim retirar o consentimento. As cópias de segurança do provedor podem levar alguns dias para sumir.</p>
  <h2>Idade</h2><p>A conta é para maiores de 18 anos. Quem é mais novo pode usar o app sem conta.</p>
  <h2>Contato</h2><p>${config.owner ? 'Responsável: ' + esc(config.owner) + '. ' : ''}Dúvidas e pedidos: ${mail}</p>` : ''}</article>`;
}

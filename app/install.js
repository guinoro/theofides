const capable = 'serviceWorker' in navigator && 'caches' in window;
let registration, attempt, phase = 'preparing', installPrompt;
const panel = () => document.querySelector('#offline-status');
async function updatePanel() {
  const el = panel();
  if (!el) return;
  const retry = document.querySelector('#prepare-offline');
  const nativeInstall = document.querySelector('#install-native');
  if (nativeInstall) nativeInstall.hidden = !installPrompt;
  let ready = false;
  try {
    ready = capable && Boolean(navigator.serviceWorker.controller) && Boolean(await caches.match(new URL('./offline-ready', document.baseURI)));
  } catch { /* Storage may be blocked in private browsing. */ }
  if (!el.isConnected) return;
  const failed = phase === 'failed' || !navigator.onLine;
  el.textContent = ready ? 'Pronto para usar offline' : !capable ? 'Abra o link no Safari ou no Chrome para preparar o conteúdo offline.' : failed ? 'Download incompleto. Confira a conexão e o espaço livre do aparelho.' : 'Baixando o conteúdo. Mantenha a capela aberta e conectada.';
  if (retry) retry.hidden = ready || !capable || !failed;
}
function watch(worker) {
  if (!worker) return;
  const changed = () => {
    if (worker.state === 'redundant') phase = 'failed';
    updatePanel();
  };
  worker.addEventListener('statechange', changed);
  changed();
}
async function prepare(retry = false) {
  if (!capable || attempt) return;
  phase = 'preparing';
  updatePanel();
  attempt = (async () => {
    try {
      registration = await navigator.serviceWorker.register('./sw.js');
      registration.onupdatefound = () => watch(registration.installing);
      watch(registration.installing);
      if (retry && !registration.installing) await registration.update();
    } catch { phase = 'failed'; }
  })();
  await attempt;
  attempt = null;
  updatePanel();
}
if (capable) navigator.serviceWorker.addEventListener('controllerchange',updatePanel);
window.addEventListener('online', () => { if (phase === 'failed') prepare(true); else updatePanel(); });
window.addEventListener('offline',updatePanel);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault(); installPrompt = event; updatePanel();
});
window.addEventListener('appinstalled', () => { installPrompt = null; updatePanel(); });
export function startOffline() {
  if (document.readyState === 'complete') prepare(); else window.addEventListener('load', () => prepare(), {once:true});
}
export function bindInstallPanel(root) {
  root.querySelector('#prepare-offline').onclick = () => prepare(true);
  root.querySelector('#install-native').onclick = async () => {
    if (!installPrompt) return;
    const prompt = installPrompt; installPrompt = null;
    try { await prompt.prompt(); await prompt.userChoice; } finally { updatePanel(); }
  };
  updatePanel();
}

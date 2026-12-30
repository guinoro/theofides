# Theofides

Aplicativo católico em português, com Bíblia narrada, liturgia, terços, salmos, novenas e conteúdo offline.

A aplicação estática está em `app/`. Use essa pasta como raiz de publicação. Para executar localmente, use `python3 abrir.py` ou o inicializador para Windows. Consulte `LEIA-ME.txt` para instalação e informações sobre o modo offline.

## Edição de 25/11/2026 (redesenho)

- Abertura animada: ostensório se desenha, nome surge letra a letra e as portas da capela se abrem para o app. Toque, Enter ou Esc pula.
- Modo noite (automático, dia ou noite) com troca em círculo a partir do botão, e tamanho de texto de leitura ajustável.
- Início com saudação por horário, cor litúrgica do dia, semana de oração, cartão "Para este momento" (Oferecimento, Ângelus, Hora da Misericórdia, terço, exame), "Continuar" e vela de intenção de 24 horas.
- Terço visual: o rosário inteiro em SVG marca a conta atual; toque no terço ou use ← → / espaço; "Rezar ouvindo" narra e avança sozinho; vibração leve por conta.
- Transições entre páginas (View Transitions), busca com setas, destaque e recentes, cópia/restauração dos dados pessoais em JSON, oração do Ângelus.
- Ao publicar novas mudanças, troque `cacheName` em `app/sw.js`.

## Narração gravada (25/11/2026)

- 107 gravações em `app/audio/` (voz Antônio, ElevenLabs, pt-BR): todas as orações, Terço da Misericórdia, anúncio dos 20 mistérios, as 4 novenas (36 dias), Lectio Divina e exame de consciência.
- `shared.js` toca a gravação quando o texto narrado tem entrada em `audio/manifest.js` (chave `textKey`); se não tiver, usa a melhor voz pt-BR do aparelho.
- Se mudar o texto de uma oração, a chave muda e aquele trecho volta para a voz do aparelho até ser regravado.

## Salmo cantado do dia (26/11/2026)

- Na liturgia, aba "Salmo responsorial", aparece logo após o texto o vídeo do salmo cantado no YouTube (carrega só ao tocar, via youtube-nocookie).
- `app/api/salmo.js` (função da Vercel) pega a referência e o refrão do dia no serviço Liturgia Diária e escolhe no YouTube o vídeo cujo título bate com o número do salmo e o refrão. Resposta fica em cache por 12 h.
- Sem vídeo confiável, sem internet ou rodando local com `abrir.py`, aparece o botão "Procurar o salmo cantado no YouTube".

## Imagens reais (26/11/2026)

- `app/art/sacred.js`: obras do Wikimedia Commons (domínio público ou licença livre, com crédito na legenda) para novenas, Lectio Divina e mistérios do terço. Carregadas direto do Commons; se falharem, somem.
- Santo do dia: `app/api/santo.js` busca a imagem principal do artigo na Wikipédia em português e guarda a resposta em cache por 30 dias.
- Faltam obras verificadas para Natividade, Bodas de Caná, Caminho do Calvário e Crucificação (o anúncio desses mistérios segue sem imagem).

## Destaques e imagem do versículo (27/12/2026)

- Na Bíblia e nos Salmos, tocar em um versículo abre as opções: quatro cores, nota, copiar, ouvir e criar imagem. Tocar no vizinho estende o trecho.
- `app/marks.js` guarda os destaques no navegador (`theofides.marks`). Eles aparecem em Salvos e entram na cópia de dados de Preferências.
- `app/share-image.js` desenha a imagem no próprio aparelho (Stories 1080×1920 ou quadrada 1080×1080) e abre o menu de compartilhar. Sem esse menu, oferece o download.
- Fundos: Rembrandt e Kramskoi (domínio público, Wikimedia Commons, em `app/art/verso-*.jpg`), pergaminho e noite. O versículo do dia usa o mesmo criador.
- O endereço que sai na imagem está na constante `site`, em `share-image.js`.

## Início e navegação (29/12/2026)

- Quatro abas: Hoje, Bíblia, Rezar e Guardados. `tabOf`, em `app/app.js`, diz a que aba cada página pertence. Links antigos para `#explorar` abrem Rezar; Guardados continua em `#salvos`.
- Hoje mostra um próximo passo conforme a hora (`moment()`), três itens do dia, a semana de oração e o versículo. Uma jornada pode ocupar o lugar de `moment()`.
- `theofides.done` guarda o que foi feito hoje. Liturgia, santo e Lectio contam ao abrir; o terço, só ao terminar.
- A vela de intenção fica em Rezar.
- `app/art/inicio-manha.jpg`: O Sermão da Montanha, de Carl Bloch (domínio público, Wikimedia Commons).

## Conta opcional

- O login só aparece quando `app/conta-config.js` tem `url`, `key`, `contact` e pelo menos uma forma de entrada (`google` ou `email`). Sem isso, o app funciona como antes.
- Sincroniza: nome, tema, ajustes de leitura e voz, páginas salvas, destaques com notas, dias de oração e Caminho da Quaresma. Diário, velas e confissão nunca saem do aparelho.
- `app/sincroniza.js` junta os dados (sem rede), `app/conta.js` cuida da sessão e do envio, `app/conta-tela.js` desenha `#conta` e `#privacidade`.

Para ligar:

1. Feito em 30/12/2026: projeto `theofides` no Supabase, em São Paulo, com `supabase/esquema.sql` aplicado. A URL e a chave publicável já estão em `conta-config.js`.
2. Authentication > URL Configuration: Site URL `https://theofides.vercel.app` e a mesma URL com `/` em Redirect URLs.
3. Google: crie um cliente OAuth no Google Cloud com o endereço de retorno `https://tugvzjutkstshidhmpqe.supabase.co/auth/v1/callback`, e cole ID e segredo em Authentication > Providers > Google.
4. E-mail (opcional): configure um SMTP próprio e coloque `{{ .Token }}` no lugar do link nos modelos "Magic link or OTP" e "Confirm sign up".
5. Preencha `owner` e `contact` em `conta-config.js` e ligue `google` ou `email`. A chave secreta nunca entra no código.

## Imagens

- As pinturas ficam em `app/art/obras/` (800 px e miniatura `-p` de 440 px), e não mais no Wikimedia. `app/art/sacred.js` guarda o crédito, o tamanho e um borrão (`lq`) mostrado enquanto a imagem chega.
- `index.html` adianta a pintura do início conforme o horário. Ao mudar os horários de `moment()`, mude lá também.

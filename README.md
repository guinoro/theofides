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

## Via-Sacra e Volta à confissão (29/12/2026)

- `app/viasacra.js` (`#via-sacra`): abertura, 14 estações e encerramento. Retoma no mesmo dia (`theofides.viasacra`). Nas sextas da Quaresma, entre 14h e 20h, vira o próximo passo da tela inicial.
- Pinturas em `app/art/via/`: Giandomenico Tiepolo, igreja de San Polo, Veneza. Fotos de Didier Descouens, CC BY-SA 4.0, Wikimedia Commons, reduzidas para 960 px. O crédito aparece em cada estação e precisa continuar lá.
- `app/confissao.js` (`#confissao`): cinco passos. As anotações ficam em `privado-theofides.confissao`, fora da cópia de dados, de Continuar e de Recentes, e expiram em 30 dias.
- Os textos autorais aguardam revisão de um padre ou catequista. Depois da revisão, remova os avisos com a classe `review-note` nos dois arquivos.

## Caminho da Quaresma (em preparação)

- `#quaresma` abre o dia de hoje e `#quaresma/3` abre o terceiro. Textos e datas ficam em `app/quaresma-dias.js`; a tela, em `app/quaresma.js`.
- Escritos: dias 1 a 7 de 46 (10 a 16/02/2027). Um dia sem texto não aparece no início.
- Na Quaresma, o dia do caminho é o próximo passo da tela inicial até a pessoa tocar em "Rezei hoje". Em Rezar, ele aparece uma semana antes das Cinzas.
- Os dias rezados ficam em `theofides.quaresma` e entram na cópia de dados.
- Os textos precisam da revisão de um padre ou catequista. Depois dela, retire o aviso `review-note`.

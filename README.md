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

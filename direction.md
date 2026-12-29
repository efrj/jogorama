# Jogorama — direction

Brief: coleção offline com 10 jogos de tabuleiro tradicionais + Campo Minado +
Dino Runner + Paciência (Klondike) — 13 jogos — rodando no navegador a partir deste
repositório, sem dependências externas.

Escopo fechado (11 jogos):
1. Jogo da Velha — 2P local + CPU
2. Damas (8x8) — 2P local + CPU
3. Xadrez (regras básicas, sem roque/en passant, promoção a dama) — 2P local + CPU aleatória
4. Ludo (2–4, com CPUs) — trilha de 52 + reta final
5. Trilha / Moinho (Nine Men's Morris) — 2P local + CPU
6. Reversi (Othello 8x8) — 2P local + CPU gulosa
7. Gamão simplificado — 2P local + CPU
8. Batalha Naval (10x10, vs CPU)
9. Mancala Kalah (6+1) — 2P local + CPU
10. Dominó (compra, jogador vs CPU)
11. Campo Minado (solo, 3 níveis, primeiro clique seguro)
12. Dino Runner (solo, canvas, pular/abaixar, velocidade crescente)
13. Paciência Klondike (1 jogador, compra 1/3, clique-para-mover)

Stack: HTML + CSS + JS vanilla, zero dependências, som via WebAudio,
fonte do sistema (pilha nativa). Servidor próprio `server.js` (Node) + `npm start`.

Modo: small (coleção 2D de regras clássicas; processo AAA completo não se aplica).
Slices: núcleo jogável + reinício + placar/estado + som + instruções locais.

Probes:
- Ferramentas: Node v24.18.0 presente; subagents não usados (solo).
- Rede/downloads: não usados; tudo em código para manter offline.
- Navegador para playtest automatizado: sem runner dedicado; verificação por
  `node --check`, servidor local + curl e passes escritos de regras.

Waivers:
- Sem crawl online, concept sheets, modelos 3D, hero shots, trailer, auditoria de
  taxonomia e waves de críticos com subagents (exigências de full mode para jogo 3D).
- Em vez disso: passes escritos solo + smoke do servidor + checagem de sintaxe.
- Sem fontes empacotadas: pilha de fontes do sistema para manter offline e sem downloads.
- Xadrez sem roque/en passant e promoção automática a dama (documentado nas regras).

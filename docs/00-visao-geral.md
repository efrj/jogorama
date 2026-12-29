# Jogorama — visão geral

Coleção offline com 10 jogos de tabuleiro tradicionais + Campo Minado +
Dino Runner + Paciência Klondike (13 jogos), em HTML + CSS + JS vanilla, sem dependências e sem rede.

## Jogos incluídos

| # | Jogo | Arquivo | Modos |
|---|------|---------|-------|
| 1 | Jogo da Velha | `js/velha.js` | 2P local, vs CPU (minimax) |
| 2 | Damas 8x8 | `js/damas.js` | 2P local, vs CPU |
| 3 | Xadrez | `js/xadrez.js` | 2P local, vs CPU (gulosa por valor) |
| 4 | Ludo | `js/ludo.js` | 2–4 cores, local e/ou CPU |
| 5 | Trilha / Moinho | `js/trilha.js` | 2P local, vs CPU |
| 6 | Reversi | `js/reversi.js` | 2P local, vs CPU gulosa |
| 7 | Gamão simplificado | `js/gamao.js` | 2P local, vs CPU |
| 8 | Batalha Naval | `js/batalha.js` | jogador vs CPU |
| 9 | Mancala Kalah | `js/mancala.js` | 2P local, vs CPU |
| 10 | Dominó | `js/domino.js` | jogador vs CPU |
| 11 | Campo Minado | `js/campominado.js` | solo, 3 níveis (9x9 a 16x30) |
| 12 | Dino Runner | `js/dino.js` | solo, canvas, pular/abaixar |
| 13 | Paciência Klondike | `js/paciencia.js` | 1 jogador, compra 1/3 |

## Como rodar

```powershell
npm start
```

Abra [http://localhost:8080](http://localhost:8080) no navegador.

O servidor é `server.js` (Node puro, sem dependências). Qualquer servidor
estático também serve os arquivos, mas o runner oficial do projeto é `npm start`.

## Estrutura

- `index.html` — shell, menu e palco dos jogos.
- `css/style.css` — visual único da coleção.
- `js/common.js` — som WebAudio, estado e helpers.
- `js/<jogo>.js` — regra + IA de cada jogo.
- `js/app.js` — catálogo e boot.
- `docs/` — documentação do projeto.
- `release-log/` — histórico de releases.
- `direction.md`, `playtest.md` — direção e verificação.

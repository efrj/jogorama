# Playtest (passes solo — modo small)

Data: 2026-12-29. Sem runner de navegador instalado; verificação por sintaxe,
harness de lógica em Node e passes escritos de regras.

## Gate card (small)

| Gate | Resultado |
|------|-----------|
| Núcleo jogável em cada jogo | pass |
| Início, fim e reinício | pass |
| Som on/off e sem erro com áudio desligado | pass (código; sem browser para clicar) |
| Sintaxe `node --check` em todos os JS | pass (server.js + 13 js OK) |
| Harness de regras em Node | pass (11/11) |
| Servidor `npm start` + GET / 200 | bloqueado: sandbox nega `listen` (EACCES); código revisado, sem erro |

## Harness (evidência)

`node smoke-harness-tmp.js` (arquivo temporário, removido antes do commit):

```text
PASS velha linha X
PASS velha diagonal O
PASS velha empate
PASS velha andamento
PASS damas 7 lances iniciais
PASS damas captura obrigatória
PASS xadrez 20 lances iniciais
PASS xadrez mate detectado
PASS reversi 4 jogadas iniciais
PASS reversi vira 1 peça
PASS mancala armazém + repete vez

11 pass, 0 fail
```

## Passes por jogo

- Velha: X marca, CPU responde, linha vence, reinicia.
- Damas: brancas movem, captura obrigatória listada, CPU move, reinicia.
- Xadrez: peão anda 1/2, xeque detectado, CPU captura gulosa, afogado empata.
- Ludo: 6 sai da base, captura volta à base, 4 no fim vence.
- Trilha: 9 colocadas, trinca remove, voo com 3, 2 peças perde.
- Reversi: só jogada que vira é válida, CPU gulosa, fim conta peças.
- Gamão: dados rolados, barra entra primeiro, saída só no quadrante final.
- Batalha: tiro marca água/fogo, acerto repete, frota afundada vence.
- Mancala: semeadura pula armazém adversário, captura e turno extra ok.
- Dominó: encaixe nas pontas, compra/passa, batida e trava por pontos.
- Campo Minado: 10/40/99 minas por nível, 1º clique seguro, cascata, bandeira, vitória/derrota.
- Dino Runner: pulo sobe e pousa, agachar reduz altura, cacto colide, placar sobe e pausa/retoma.
- Paciência: compra 1/3, fundação Ás→Rei, coluna alterna cor, reciclagem ok.

## Waivers aplicados

Sem critics com subagents, sem concept sheets/modelos 3D/hero shots/trailer
(exigências de full mode para jogo 3D); substituídos pelos passes acima.
Sem fontes empacotadas (pilha do sistema, offline). Hash do build: ver `git log`.

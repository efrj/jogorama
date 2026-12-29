# Regras por jogo

## 1. Jogo da Velha
Tabuleiro 3x3. X começa. Três em linha vence. CPU usa minimax (não perde se jogar certo).

## 2. Damas (8x8)
Peão anda 1 diagonal à frente; dama anda 1 diagonal em qualquer direção.
Captura é obrigatória e pode encadear; peça capturada sai. Coroação ao fundo.
Sem peças ou sem jogada = derrota (critério de contagem + bloqueio).

## 3. Xadrez
Movimento completo das peças, xeque, xeque-mate e afogado.
Simplificações: sem roque, sem en passant, promoção sempre a dama.
CPU escolhe captura de maior valor (com aleatoriedade no empate).

## 4. Ludo
Trilha comum de 52 + reta final de 6 por cor. Sair da base exige 6.
Chegada exata em 57. Captura manda a peça adversária à base. 6 dá turno extra.
Vence quem levar as 4 peças ao fim.

## 5. Trilha / Moinho
Fase de colocar 9 peças, depois mover a casas vizinhas; com 3 peças pode voar.
Trinca permite remover 1 peça adversária (prefere fora de trinca).
Com 2 peças ou bloqueado (sem voar), perde.

## 6. Reversi (Othello 8x8)
Posição inicial cruzada. Jogada válida flanqueia ao menos 1 peça adversária;
todas as flanqueadas viram. Sem jogada, passa. Mais peças no fim vence.
CPU maximiza peças viradas (+ bônus de canto).

## 7. Gamão simplificado
24 casas; brancas 1→24, pretas 24→1. Peça sozinha pode ser capturada (barra).
Da barra entra primeiro. Com tudo no quadrante final, pode tirar do tabuleiro.
Dados duplos dão 4 jogadas. Vence quem tirar as 15 primeiro.

## 8. Batalha Naval
Campo 10x10, frota 5-4-3-3-2 sem encostar. Acerto dá novo tiro.
Vence quem afundar a frota adversária. Posicionamento aleatório a cada partida.

## 9. Mancala Kalah
6 covas + armazém por lado, 4 sementes por cova. Semeia no horário,
pula o armazém adversário. Última no próprio armazém = joga de novo;
última em cova vazia própria = captura o oposto. Fim ao esvaziar um lado.

## 10. Dominó
28 pedras, 7 por mão. Encaixa em qualquer ponta. Sem encaixe, compra até 2
e passa. Bater (mão vazia) vence; travado (sem jogada e sem monte) vence
a menor soma na mão.

## 11. Campo Minado
Três níveis: Iniciante 9x9/10, Intermediário 16x16/40, Avançado 16x30/99.
O número indica minas vizinhas; o primeiro clique nunca explode.
Bandeira com botão direito ou “Modo: marcar”. Vence ao abrir todas as casas seguras.

## 12. Dino Runner
Corredor lateral estilo Chrome offline, em canvas 640x180. Espaço/↑/W ou
toque pula os cactos; ↓/S segurado abaixa (passa sob o pássaro e acelera a
queda). A velocidade cresce com a pontuação; pássaros surgem após 250 pontos.
Colidir encerra e mostra o recorde da sessão.

## 13. Paciência Klondike
Fundações do Ás ao Rei por naipe. Colunas alternam cores em ordem decrescente;
só Rei em casa vazia. Clique no estoque compra 1/3; estoque vazio recicla.
Movimento por clique (seleciona → destino). Vence ao completar as 4 fundações.

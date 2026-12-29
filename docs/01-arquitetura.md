# Arquitetura

## Princípios

- Zero dependências: só Node para servir arquivos; jogo roda com HTML/CSS/JS puro.
- Offline: nenhuma fonte, imagem ou script de rede.
- Um módulo por jogo: objeto global (`Velha`, `Damas`, …) com `id`, `nome` e `montar()`.
- `Jogo` (`js/common.js`) centraliza título, estado, regras, controles e som.

## Fluxo de um jogo

1. `app.js` monta o menu a partir de `JOGOS`, chama `parar()` do jogo anterior (quando existe) e chama `jogo.montar()`.
2. `montar()` limpa o palco, cria controles, registra regras e desenha o estado inicial.
3. Cada jogada redesenha o tabuleiro e atualiza `#estadoJogo`.
4. Som via `Jogo.beep()` (WebAudio); `Som: on/off` no topo desliga.
5. `Reiniciar` chama `atual.montar()`.

## Servidor

`server.js` resolve o caminho dentro da raiz, bloqueia `..` fora da raiz e
serve os tipos `.html`, `.css`, `.js`, `.json`, `.md`, `.png`, `.svg`, `.ico`.
Porta padrão `8080` (`PORT` sobrescreve).

## Convenções

- Jogador 1 = brancas/baixo/você; jogador 2 = pretas/topo/CPU.
- Campo Minado, Dino Runner e Paciência são solo (sem jogador 2 nem CPU).
- Dino Runner usa canvas + `requestAnimationFrame`; `parar()` cancela o loop e remove as teclas ao trocar de jogo.
- CPU joga após 350–700 ms para a interface atualizar antes.
- Nenhum estado sai do navegador; não há login nem salvamento em servidor.

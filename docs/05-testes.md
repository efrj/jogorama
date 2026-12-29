# Testes e verificação

Verificação atual (sem runner de navegador instalado):

1. Sintaxe: `node --check` em cada `js/*.js` e `node --check server.js`.
2. Smoke do servidor: `npm start` + `curl http://localhost:8080/` com 200
   e título `Jogorama`.
3. Passes escritos (solo, modo small): cada jogo abre, aceita a primeira jogada,
   alterna a vez, aciona a CPU sem erro e reinicia — ver `playtest.md`.

Para repetir o smoke:

```powershell
npm start
curl.exe http://localhost:8080/ | Select-Object -First 5
```

Critérios de aceite por jogo: tabuleiro desenha, jogada válida atualiza o
estado, jogada inválida é ignorada, fim declara vencedor/empate e `Nova
partida`/`Reiniciar` volta ao inicial.

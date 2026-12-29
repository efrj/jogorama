# Desenvolvimento

## Requisitos

- Node 18+ (testado em Node 24). Sem `npm install`: não há dependências.

## Comandos

```powershell
npm start          # sobe http://localhost:8080
$env:PORT = 3000; npm start
node --check js/velha.js  # checagem de sintaxe por arquivo
```

## Adicionar um jogo

1. Crie `js/meujogo.js` com `const Meujogo = { id, nome, montar() { … } };`.
2. Inclua `<script src="js/meujogo.js"></script>` no `index.html` antes de `app.js`.
3. Adicione o objeto ao array `JOGOS` em `js/app.js`.
4. Documente as regras em `docs/02-jogos-regras.md` e no `Jogo.regras()` do módulo.

## Padrões

- Manter cada jogo autocontido; compartilhar só via `Jogo.*`.
- Preferir clique-e-destino a arrastar (funciona em teclado/tela sensível).
- CPU sempre com atraso curto e jogada determinável (aleatória com heurística).
- Texto em pt-BR; sem dependências de rede.

## Limites conhecidos

- Xadrez sem roque/en passant; promoção fixa a dama.
- Ludo e gamão usam modelos simplificados de captura/saída documentados nas regras.
- Paciência sem arrastar e sem desfazer; fundação aceita 1 carta por clique.
- Campo Minado sem acorde (abrir vizinhos pelo número) e sem recorde salvo.
- Dino Runner sem modo noturno nem recorde persistente (recorde vale só na sessão).

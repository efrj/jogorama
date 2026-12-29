/* Catálogo e boot do Jogorama. */
const JOGOS = [Velha, Damas, Xadrez, Ludo, Trilha, Reversi, Gamao, Batalha, Mancala, Domino, CampoMinado, Dino, Paciencia];
let atual = JOGOS[0];

function abrir(jogo) {
  if (atual && atual !== jogo && typeof atual.parar === 'function') atual.parar();
  atual = jogo;
  document.querySelectorAll('#listaJogos button').forEach(b => b.classList.toggle('ativo', b.dataset.id === jogo.id));
  jogo.montar();
}

window.addEventListener('DOMContentLoaded', () => {
  const lista = Jogo.el('listaJogos');
  JOGOS.forEach((j, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.id = j.id;
    b.textContent = (i + 1) + '. ' + j.nome;
    b.onclick = () => { Jogo.clique(); abrir(j); };
    lista.appendChild(b);
  });
  Jogo.el('btnSom').onclick = (e) => {
    Jogo.somLigado = !Jogo.somLigado;
    e.target.textContent = 'Som: ' + (Jogo.somLigado ? 'on' : 'off');
  };
  Jogo.el('btnNovo').onclick = () => atual.montar();
  abrir(JOGOS[0]);
});

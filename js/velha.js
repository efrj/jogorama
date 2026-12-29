/* Jogo da Velha: 3x3, 2P local ou contra CPU (minimax simples). */
const Velha = {
  id: 'velha', nome: 'Jogo da Velha',
  tab: Array(9).fill(0), vez: 1, modo: 'cpu', fim: false,
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.tab = Array(9).fill(0); this.vez = 1; this.fim = false;
    Jogo.controles(`
      <select id="vModo">
        <option value="cpu">Você (X) vs CPU (O)</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="vNovo" type="button">Nova partida</button>`);
    Jogo.regras(`<b>Regras:</b> X começa. Três iguais em linha, coluna ou diagonal vencem.
      <span class="pequeno">Contra a CPU, você é o X.</span>`);
    Jogo.el('vModo').value = this.modo;
    Jogo.el('vModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('vNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  simbolo(v) { return v === 1 ? '✕' : v === 2 ? '○' : ''; },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    const g = document.createElement('table');
    g.className = 'grade';
    for (let l = 0; l < 3; l++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < 3; c++) {
        const i = l * 3 + c;
        const td = document.createElement('td');
        td.className = (l + c) % 2 ? 'escura' : 'clara';
        td.textContent = this.simbolo(this.tab[i]);
        td.onclick = () => this.jogar(i);
        tr.appendChild(td);
      }
      g.appendChild(tr);
    }
    t.innerHTML = ''; t.appendChild(g);
    if (!this.fim) {
      Jogo.estado(this.modo === 'cpu' && this.vez === 2
        ? 'Vez da CPU (○)…'
        : 'Vez de ' + this.simbolo(this.vez));
      if (this.modo === 'cpu' && this.vez === 2) setTimeout(() => this.jogadaCPU(), 350);
    }
  },
  jogar(i) {
    if (this.fim || this.tab[i] !== 0) return;
    if (this.modo === 'cpu' && this.vez === 2) return;
    this.tab[i] = this.vez; Jogo.clique();
    this.avaliar();
  },
  vencedor(tb) {
    const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,b,c] of L) if (tb[a] && tb[a] === tb[b] && tb[a] === tb[c]) return tb[a];
    return tb.every(v => v) ? 0 : null;
  },
  avaliar() {
    const w = this.vencedor(this.tab);
    if (w === 1 || w === 2) {
      this.fim = true;
      Jogo.estado((this.modo === 'cpu' ? (w === 1 ? 'Você venceu!' : 'CPU venceu.') : this.simbolo(w) + ' venceu!'));
      Jogo.vitoria(); this.desenharFim(); return;
    }
    if (w === 0) { this.fim = true; Jogo.estado('Empate.'); this.desenharFim(); return; }
    this.vez = this.vez === 1 ? 2 : 1;
    this.desenhar();
  },
  desenharFim() {
    const t = Jogo.el('tabuleiro');
    const g = document.createElement('table'); g.className = 'grade';
    for (let l = 0; l < 3; l++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < 3; c++) {
        const td = document.createElement('td');
        td.className = (l + c) % 2 ? 'escura' : 'clara';
        td.textContent = this.simbolo(this.tab[l * 3 + c]);
        tr.appendChild(td);
      }
      g.appendChild(tr);
    }
    t.innerHTML = ''; t.appendChild(g);
  },
  jogadaCPU() {
    if (this.fim) return;
    let best = -1, bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (this.tab[i]) continue;
      this.tab[i] = 2;
      const s = this.minimax(this.tab, 1);
      this.tab[i] = 0;
      if (s > bestScore) { bestScore = s; best = i; }
    }
    this.tab[best] = 2; Jogo.clique();
    this.vez = 1;
    const w = this.vencedor(this.tab);
    if (w === 2) { this.fim = true; Jogo.estado('CPU venceu.'); Jogo.vitoria(); this.desenharFim(); return; }
    if (w === 0) { this.fim = true; Jogo.estado('Empate.'); this.desenharFim(); return; }
    this.desenhar();
  },
  minimax(tb, jogador) {
    const w = this.vencedor(tb);
    if (w === 2) return 10;
    if (w === 1) return -10;
    if (w === 0) return 0;
    let m = jogador === 2 ? -Infinity : Infinity;
    for (let i = 0; i < 9; i++) {
      if (tb[i]) continue;
      tb[i] = jogador;
      const s = this.minimax(tb, jogador === 1 ? 2 : 1);
      tb[i] = 0;
      m = jogador === 2 ? Math.max(m, s) : Math.min(m, s);
    }
    return m;
  }
};

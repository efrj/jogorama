/* Reversi 8x8: flanqueia e vira. 2P + CPU gulosa. */
const Reversi = {
  id: 'reversi', nome: 'Reversi',
  tab: [], vez: 1, modo: 'cpu', fim: false,
  DIRS: [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.tab = Array.from({ length: 8 }, () => Array(8).fill(0));
    this.tab[3][3] = 2; this.tab[3][4] = 1; this.tab[4][3] = 1; this.tab[4][4] = 2;
    this.vez = 1; this.fim = false;
    Jogo.controles(`
      <select id="rModo">
        <option value="cpu">Você (●) vs CPU (○)</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="rNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras:</b> jogue numa casa vazia que flanqueie peças adversárias em linha; todas as flanqueadas viram suas. Sem jogada, passa a vez. Mais peças no fim vence.');
    Jogo.el('rModo').value = this.modo;
    Jogo.el('rModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('rNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  dentro(l, c) { return l >= 0 && l < 8 && c >= 0 && c < 8; },
  vira(l, c, jog) {
    if (this.tab[l][c] !== 0) return [];
    const adv = jog === 1 ? 2 : 1;
    const todas = [];
    for (const [dl, dc] of this.DIRS) {
      const linha = [];
      let i = l + dl, j = c + dc;
      while (this.dentro(i, j) && this.tab[i][j] === adv) { linha.push([i, j]); i += dl; j += dc; }
      if (linha.length && this.dentro(i, j) && this.tab[i][j] === jog) todas.push(...linha);
    }
    return todas;
  },
  jogadas(jog) {
    const out = [];
    for (let l = 0; l < 8; l++) for (let c = 0; c < 8; c++) {
      if (this.tab[l][c] === 0 && this.vira(l, c, jog).length) out.push([l, c]);
    }
    return out;
  },
  desenhar() {
    const validas = new Set(this.jogadas(this.vez).map(p => p.join(',')));
    const t = Jogo.el('tabuleiro');
    const g = document.createElement('table'); g.className = 'grade';
    for (let l = 0; l < 8; l++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < 8; c++) {
        const td = document.createElement('td');
        td.className = (l + c) % 2 ? 'escura' : 'clara';
        td.textContent = this.tab[l][c] === 1 ? '●' : this.tab[l][c] === 2 ? '○' : '';
        if (validas.has(l + ',' + c) && !(this.modo === 'cpu' && this.vez === 2)) td.classList.add('destino');
        td.onclick = () => this.clicar(l, c);
        tr.appendChild(td);
      }
      g.appendChild(tr);
    }
    t.innerHTML = ''; t.appendChild(g);
    const a = this.contar(1), b = this.contar(2);
    if (!this.fim) {
      const quem = this.modo === 'cpu' ? (this.vez === 1 ? 'Sua vez (●)' : 'Vez da CPU (○)…') : 'Vez de ' + (this.vez === 1 ? '●' : '○');
      Jogo.estado(quem + ' — ●' + a + ' × ○' + b);
      if (this.modo === 'cpu' && this.vez === 2) setTimeout(() => this.jogadaCPU(), 450);
    } else {
      Jogo.estado('Fim: ●' + a + ' × ○' + b + '. ' + (a > b ? '● venceu!' : b > a ? '○ venceu!' : 'Empate.'));
    }
  },
  contar(j) { return this.tab.flat().filter(v => v === j).length; },
  clicar(l, c) {
    if (this.fim) return;
    if (this.modo === 'cpu' && this.vez === 2) return;
    const v = this.vira(l, c, this.vez);
    if (!v.length) return;
    this.aplicar(l, c, this.vez, v);
  },
  aplicar(l, c, jog, v) {
    this.tab[l][c] = jog;
    for (const [i, j] of v) this.tab[i][j] = jog;
    Jogo.clique();
    this.proxima();
  },
  proxima() {
    let prox = Jogo.adversario(this.vez);
    if (this.jogadas(prox).length) { this.vez = prox; this.desenhar(); return; }
    if (this.jogadas(this.vez).length) { Jogo.estado('Adversário sem jogada. Jogue de novo.'); this.desenhar(); return; }
    this.fim = true; Jogo.vitoria(); this.desenhar();
  },
  jogadaCPU() {
    if (this.fim) return;
    const ops = this.jogadas(2);
    if (!ops.length) { this.proxima(); return; }
    let best = ops[0], bn = -1;
    for (const [l, c] of ops) {
      const n = this.vira(l, c, 2).length + ((l === 0 || l === 7) && (c === 0 || c === 7) ? 10 : 0);
      if (n > bn) { bn = n; best = [l, c]; }
    }
    this.aplicar(best[0], best[1], 2, this.vira(best[0], best[1], 2));
  }
};

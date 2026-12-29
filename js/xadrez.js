/* Xadrez básico: movimento completo das peças, xeque/xeque-mate/afogado.
   Simplificações documentadas: sem roque, sem en passant, promoção sempre a dama. */
const Xadrez = {
  id: 'xadrez', nome: 'Xadrez',
  tab: [], vez: 'b', modo: 'cpu', sel: null, fim: false,
  PECAS: { r: '♜', n: '♞', b: '♝', q: '♛', k: '♚', p: '♟', R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔', P: '♙' },
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    const base = ['r','n','b','q','k','b','n','r'];
    this.tab = [];
    this.tab[0] = base.slice();
    this.tab[1] = Array(8).fill('p');
    for (let l = 2; l < 6; l++) this.tab[l] = Array(8).fill('');
    this.tab[6] = Array(8).fill('P');
    this.tab[7] = base.map(x => x.toUpperCase());
    this.vez = 'b'; this.sel = null; this.fim = false;
    Jogo.controles(`
      <select id="xModo">
        <option value="cpu">Você (brancas) vs CPU</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="xNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras:</b> brancas começam. Vale xeque, xeque-mate e afogado. <span class="pequeno">Sem roque e sem en passant; peão promove a dama.</span>');
    Jogo.el('xModo').value = this.modo;
    Jogo.el('xModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('xNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  cor(p) { return !p ? '' : p === p.toUpperCase() ? 'b' : 'p'; },
  dentro(l, c) { return l >= 0 && l < 8 && c >= 0 && c < 8; },
  rei(cor, tab) {
    tab = tab || this.tab;
    const alvo = cor === 'b' ? 'K' : 'k';
    for (let l = 0; l < 8; l++) for (let c = 0; c < 8; c++) if (tab[l][c] === alvo) return [l, c];
    return null;
  },
  atacada(l, c, por, tab) {
    tab = tab || this.tab;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const p = tab[i][j];
      if (!p || this.cor(p) !== por) continue;
      if (this.alcanca(i, j, l, c, tab)) return true;
    }
    return false;
  },
  alcanca(l, c, tl, tc, tab) {
    const p = tab[l][c].toLowerCase();
    const dl = tl - l, dc = tc - c;
    if (p === 'p') {
      const dir = this.cor(tab[l][c]) === 'b' ? -1 : 1;
      return dl === dir && Math.abs(dc) === 1;
    }
    if (p === 'n') return [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].some(([a,b]) => l+a===tl && c+b===tc);
    if (p === 'k') return Math.abs(dl) <= 1 && Math.abs(dc) <= 1 && (dl || dc);
    const diag = Math.abs(dl) === Math.abs(dc) && dl !== 0;
    const reto = (dl === 0) !== (dc === 0);
    if (p === 'b' && !diag) return false;
    if (p === 'r' && !reto) return false;
    if ((p === 'q') && !(diag || reto)) return false;
    if (p === 'b' || p === 'r' || p === 'q') {
      const sl = Math.sign(dl), sc = Math.sign(dc);
      let i = l + sl, j = c + sc;
      while (i !== tl || j !== tc) {
        if (!this.dentro(i, j) || tab[i][j]) return false;
        i += sl; j += sc;
      }
      return true;
    }
    return false;
  },
  pseudo(l, c, tab) {
    tab = tab || this.tab;
    const p = tab[l][c]; if (!p) return [];
    const cor = this.cor(p); const t = p.toLowerCase(); const out = [];
    const empurra = (nl, nc, capturaOk = true) => {
      if (!this.dentro(nl, nc)) return false;
      const d = tab[nl][nc];
      if (!d) { out.push([nl, nc]); return true; }
      if (this.cor(d) !== cor && capturaOk) out.push([nl, nc]);
      return false;
    };
    if (t === 'p') {
      const dir = cor === 'b' ? -1 : 1;
      if (this.dentro(l + dir, c) && !tab[l + dir][c]) {
        out.push([l + dir, c]);
        const base = cor === 'b' ? 6 : 1;
        if (l === base && !tab[l + 2 * dir][c]) out.push([l + 2 * dir, c]);
      }
      for (const dc of [-1, 1]) {
        const nl = l + dir, nc = c + dc;
        if (this.dentro(nl, nc) && tab[nl][nc] && this.cor(tab[nl][nc]) !== cor) out.push([nl, nc]);
      }
    } else if (t === 'n' || t === 'k') {
      const saltos = t === 'n' ? [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]] : [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for (const [a, b] of saltos) empurra(l + a, c + b);
    } else {
      const dirs = t === 'b' ? [[1,1],[1,-1],[-1,1],[-1,-1]] : t === 'r' ? [[1,0],[-1,0],[0,1],[0,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      for (const [a, b] of dirs) {
        let i = l + a, j = c + b;
        while (this.dentro(i, j)) {
          const d = tab[i][j];
          if (!d) out.push([i, j]);
          else { if (this.cor(d) !== cor) out.push([i, j]); break; }
          i += a; j += b;
        }
      }
    }
    return out;
  },
  legais(cor) {
    const out = [];
    for (let l = 0; l < 8; l++) for (let c = 0; c < 8; c++) {
      const p = this.tab[l][c];
      if (!p || this.cor(p) !== cor) continue;
      for (const [tl, tc] of this.pseudo(l, c)) {
        const copia = this.tab.map(r => r.slice());
        copia[tl][tc] = copia[l][c]; copia[l][c] = '';
        if (copia[tl][tc].toLowerCase() === 'p' && (tl === 0 || tl === 7)) copia[tl][tc] = cor === 'b' ? 'Q' : 'q';
        const k = this.rei(cor, copia);
        const adv = cor === 'b' ? 'p' : 'b';
        if (k && !this.atacada(k[0], k[1], adv, copia)) out.push({ de: [l, c], para: [tl, tc] });
      }
    }
    return out;
  },
  desenhar(dests = []) {
    const t = Jogo.el('tabuleiro');
    const g = document.createElement('table'); g.className = 'grade';
    const ds = new Set(dests.map(d => d.para.join(',')));
    for (let l = 0; l < 8; l++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < 8; c++) {
        const td = document.createElement('td');
        td.className = (l + c) % 2 ? 'escura' : 'clara';
        td.textContent = this.PECAS[this.tab[l][c]] || '';
        if (this.sel && this.sel[0] === l && this.sel[1] === c) td.classList.add('selecionada');
        if (ds.has(l + ',' + c)) td.classList.add('destino');
        td.onclick = () => this.clicar(l, c);
        tr.appendChild(td);
      }
      g.appendChild(tr);
    }
    t.innerHTML = ''; t.appendChild(g);
    if (!this.fim) {
      const xeque = this.emXeque(this.vez) ? ' (xeque!)' : '';
      Jogo.estado((this.modo === 'cpu' ? (this.vez === 'b' ? 'Sua vez' : 'Vez da CPU…') : (this.vez === 'b' ? 'Vez das brancas' : 'Vez das pretas')) + xeque);
      if (this.modo === 'cpu' && this.vez === 'p') setTimeout(() => this.jogadaCPU(), 400);
    }
  },
  emXeque(cor) {
    const k = this.rei(cor);
    if (!k) return false;
    return this.atacada(k[0], k[1], cor === 'b' ? 'p' : 'b');
  },
  clicar(l, c) {
    if (this.fim) return;
    if (this.modo === 'cpu' && this.vez === 'p') return;
    const legais = this.legais(this.vez);
    if (!legais.length) { this.encerrar(); return; }
    if (this.sel) {
      const mv = legais.find(m => m.de[0] === this.sel[0] && m.de[1] === this.sel[1] && m.para[0] === l && m.para[1] === c);
      if (mv) { this.aplicar(mv); return; }
    }
    if (this.tab[l][c] && this.cor(this.tab[l][c]) === this.vez) {
      this.sel = [l, c]; Jogo.clique();
      this.desenhar(legais.filter(m => m.de[0] === l && m.de[1] === c));
    } else { this.sel = null; this.desenhar(); }
  },
  aplicar(mv) {
    const [l, c] = mv.de; const [tl, tc] = mv.para;
    this.tab[tl][tc] = this.tab[l][c]; this.tab[l][c] = '';
    if (this.tab[tl][tc].toLowerCase() === 'p' && (tl === 0 || tl === 7)) {
      const cor = this.vez;
      this.tab[tl][tc] = cor === 'b' ? 'Q' : 'q';
    }
    this.sel = null; Jogo.clique();
    this.vez = this.vez === 'b' ? 'p' : 'b';
    const prox = this.legais(this.vez);
    if (!prox.length) { this.encerrar(); return; }
    this.desenhar();
  },
  jogadaCPU() {
    if (this.fim) return;
    const movs = this.legais('p');
    if (!movs.length) { this.encerrar(); return; }
    // prefere captura de maior valor
    const val = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    movs.sort(() => Math.random() - 0.5);
    let best = movs[0], bi = -1;
    for (const m of movs) {
      const alvo = this.tab[m.para[0]][m.para[1]];
      const s = alvo ? val[alvo.toLowerCase()] : 0;
      if (s > bi) { bi = s; best = m; }
    }
    this.aplicar(best);
  },
  encerrar() {
    this.fim = true;
    if (this.emXeque(this.vez)) {
      const v = this.vez === 'b' ? 'pretas' : 'brancas';
      Jogo.estado('Xeque-mate! ' + v + ' venceram.');
    } else Jogo.estado('Afogado. Empate.');
    Jogo.vitoria(); this.desenhar();
  }
};

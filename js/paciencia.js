/* Paciência Klondike: compra 1/3, clique para selecionar e mover. */
const Paciencia = {
  id: 'paciencia', nome: 'Paciência (Klondike)',
  estoque: [], descarte: [], fund: [[], [], [], []], col: [],
  sel: null, compraN: 1, fim: false, movimentos: 0,
  NAIPES: ['♠', '♥', '♦', '♣'],
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    let bar = [];
    for (const n of this.NAIPES) for (let v = 1; v <= 13; v++) bar.push({ n, v, aberta: false });
    for (let i = bar.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bar[i], bar[j]] = [bar[j], bar[i]];
    }
    this.col = [[], [], [], [], [], [], []];
    for (let c = 0; c < 7; c++) for (let k = 0; k <= c; k++) {
      const carta = bar.pop();
      carta.aberta = k === c;
      this.col[c].push(carta);
    }
    this.estoque = bar; this.descarte = [];
    this.fund = [[], [], [], []];
    this.sel = null; this.fim = false; this.movimentos = 0;
    Jogo.controles(`
      <select id="pCompra">
        <option value="1">Comprar 1</option>
        <option value="3">Comprar 3</option>
      </select>
      <button id="pNovo" type="button">Novo jogo</button>
      <span id="pInfo"></span>`);
    Jogo.regras('<b>Regras:</b> monte as fundações do Ás ao Rei por naipe. Nas colunas, alterne cores em ordem decrescente e só Rei vai para casa vazia. Clique no estoque para comprar; clique numa carta e depois no destino para mover. Clique no estoque vazio para reciclar o descarte.');
    Jogo.el('pCompra').value = String(this.compraN || 1);
    Jogo.el('pCompra').onchange = (e) => { this.compraN = Number(e.target.value); this.montar(); };
    Jogo.el('pNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  rot(c) { return c.v === 1 ? 'A' : c.v === 11 ? 'J' : c.v === 12 ? 'Q' : c.v === 13 ? 'K' : c.v; },
  cor(c) { return c.n === '♥' || c.n === '♦' ? 'vermelha' : 'preta'; },
  cartaHTML(c, extra = '', idx = '') {
    if (!c.aberta) return '<button type="button" class="carta verso" data-k="' + idx + '">🂠</button>';
    return '<button type="button" class="carta ' + this.cor(c) + extra + '" data-k="' + idx + '">' + this.rot(c) + c.n + '</button>';
  },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    const topo = this.descarte.slice(-3);
    let html = '<div class="fileira">';
    html += '<div class="monte"><b>Estoque (' + this.estoque.length + ')</b><br><button type="button" class="carta verso" id="pStock">↻</button></div>';
    html += '<div class="monte"><b>Descarte</b><br>' + (topo.length ? topo.map((c, i) => this.cartaHTML(c, this.selEq({ de: 'descarte', i: this.descarte.length - topo.length + i }) ? ' selecionada' : '', 'W' + (this.descarte.length - topo.length + i))).join('') : '<span class="pequeno">vazio</span>') + '</div>';
    html += '<div class="monte"><b>Fundações</b><br>' + this.fund.map((f, i) => {
      const c = f[f.length - 1];
      return '<button type="button" class="carta ' + (c ? this.cor(c) : '') + '" data-f="' + i + '">' + (c ? this.rot(c) + c.n : 'A…') + '</button>';
    }).join('') + '</div></div>';
    html += '<div class="fileira">';
    this.col.forEach((pilha, ci) => {
      html += '<div class="monte"><b>C' + (ci + 1) + '</b><br>';
      pilha.forEach((c, i) => {
        html += this.cartaHTML(c, this.selEq({ de: 'col', c: ci, i }) ? ' selecionada' : '', 'C' + ci + ':' + i);
      });
      html += '<br><button type="button" data-dest-col="' + ci + '">← mover p/ cá</button></div>';
    });
    html += '</div>';
    t.innerHTML = html;
    const st = Jogo.el('pStock'); if (st) st.onclick = () => this.comprar();
    t.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.clicarCarta(b.getAttribute('data-k')));
    t.querySelectorAll('[data-f]').forEach(b => b.onclick = () => this.clicarFund(Number(b.getAttribute('data-f'))));
    t.querySelectorAll('[data-dest-col]').forEach(b => b.onclick = () => this.clicarCol(Number(b.getAttribute('data-dest-col'))));
    const info = Jogo.el('pInfo');
    if (info) info.textContent = 'Movimentos: ' + this.movimentos;
    if (!this.fim) {
      if (this.fund.every(f => f.length === 13)) {
        this.fim = true;
        Jogo.estado('Você venceu a Paciência em ' + this.movimentos + ' movimentos!');
        Jogo.vitoria();
      } else Jogo.estado('Monte as 4 fundações do Ás ao Rei.');
    }
  },
  selEq(s) {
    if (!this.sel) return false;
    return JSON.stringify(this.sel) === JSON.stringify(s);
  },
  comprar() {
    if (this.fim) return;
    if (this.estoque.length) {
      for (let k = 0; k < this.compraN && this.estoque.length; k++) {
        const c = this.estoque.pop();
        c.aberta = true;
        this.descarte.push(c);
      }
      this.movimentos++;
      Jogo.clique();
    } else if (this.descarte.length) {
      while (this.descarte.length) {
        const c = this.descarte.pop();
        c.aberta = false;
        this.estoque.push(c);
      }
      Jogo.clique();
    }
    this.sel = null; this.desenhar();
  },
  origemCartas() {
    if (!this.sel) return null;
    if (this.sel.de === 'descarte') return [this.descarte[this.sel.i]];
    if (this.sel.de === 'fund') return [this.fund[this.sel.f][this.fund[this.sel.f].length - 1]];
    if (this.sel.de === 'col') return this.col[this.sel.c].slice(this.sel.i);
    return null;
  },
  podeColuna(cards, ci) {
    const pilha = this.col[ci];
    const base = cards[0];
    if (!base.aberta) return false;
    if (!pilha.length) return base.v === 13;
    const topo = pilha[pilha.length - 1];
    return topo.aberta && this.cor(topo) !== this.cor(base) && topo.v === base.v + 1;
  },
  podeFund(carta, fi) {
    const f = this.fund[fi];
    if (!f.length) return carta.v === 1;
    const topo = f[f.length - 1];
    return topo.n === carta.n && carta.v === topo.v + 1;
  },
  removerOrigem() {
    const s = this.sel;
    if (s.de === 'descarte') this.descarte.splice(s.i, 1);
    else if (s.de === 'fund') this.fund[s.f].pop();
    else if (s.de === 'col') {
      this.col[s.c].splice(s.i);
      const p = this.col[s.c];
      if (p.length && !p[p.length - 1].aberta) p[p.length - 1].aberta = true;
    }
  },
  clicarCarta(k) {
    if (this.fim) return;
    if (k[0] === 'W') {
      const i = Number(k.slice(1));
      const c = this.descarte[i];
      if (!c || !c.aberta) return;
      // só a do topo do descarte pode mover
      if (i !== this.descarte.length - 1) return;
      this.sel = this.selEq({ de: 'descarte', i }) ? null : { de: 'descarte', i };
      Jogo.clique(); this.desenhar();
      return;
    }
    if (k[0] === 'C') {
      const [ci, i] = k.slice(1).split(':').map(Number);
      const c = this.col[ci][i];
      if (!c || !c.aberta) return;
      // sequência válida a partir daqui?
      const seq = this.col[ci].slice(i);
      for (let j = 1; j < seq.length; j++) {
        if (!seq[j].aberta || this.cor(seq[j - 1]) === this.cor(seq[j]) || seq[j - 1].v !== seq[j].v + 1) return;
      }
      this.sel = this.selEq({ de: 'col', c: ci, i }) ? null : { de: 'col', c: ci, i };
      Jogo.clique(); this.desenhar();
    }
  },
  clicarFund(fi) {
    if (this.fim || !this.sel) return;
    const cards = this.origemCartas();
    if (!cards || cards.length !== 1) { Jogo.estado('Só 1 carta por vez na fundação.'); return; }
    if (!this.podeFund(cards[0], fi)) { Jogo.estado('Fundação não aceita essa carta.'); return; }
    if (this.sel.de === 'fund' && this.sel.f === fi) { this.sel = null; this.desenhar(); return; }
    this.removerOrigem();
    this.fund[fi].push(cards[0]);
    this.sel = null; this.movimentos++;
    Jogo.clique(); this.desenhar();
  },
  clicarCol(ci) {
    if (this.fim || !this.sel) return;
    const cards = this.origemCartas();
    if (!cards || !cards.length) return;
    if (this.sel.de === 'col' && this.sel.c === ci) { this.sel = null; this.desenhar(); return; }
    if (!this.podeColuna(cards, ci)) { Jogo.estado('A coluna não aceita essa sequência.'); return; }
    this.removerOrigem();
    this.col[ci].push(...cards);
    this.sel = null; this.movimentos++;
    Jogo.clique(); this.desenhar();
  }
};

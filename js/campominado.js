/* Campo Minado: 3 níveis, primeiro clique sempre seguro. Solo. */
const CampoMinado = {
  id: 'campominado', nome: 'Campo Minado',
  NIVEIS: {
    ini: { nome: 'Iniciante', l: 9, c: 9, m: 10 },
    med: { nome: 'Intermediário', l: 16, c: 16, m: 40 },
    ava: { nome: 'Avançado', l: 16, c: 30, m: 99 }
  },
  nivel: 'ini', tab: [], minas: 10,
  abertas: 0, marcadas: 0, minado: false, fim: '',
  seg: 0, timer: null, bandeira: false,

  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    clearInterval(this.timer); this.timer = null;
    const N = this.NIVEIS[this.nivel];
    this.tab = Array.from({ length: N.l }, () =>
      Array.from({ length: N.c }, () => ({ mina: false, aberta: false, marcada: false, viz: 0 })));
    this.minas = N.m;
    this.abertas = 0; this.marcadas = 0;
    this.minado = false; this.fim = ''; this.seg = 0;
    Jogo.controles(`
      <select id="cNiv">
        <option value="ini">Iniciante 9x9 · 10 minas</option>
        <option value="med">Intermediário 16x16 · 40 minas</option>
        <option value="ava">Avançado 16x30 · 99 minas</option>
      </select>
      <button id="cModo" type="button">Modo: revelar</button>
      <button id="cNovo" type="button">Novo jogo</button>
      <span id="cInfo"></span>`);
    Jogo.regras('<b>Regras:</b> clique para abrir uma casa; o número indica quantas minas há ao redor. Botão direito ou “Modo: marcar” põe/tirar bandeira (🚩). O primeiro clique nunca explode. Abra todas as casas seguras para vencer.');
    Jogo.el('cNiv').value = this.nivel;
    Jogo.el('cNiv').onchange = (e) => { this.nivel = e.target.value; this.montar(); };
    Jogo.el('cModo').onclick = (e) => {
      this.bandeira = !this.bandeira;
      e.target.textContent = 'Modo: ' + (this.bandeira ? 'marcar' : 'revelar');
    };
    Jogo.el('cNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },

  parar() {
    clearInterval(this.timer);
    this.timer = null;
  },

  dentro(l, c) {
    const N = this.NIVEIS[this.nivel];
    return l >= 0 && l < N.l && c >= 0 && c < N.c;
  },

  plantar(sl, sc) {
    const N = this.NIVEIS[this.nivel];
    let resto = N.m;
    while (resto > 0) {
      const l = Math.floor(Math.random() * N.l);
      const c = Math.floor(Math.random() * N.c);
      if ((l === sl && c === sc) || this.tab[l][c].mina) continue;
      this.tab[l][c].mina = true;
      resto--;
    }
    this.calcViz();
  },

  calcViz() {
    const N = this.NIVEIS[this.nivel];
    for (let l = 0; l < N.l; l++) for (let c = 0; c < N.c; c++) {
      let n = 0;
      for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {
        if ((!dl && !dc) || !this.dentro(l + dl, c + dc)) continue;
        if (this.tab[l + dl][c + dc].mina) n++;
      }
      this.tab[l][c].viz = n;
    }
  },

  revelar(l, c) {
    if (this.fim || this.tab[l][c].aberta || this.tab[l][c].marcada) return;
    if (!this.minado) {
      this.plantar(l, c);
      this.minado = true;
      this.timer = setInterval(() => {
        this.seg++;
        const info = Jogo.el('cInfo');
        if (info) info.textContent = this.info();
      }, 1000);
    }
    const casa = this.tab[l][c];
    if (casa.mina) {
      casa.aberta = true;
      this.fim = 'perdeu';
      clearInterval(this.timer); this.timer = null;
      Jogo.estado('Explodiu! Tente de novo.');
      this.desenhar();
      return;
    }
    // abertura em cascata das casas com zero vizinhos
    const pilha = [[l, c]];
    while (pilha.length) {
      const [i, j] = pilha.pop();
      const c2 = this.tab[i][j];
      if (c2.aberta || c2.marcada) continue;
      c2.aberta = true; c2.marcada = false;
      this.abertas++;
      if (c2.viz === 0 && !c2.mina) {
        for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {
          if ((!dl && !dc) || !this.dentro(i + dl, j + dc)) continue;
          if (!this.tab[i + dl][j + dc].aberta) pilha.push([i + dl, j + dc]);
        }
      }
    }
    Jogo.clique();
    const N = this.NIVEIS[this.nivel];
    if (this.abertas === N.l * N.c - N.m) {
      this.fim = 'ganhou';
      clearInterval(this.timer); this.timer = null;
      Jogo.estado('Você limpou o campo em ' + this.seg + 's!');
      Jogo.vitoria();
    }
    this.desenhar();
  },

  marcar(l, c) {
    if (this.fim || this.tab[l][c].aberta) return;
    const casa = this.tab[l][c];
    casa.marcada = !casa.marcada;
    this.marcadas += casa.marcada ? 1 : -1;
    Jogo.clique();
    this.desenhar();
  },

  info() {
    return 'Minas: ' + (this.minas - this.marcadas) + ' · Tempo: ' + this.seg + 's';
  },

  desenhar() {
    const N = this.NIVEIS[this.nivel];
    const t = Jogo.el('tabuleiro');
    const g = document.createElement('table');
    g.className = 'grade';
    for (let l = 0; l < N.l; l++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < N.c; c++) {
        const casa = this.tab[l][c];
        const td = document.createElement('td');
        td.className = (l + c) % 2 ? 'escura' : 'clara';
        if (casa.aberta) {
          td.textContent = casa.mina ? '💥' : (casa.viz || '');
        } else if (this.fim === 'perdeu' && casa.mina) {
          td.textContent = '✸';
        } else {
          td.textContent = casa.marcada ? (this.fim === 'perdeu' && !casa.mina ? '❌' : '🚩') : '';
        }
        td.onclick = () => (this.bandeira ? this.marcar(l, c) : this.revelar(l, c));
        td.oncontextmenu = (e) => { e.preventDefault(); this.marcar(l, c); };
        tr.appendChild(td);
      }
      g.appendChild(tr);
    }
    t.innerHTML = ''; t.appendChild(g);
    const info = Jogo.el('cInfo');
    if (info) info.textContent = this.info();
    if (!this.fim) Jogo.estado('Abra as casas seguras. ' + this.info() + '.');
  }
};

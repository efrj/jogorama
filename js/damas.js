/* Damas 8x8: captura obrigatória, dama anda 1 casa. 2P + CPU. */
const Damas = {
  id: 'damas', nome: 'Damas',
  tab: [], vez: 1, modo: 'cpu', sel: null, fim: false,
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.tab = [];
    for (let l = 0; l < 8; l++) {
      this.tab[l] = [];
      for (let c = 0; c < 8; c++) {
        let v = 0;
        if ((l + c) % 2 === 1) {
          if (l < 3) v = 2; else if (l > 4) v = 1;
        }
        this.tab[l][c] = v;
      }
    }
    this.vez = 1; this.sel = null; this.fim = false;
    Jogo.controles(`
      <select id="dModo">
        <option value="cpu">Você (brancas) vs CPU</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="dNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras:</b> brancas (●) começam. Peão anda 1 diagonal à frente; dama (♛) anda 1 diagonal em qualquer direção. Captura é obrigatória e pode encadear. Sem peça = derrota.');
    Jogo.el('dModo').value = this.modo;
    Jogo.el('dModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('dNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  peca(v) {
    if (v === 1) return '●'; if (v === 2) return '○';
    if (v === 3) return '♛'; if (v === 4) return '♕';
    return '';
  },
  dono(v) { return v === 1 || v === 3 ? 1 : v === 2 || v === 4 ? 2 : 0; },
  ehDama(v) { return v === 3 || v === 4; },
  dentro(l, c) { return l >= 0 && l < 8 && c >= 0 && c < 8; },
  capturasDe(l, c) {
    const v = this.tab[l][c]; const jog = this.dono(v); const out = [];
    if (!jog) return out;
    const dirs = this.ehDama(v) ? [[1,1],[1,-1],[-1,1],[-1,-1]] : (jog === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]]);
    for (const [dl, dc] of dirs) {
      const ml = l + dl, mc = c + dc, dl2 = l + 2 * dl, dc2 = c + 2 * dc;
      if (this.dentro(dl2, dc2) && this.dono(this.tab[ml][mc]) === Jogo.adversario(jog) && this.tab[dl2][dc2] === 0) {
        // destino precisa ser casa escura
        if ((dl2 + dc2) % 2 === 1) out.push({ de: [l, c], para: [dl2, dc2], come: [ml, mc] });
      }
    }
    return out;
  },
  todasCapturas(jog) {
    const out = [];
    for (let l = 0; l < 8; l++) for (let c = 0; c < 8; c++)
      if (this.dono(this.tab[l][c]) === jog) out.push(...this.capturasDe(l, c));
    return out;
  },
  passosDe(l, c) {
    const v = this.tab[l][c]; const jog = this.dono(v); const out = [];
    if (!jog) return out;
    const dirs = this.ehDama(v) ? [[1,1],[1,-1],[-1,1],[-1,-1]] : (jog === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]]);
    for (const [dl, dc] of dirs) {
      const nl = l + dl, nc = c + dc;
      if (this.dentro(nl, nc) && this.tab[nl][nc] === 0 && (nl + nc) % 2 === 1) out.push({ de: [l, c], para: [nl, nc], come: null });
    }
    return out;
  },
  movimentos(jog) {
    const cap = this.todasCapturas(jog);
    if (cap.length) return cap;
    const out = [];
    for (let l = 0; l < 8; l++) for (let c = 0; c < 8; c++)
      if (this.dono(this.tab[l][c]) === jog) out.push(...this.passosDe(l, c));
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
        td.textContent = this.peca(this.tab[l][c]);
        if (this.sel && this.sel[0] === l && this.sel[1] === c) td.classList.add('selecionada');
        if (ds.has(l + ',' + c)) td.classList.add('destino');
        td.onclick = () => this.clicar(l, c);
        tr.appendChild(td);
      }
      g.appendChild(tr);
    }
    t.innerHTML = ''; t.appendChild(g);
    if (!this.fim) {
      const quem = this.modo === 'cpu' ? (this.vez === 1 ? 'Sua vez (●)' : 'Vez da CPU (○)…') : 'Vez de ' + (this.vez === 1 ? 'brancas (●)' : 'pretas (○)');
      Jogo.estado(quemo(quem));
      function quemo(x) { return x; }
      if (this.modo === 'cpu' && this.vez === 2) setTimeout(() => this.jogadaCPU(), 400);
    }
  },
  clicar(l, c) {
    if (this.fim) return;
    if (this.modo === 'cpu' && this.vez === 2) return;
    const movs = this.movimentos(this.vez);
    if (!movs.length) { this.encerrar(); return; }
    if (this.sel) {
      const mv = movs.find(m => m.de[0] === this.sel[0] && m.de[1] === this.sel[1] && m.para[0] === l && m.para[1] === c);
      if (mv) { this.aplicar(mv); return; }
    }
    if (this.dono(this.tab[l][c]) === this.vez) {
      this.sel = [l, c]; Jogo.clique();
      this.desenhar(movs.filter(m => m.de[0] === l && m.de[1] === c));
    } else { this.sel = null; this.desenhar(); }
  },
  aplicar(mv) {
    const [l, c] = mv.de; const [pl, pc] = mv.para;
    this.tab[pl][pc] = this.tab[l][c]; this.tab[l][c] = 0;
    if (mv.come) this.tab[mv.come[0]][mv.come[1]] = 0;
    const v = this.tab[pl][pc];
    if (v === 1 && pl === 0) this.tab[pl][pc] = 3;
    if (v === 2 && pl === 7) this.tab[pl][pc] = 4;
    Jogo.clique();
    if (mv.come) {
      const cont = this.capturasDe(pl, pc);
      if (cont.length) {
        this.sel = [pl, pc];
        // fora do modo CPU encadeia na mesma vez; na CPU resolve de uma vez
        if (!(this.modo === 'cpu' && this.vez === 2)) { this.desenhar(cont); return; }
        let atual = cont[0];
        while (true) {
          this.tab[atual.para[0]][atual.para[1]] = this.tab[atual.de[0]][atual.de[1]];
          this.tab[atual.de[0]][atual.de[1]] = 0;
          this.tab[atual.come[0]][atual.come[1]] = 0;
          const nv = this.tab[atual.para[0]][atual.para[1]];
          if (nv === 2 && atual.para[0] === 7) this.tab[atual.para[0]][atual.para[1]] = 4;
          const mais = this.capturasDe(atual.para[0], atual.para[1]);
          if (!mais.length) break;
          atual = mais[0];
        }
      }
    }
    this.sel = null;
    this.vez = Jogo.adversario(this.vez);
    const prox = this.movimentos(this.vez);
    const minhas = this.contar(this.vez);
    const adv = this.contar(Jogo.adversario(this.vez));
    if (!prox.length || !minhas || !adv) { this.encerrar(); return; }
    this.desenhar();
  },
  contar(jog) {
    let n = 0;
    for (let l = 0; l < 8; l++) for (let c = 0; c < 8; c++) if (this.dono(this.tab[l][c]) === jog) n++;
    return n;
  },
  jogadaCPU() {
    if (this.fim) return;
    const movs = this.movimentos(2);
    if (!movs.length) { this.encerrar(); return; }
    const cap = movs.filter(m => m.come);
    const mv = (cap.length ? cap : movs)[Math.floor(Math.random() * (cap.length ? cap.length : movs.length))];
    this.sel = mv.de;
    this.aplicar(mv);
  },
  encerrar() {
    this.fim = true;
    const a = this.contar(1), b = this.contar(2);
    let msg;
    if (a > b) msg = this.modo === 'cpu' ? 'Você venceu!' : 'Brancas venceram!';
    else if (b > a) msg = this.modo === 'cpu' ? 'CPU venceu.' : 'Pretas venceram!';
    else msg = 'Empate.';
    Jogo.estado(msg); Jogo.vitoria(); this.desenhar();
  }
};

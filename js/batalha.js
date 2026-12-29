/* Batalha Naval 10x10: você posiciona aleatório + joga contra CPU. */
const Batalha = {
  id: 'batalha', nome: 'Batalha Naval',
  eu: [], cpu: [], meusTiros: [], cpuTiros: [], fim: false, vez: 1,
  NAVIOS: [5, 4, 3, 3, 2],
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.eu = this.gerar(); this.cpu = this.gerar();
    this.meusTiros = []; this.cpuTiros = []; this.fim = false; this.vez = 1;
    Jogo.controles(`<button id="bNovo" type="button">Nova partida (reposiciona)</button>`);
    Jogo.regras('<b>Regras:</b> frota de 5 navios (5,4,3,3,2). Clique numa casa inimiga para atirar; acertou, jogue de novo. Vence quem afundar a frota adversária primeiro. Seu campo é mostrado à esquerda.');
    Jogo.el('bNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  gerar() {
    const tab = Array.from({ length: 10 }, () => Array(10).fill(0));
    for (const tam of this.NAVIOS) {
      while (true) {
        const h = Math.random() < 0.5;
        const l = Math.floor(Math.random() * 10), c = Math.floor(Math.random() * 10);
        const cells = [];
        for (let k = 0; k < tam; k++) {
          const nl = h ? l : l + k, nc = h ? c + k : c;
          if (nl > 9 || nc > 9 || tab[nl][nc]) { cells.length = 0; break; }
          cells.push([nl, nc]);
        }
        if (!cells.length) continue;
        // sem encostar em outro navio
        let ok = true;
        for (const [nl, nc] of cells) {
          for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) {
            const i = nl + a, j = nc + b;
            if (i < 0 || i > 9 || j < 0 || j > 9) continue;
            if (tab[i][j] && !cells.some(([x, y]) => x === i && y === j)) ok = false;
          }
        }
        if (!ok) continue;
        for (const [nl, nc] of cells) tab[nl][nc] = 1;
        break;
      }
    }
    return tab;
  },
  afundou(tab, tiros) {
    const mapa = new Set(tiros.map(p => p.join(',')));
    for (let l = 0; l < 10; l++) for (let c = 0; c < 10; c++) {
      if (tab[l][c] && !mapa.has(l + ',' + c)) return false;
    }
    return true;
  },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    const grade = (tab, tiros, clicavel, rotulo) => {
      const mapa = new Map(tiros.map(p => [p.join(','), p[2]]));
      let h = '<div class="monte"><b>' + rotulo + '</b><table class="grade">';
      for (let l = 0; l < 10; l++) {
        h += '<tr>';
        for (let c = 0; c < 10; c++) {
          const k = l + ',' + c;
          let s = '·';
          const tiro = mapa.get(k);
          if (tiro !== undefined) s = tiro === 'hit' ? '🔥' : '〜';
          else if (!clicavel && tab[l][c]) s = '⬛';
          h += '<td data-l="' + l + '" data-c="' + c + '" data-alvo="' + (clicavel ? 1 : 0) + '">' + s + '</td>';
        }
        h += '</tr>';
      }
      return h + '</table></div>';
    };
    t.innerHTML = '<div class="fileira">' + grade(this.eu, this.cpuTiros, false, 'Seu campo') + grade(this.cpu, this.meusTiros, true, 'Campo inimigo — clique') + '</div>';
    if (!this.fim) Jogo.estado('Sua vez: acerte ' + this.restam(this.cpu, this.meusTiros) + ' casas. Restam ' + this.restam(this.eu, this.cpuTiros) + ' suas.');
    t.querySelectorAll('td[data-alvo="1"]').forEach(td => td.onclick = () => this.atirar(Number(td.getAttribute('data-l')), Number(td.getAttribute('data-c'))));
  },
  restam(tab, tiros) {
    const mapa = new Set(tiros.map(p => p.join(',')));
    let n = 0;
    for (let l = 0; l < 10; l++) for (let c = 0; c < 10; c++) if (tab[l][c] && !mapa.has(l + ',' + c)) n++;
    return n;
  },
  atirar(l, c) {
    if (this.fim) return;
    if (this.meusTiros.some(([a, b]) => a === l && b === c)) return;
    const hit = this.cpu[l][c] === 1;
    this.meusTiros.push([l, c, hit ? 'hit' : 'agua']);
    Jogo.clique();
    if (this.afundou(this.cpu, this.meusTiros)) {
      this.fim = true; Jogo.estado('Você afundou toda a frota inimiga!');
      Jogo.vitoria(); this.desenhar(); return;
    }
    if (hit) { Jogo.estado('Acertou! Jogue de novo.'); this.desenhar(); return; }
    setTimeout(() => this.vezCPU(), 500);
    this.desenhar();
  },
  vezCPU() {
    if (this.fim) return;
    while (true) {
      const l = Math.floor(Math.random() * 10), c = Math.floor(Math.random() * 10);
      if (this.cpuTiros.some(([a, b]) => a === l && b === c)) continue;
      const hit = this.eu[l][c] === 1;
      this.cpuTiros.push([l, c, hit ? 'hit' : 'agua']);
      if (this.afundou(this.eu, this.cpuTiros)) {
        this.fim = true; Jogo.estado('A CPU afundou sua frota.');
        this.desenhar(); return;
      }
      if (!hit) break;
    }
    this.desenhar();
  }
};

/* Trilha (Moinho): colocar 9, mover, voar com 3. Fecha trinca e remove. */
const Trilha = {
  id: 'trilha', nome: 'Trilha (Moinho)',
  ADJ: [[1,9],[0,2,4],[1,14],[4,10,6],[1,3,5,7],[4,13],[3,11],[4,8],[7,12],[0,10,21],[3,9,11,18],[6,10,15],[8,13,17],[5,12,14,20],[2,13,23],[11,16],[15,17,19],[12,16],[10,19,21],[16,18,20,22],[13,19],[9,18,23],[14,22,20]],
  TRINCAS: [[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]],
  tab: [], vez: 1, modo: 'cpu', fase: 'colocar', colocar: { 1: 9, 2: 9 }, sel: null, remover: false, fim: false,
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.tab = Array(24).fill(0); this.vez = 1; this.fase = 'colocar';
    this.colocar = { 1: 9, 2: 9 }; this.sel = null; this.remover = false; this.fim = false;
    Jogo.controles(`
      <select id="tModo">
        <option value="cpu">Você vs CPU</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="tNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras:</b> coloque 9 peças, depois mova para casas vizinhas (com 3 peças pode voar). Trinca fecha e remove 1 peça adversária fora de trinca. Com 2 peças, perde.');
    Jogo.el('tModo').value = this.modo;
    Jogo.el('tModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('tNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  conta(j) { return this.tab.filter(v => v === j).length; },
  emTrinca(pos, j, tab) {
    tab = tab || this.tab;
    return this.TRINCAS.some(t => t.includes(pos) && t.every(q => tab[q] === j));
  },
  fechaTrinca(pos, j) {
    const antes = this.tab[pos];
    this.tab[pos] = j;
    const f = this.emTrinca(pos, j);
    this.tab[pos] = antes;
    return f;
  },
  movs(j) {
    const out = [];
    const n = this.conta(j);
    for (let i = 0; i < 24; i++) {
      if (this.tab[i] !== j) continue;
      if (this.fase !== 'colocar' && n > 3) {
        for (const v of this.ADJ[i]) if (this.tab[v] === 0) out.push({ de: i, para: v });
      } else if (this.fase !== 'colocar') {
        for (let v = 0; v < 24; v++) if (this.tab[v] === 0) out.push({ de: i, para: v });
      }
    }
    return out;
  },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    if (!this.fim) {
      let msg = 'Vez do jogador ' + this.vez + (this.modo === 'cpu' && this.vez === 2 ? ' (CPU)…' : '');
      if (this.remover) msg = 'Jogador ' + this.vez + ': remova 1 peça adversária.';
      else if (this.fase === 'colocar') msg += ' — colocar (' + this.colocar[this.vez] + ' restantes).';
      Jogo.estado(msg);
    }
    let html = '<div class="fileira">';
    for (let i = 0; i < 24; i++) {
      const v = this.tab[i] === 1 ? '●' : this.tab[i] === 2 ? '○' : i;
      const cls = 'carta' + (this.sel === i ? ' selecionada' : '');
      html += '<button type="button" class="' + cls + '" data-p="' + i + '">' + v + '</button>';
      if (i % 8 === 7) html += '</div><div class="fileira">';
    }
    html += '</div>';
    t.innerHTML = html;
    t.querySelectorAll('button').forEach(b => b.onclick = () => this.clicar(Number(b.getAttribute('data-p'))));
    if (!this.fim && this.modo === 'cpu' && this.vez === 2) setTimeout(() => this.jogadaCPU(), 450);
  },
  clicar(p) {
    if (this.fim) return;
    if (this.modo === 'cpu' && this.vez === 2) return;
    if (this.remover) {
      const adv = Jogo.adversario(this.vez);
      if (this.tab[p] !== adv) return;
      const fora = [];
      for (let i = 0; i < 24; i++) if (this.tab[i] === adv && !this.emTrinca(i, adv)) fora.push(i);
      if (fora.length && this.emTrinca(p, adv)) return;
      this.tab[p] = 0; Jogo.clique();
      this.remover = false;
      if (this.conta(adv) < 3 && this.fase !== 'colocar') { this.encerrar(this.vez); return; }
      this.vez = adv; this.sel = null;
      this.atualizarFase(); this.desenhar();
      return;
    }
    if (this.fase === 'colocar') {
      if (this.tab[p] !== 0 || this.colocar[this.vez] <= 0) return;
      const fecha = this.fechaTrinca(p, this.vez);
      this.tab[p] = this.vez; this.colocar[this.vez]--;
      Jogo.clique();
      if (fecha) { this.remover = true; this.desenhar(); return; }
      this.vez = Jogo.adversario(this.vez);
      this.atualizarFase(); this.desenhar();
      return;
    }
    if (this.sel === null) {
      if (this.tab[p] === this.vez) { this.sel = p; Jogo.clique(); this.desenhar(); }
    } else {
      const n = this.conta(this.vez);
      const podeVoar = n === 3;
      const ok = this.tab[p] === 0 && (podeVoar || this.ADJ[this.sel].includes(p));
      if (p === this.sel) { this.sel = null; this.desenhar(); return; }
      if (ok) {
        const de = this.sel;
        this.tab[de] = 0;
        const fecha = this.fechaTrinca(p, this.vez);
        this.tab[p] = this.vez;
        this.sel = null; Jogo.clique();
        if (fecha) { this.remover = true; this.desenhar(); return; }
        this.vez = Jogo.adversario(this.vez);
        // bloqueado perde
        if (this.fase !== 'colocar' && this.conta(this.vez) > 3 && !this.movs(this.vez).length) { this.encerrar(Jogo.adversario(this.vez)); return; }
        this.desenhar();
      } else if (this.tab[p] === this.vez) { this.sel = p; this.desenhar(); }
    }
  },
  atualizarFase() {
    if (this.colocar[1] === 0 && this.colocar[2] === 0) this.fase = 'mover';
  },
  jogadaCPU() {
    if (this.fim) return;
    const eu = 2, adv = 1;
    if (this.remover) {
      let alvos = [];
      for (let i = 0; i < 24; i++) if (this.tab[i] === adv && !this.emTrinca(i, adv)) alvos.push(i);
      if (!alvos.length) for (let i = 0; i < 24; i++) if (this.tab[i] === adv) alvos.push(i);
      this.clicarCPU(alvos[Math.floor(Math.random() * alvos.length)]);
      return;
    }
    if (this.fase === 'colocar') {
      let best = -1;
      for (let i = 0; i < 24; i++) {
        if (this.tab[i] !== 0) continue;
        if (this.fechaTrinca(i, eu)) { best = i; break; }
        if (best < 0) best = i;
      }
      this.clicarCPU(best);
      return;
    }
    const ms = this.movs(eu);
    if (!ms.length) { this.encerrar(adv); return; }
    // prefere fechar trinca
    for (const m of ms) {
      const salva = this.tab[m.de]; this.tab[m.de] = 0;
      const f = this.fechaTrinca(m.para, eu);
      this.tab[m.de] = salva;
      if (f) { this.sel = m.de; this.clicarCPU(m.para); return; }
    }
    const m = ms[Math.floor(Math.random() * ms.length)];
    this.sel = m.de; this.clicarCPU(m.para);
  },
  clicarCPU(p) {
    // executa sem a trava de vez da CPU
    const trava = this.modo;
    this.modo = '2p';
    const vezSalva = this.vez;
    this.vez = 2;
    this.clicar(p);
    // clicar pode ter trocado a vez; restaura modo
    this.modo = trava;
    if (this.vez !== 2 && vezSalva === 2) { /* passou a vez corretamente */ }
    else this.vez = vezSalva === 2 && !this.remover ? 1 : this.vez;
  },
  encerrar(vencedor) {
    this.fim = true;
    Jogo.estado('Jogador ' + vencedor + ' venceu a Trilha!');
    Jogo.vitoria(); this.desenhar();
  }
};

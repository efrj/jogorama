/* Dominó em bloco/compra: você vs CPU. Encaixa nas duas pontas. */
const Domino = {
  id: 'domino', nome: 'Dominó',
  mao: [[], []], mesa: [], monte: [], vez: 0, fim: false,
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    const todas = [];
    for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) todas.push([a, b]);
    // embaralha
    for (let i = todas.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [todas[i], todas[j]] = [todas[j], todas[i]];
    }
    this.mao = [todas.slice(0, 7), todas.slice(7, 14)];
    this.monte = todas.slice(14);
    this.mesa = []; this.vez = 0; this.fim = false;
    // começa quem tem a maior carroça
    let ini = 0, best = -1;
    for (let j = 0; j < 2; j++) for (const [a, b] of this.mao[j]) {
      if (a === b && a > best) { best = a; ini = j; }
    }
    this.vez = ini;
    Jogo.controles(`<button id="oCompra" type="button">Comprar</button>
      <button id="oPassa" type="button">Passar</button>
      <button id="oNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras:</b> encaixe uma pedra sua em qualquer ponta da mesa. Sem encaixe, compre até 2 por turno (depois passe). Vence quem bater primeiro; se travar, vence quem somar menos pontos na mão.');
    Jogo.el('oCompra').onclick = () => this.comprar();
    Jogo.el('oPassa').onclick = () => this.passar();
    Jogo.el('oNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  pontas() {
    if (!this.mesa.length) return null;
    return [this.mesa[0][0], this.mesa[this.mesa.length - 1][1]];
  },
  encaixes(pedra) {
    const [a, b] = pedra;
    if (!this.mesa.length) return ['E', 'D'];
    const [e, d] = this.pontas();
    const out = [];
    if (a === d || b === d) out.push('D');
    if (a === e || b === e) out.push('E');
    return out;
  },
  colocar(jog, idx, lado) {
    let [a, b] = this.mao[jog][idx];
    if (!this.mesa.length) { this.mesa.push([a, b]); }
    else if (lado === 'D') {
      const d = this.mesa[this.mesa.length - 1][1];
      if (a !== d) [a, b] = [b, a];
      if (a !== d) return false;
      this.mesa.push([a, b]);
    } else {
      const e = this.mesa[0][0];
      if (b !== e) [a, b] = [b, a];
      if (b !== e) return false;
      this.mesa.unshift([a, b]);
    }
    this.mao[jog].splice(idx, 1);
    Jogo.clique();
    if (!this.mao[jog].length) {
      this.fim = true;
      Jogo.estado(jog === 0 ? 'Você bateu! Parabéns.' : 'A CPU bateu.');
      Jogo.vitoria(); this.desenhar(); return true;
    }
    this.vez = 1 - this.vez;
    this.desenhar();
    this.autoCPU();
    return true;
  },
  comprar() {
    if (this.fim || this.vez !== 0) return;
    for (let k = 0; k < 2 && this.monte.length; k++) this.mao[0].push(this.monte.pop());
    Jogo.clique(); this.desenhar();
  },
  passar() {
    if (this.fim) return;
    if (this.vez === 0 && this.temJogada(0)) { Jogo.estado('Você ainda tem encaixe.'); return; }
    this.vez = 1 - this.vez;
    // trava?
    if (!this.temJogada(0) && !this.temJogada(1) && !this.monte.length) { this.encerrarTravado(); return; }
    Jogo.clique(); this.desenhar(); this.autoCPU();
  },
  temJogada(jog) {
    return this.mao[jog].some(p => this.encaixes(p).length > 0);
  },
  encerrarTravado() {
    this.fim = true;
    const s0 = this.mao[0].reduce((s, [a, b]) => s + a + b, 0);
    const s1 = this.mao[1].reduce((s, [a, b]) => s + a + b, 0);
    Jogo.estado('Jogo travado: você ' + s0 + ' × ' + s1 + ' CPU. ' + (s0 < s1 ? 'Você venceu!' : s1 < s0 ? 'CPU venceu.' : 'Empate.'));
    Jogo.vitoria(); this.desenhar();
  },
  autoCPU() {
    if (this.fim || this.vez !== 1) return;
    setTimeout(() => {
      if (this.fim || this.vez !== 1) return;
      const idx = this.mao[1].findIndex(p => this.encaixes(p).length > 0);
      if (idx >= 0) {
        const lados = this.encaixes(this.mao[1][idx]);
        this.colocar(1, idx, lados.includes('D') ? 'D' : 'E');
        return;
      }
      for (let k = 0; k < 2 && this.monte.length; k++) this.mao[1].push(this.monte.pop());
      if (this.mao[1].some(p => this.encaixes(p).length > 0)) { this.desenhar(); setTimeout(() => this.autoCPU(), 400); return; }
      if (!this.temJogada(0) && !this.monte.length) { this.encerrarTravado(); return; }
      this.vez = 0; this.desenhar();
    }, 550);
  },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    const pt = this.pontas();
    let html = '<p>Mesa (' + this.mesa.length + '): ' + (this.mesa.length ? this.mesa.map(([a, b]) => '[' + a + '|' + b + ']').join(' ') : 'vazia — saia com qualquer pedra.') + '</p>';
    html += '<p>Pontas: ' + (pt ? pt.join(' · ') : '—') + ' · Monte: ' + this.monte.length + ' · CPU tem ' + this.mao[1].length + ' pedras.</p>';
    html += '<h3>Sua mão</h3><div class="fileira">';
    this.mao[0].forEach(([a, b], i) => {
      const ok = this.vez === 0 && this.encaixes([a, b]).length > 0;
      html += '<button type="button" class="carta' + (ok ? ' selecionada' : '') + '" data-i="' + i + '">[' + a + '|' + b + ']</button>';
    });
    html += '</div>';
    if (!this.fim) Jogo.estado(this.vez === 0 ? 'Sua vez.' : 'Vez da CPU…');
    t.innerHTML = html;
    t.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => {
      if (this.fim || this.vez !== 0) return;
      const i = Number(btn.getAttribute('data-i'));
      const lados = this.encaixes(this.mao[0][i]);
      if (!lados.length) return;
      // se vale nos dois lados, alterna: prefere direita
      this.colocar(0, i, lados.includes('D') ? 'D' : 'E');
    });
  }
};

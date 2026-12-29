/* Gamão simplificado: 24 casas, dados, captura e saída. 2P + CPU. */
const Gamao = {
  id: 'gamao', nome: 'Gamão',
  casas: [], barra: { 1: 0, 2: 0 }, fora: { 1: 0, 2: 0 },
  vez: 1, modo: 'cpu', dados: [], sel: null, fim: false,
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.casas = Array(24).fill(null).map(() => []);
    const poe = (casa, jog, n) => { for (let i = 0; i < n; i++) this.casas[casa].push(jog); };
    poe(0, 1, 2); poe(11, 1, 5); poe(16, 1, 3); poe(18, 1, 5);
    poe(23, 2, 2); poe(12, 2, 5); poe(7, 2, 3); poe(5, 2, 5);
    this.barra = { 1: 0, 2: 0 }; this.fora = { 1: 0, 2: 0 };
    this.vez = 1; this.dados = []; this.sel = null; this.fim = false;
    Jogo.controles(`
      <select id="gModo">
        <option value="cpu">Você vs CPU</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="gDado" type="button">Rolar dados</button>
      <button id="gNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras (simplificadas):</b> brancas (●) andam da casa 1 à 24; pretas (○) no sentido oposto. Peça sozinha pode ser capturada e vai para a barra (entra primeiro). Com todas no quadrante final, pode tirar do tabuleiro. Vence quem tirar as 15 primeiro.');
    Jogo.el('gModo').value = this.modo;
    Jogo.el('gModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('gDado').onclick = () => this.rolar();
    Jogo.el('gNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  destinoDe(origem, dado, jog) {
    // origem -1 = barra
    if (jog === 1) {
      if (origem === -1) return dado - 1;
      return origem + dado;
    }
    if (origem === -1) return 24 - dado;
    return origem - dado;
  },
  podeSair(jog) {
    if (this.barra[jog] > 0) return false;
    if (jog === 1) {
      for (let i = 0; i < 18; i++) if (this.casas[i].includes(1)) return false;
    } else {
      for (let i = 6; i < 24; i++) if (this.casas[i].includes(2)) return false;
    }
    return true;
  },
  jogadasValidas() {
    const jog = this.vez;
    const adv = Jogo.adversario(jog);
    const out = [];
    if (!this.dados.length) return out;
    const origens = [];
    if (this.barra[jog] > 0) origens.push(-1);
    else for (let i = 0; i < 24; i++) if (this.casas[i].includes(jog)) origens.push(i);
    for (const o of origens) {
      for (const d of this.dados) {
        const dest = this.destinoDe(o, d, jog);
        if (dest >= 24 || dest < 0) {
          if (this.podeSair(jog)) {
            // saída exata ou com folga da última peça
            if ((jog === 1 && o + d >= 24) || (jog === 2 && o - d < 0)) out.push({ de: o, dado: d, sair: true });
          }
          continue;
        }
        const pilha = this.casas[dest];
        if (pilha.includes(adv) && pilha.filter(x => x === adv).length > 1) continue;
        out.push({ de: o, dado: d, para: dest });
      }
    }
    return out;
  },
  rolar() {
    if (this.fim || this.dados.length) return;
    if (this.modo === 'cpu' && this.vez === 2) return;
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    this.dados = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    Jogo.clique(); this.sel = null;
    if (!this.jogadasValidas().length) {
      Jogo.estado('Sem jogada com ' + this.dados.join(' e ') + '. Passe a vez.');
      setTimeout(() => { this.dados = []; this.vez = Jogo.adversario(this.vez); this.desenhar(); this.autoCPU(); }, 900);
      this.desenhar();
      return;
    }
    this.desenhar(); this.autoCPU();
  },
  clicarCasa(i) {
    if (this.fim || !this.dados.length) return;
    if (this.modo === 'cpu' && this.vez === 2) return;
    const jog = this.vez;
    if (this.sel === null) {
      if (i === -1 ? this.barra[jog] === 0 : !this.casas[i].includes(jog)) return;
      this.sel = i; Jogo.clique(); this.desenhar();
    } else {
      const ops = this.jogadasValidas().filter(m => m.de === this.sel && (m.para === i || (m.sair && (i === 99))));
      if (!ops.length) { this.sel = (i === this.sel) ? null : i; this.desenhar(); return; }
      this.executar(ops[0]);
    }
  },
  executar(m) {
    const jog = this.vez, adv = Jogo.adversario(jog);
    const di = this.dados.indexOf(m.dado);
    if (di >= 0) this.dados.splice(di, 1);
    if (m.de === -1) this.barra[jog]--;
    else this.casas[m.de].pop();
    if (m.sair) {
      this.fora[jog]++;
      Jogo.clique();
    } else {
      const pilha = this.casas[m.para];
      if (pilha.length === 1 && pilha[0] === adv) { pilha.pop(); this.barra[adv]++; }
      pilha.push(jog); Jogo.clique();
    }
    this.sel = null;
    if (this.fora[jog] >= 15) { this.fim = true; Jogo.estado((this.modo === 'cpu' ? (jog === 1 ? 'Você venceu!' : 'CPU venceu.') : 'Jogador ' + jog + ' venceu!')); Jogo.vitoria(); this.desenhar(); return; }
    if (!this.dados.length || !this.jogadasValidas().length) {
      if (this.dados.length) Jogo.estado('Sem mais jogadas. Passe a vez.');
      this.dados = [];
      this.vez = adv;
      this.desenhar(); this.autoCPU();
      return;
    }
    this.desenhar();
  },
  autoCPU() {
    if (this.fim || this.modo !== 'cpu' || this.vez !== 2) return;
    if (!this.dados.length) {
      setTimeout(() => {
        if (this.fim || this.vez !== 2) return;
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        this.dados = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
        this.desenhar();
        setTimeout(() => this.passoCPU(), 600);
      }, 600);
      return;
    }
    setTimeout(() => this.passoCPU(), 600);
  },
  passoCPU() {
    if (this.fim || this.vez !== 2) return;
    const ops = this.jogadasValidas();
    if (!ops.length) { this.dados = []; this.vez = 1; this.desenhar(); return; }
    // prefere captura e saída
    ops.sort((a, b) => {
      const va = a.sair ? 5 : (a.para !== undefined && this.casas[a.para].length === 1 ? 3 : 0);
      const vb = b.sair ? 5 : (b.para !== undefined && this.casas[b.para].length === 1 ? 3 : 0);
      return vb - va;
    });
    this.executar(ops[0]);
    if (!this.fim && this.vez === 2 && this.dados.length) setTimeout(() => this.passoCPU(), 600);
  },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    const rot = (i) => this.casas[i].map(v => v === 1 ? '●' : '○').join(' ') + (this.casas[i].length ? ' (' + this.casas[i].length + ')' : '—');
    let msg = this.fim ? Jogo.el('estadoJogo').textContent : ('Vez do jogador ' + this.vez + (this.dados.length ? ' — dados: ' + this.dados.join(', ') : ' — role os dados.'));
    Jogo.estado(msg);
    let html = '<p>Barra: ●' + this.barra[1] + ' ○' + this.barra[2] + ' · Fora: ●' + this.fora[1] + ' ○' + this.fora[2] + '</p>';
    html += '<div class="fileira">';
    for (let i = 0; i < 24; i++) {
      const sel = this.sel === i ? ' selecionada' : '';
      html += '<button type="button" class="carta' + sel + '" data-c="' + i + '">' + (i + 1) + '<br>' + rot(i) + '</button>';
    }
    html += '</div><div class="controles">';
    html += '<button type="button" id="gBarra">Jogar da barra (' + (this.vez === 1 ? '●' : '○') + ')</button>';
    html += '<button type="button" id="gSair">Tirar do tabuleiro</button></div>';
    t.innerHTML = html;
    t.querySelectorAll('[data-c]').forEach(b => b.onclick = () => this.clicarCasa(Number(b.getAttribute('data-c'))));
    const gb = Jogo.el('gBarra'); if (gb) gb.onclick = () => this.clicarCasa(-1);
    const gs = Jogo.el('gSair'); if (gs) gs.onclick = () => {
      if (this.sel === null) return;
      const op = this.jogadasValidas().find(m => m.de === this.sel && m.sair);
      if (op) this.executar(op);
    };
  }
};

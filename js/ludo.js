/* Ludo simplificado: 2-4 cores, dado, base/casa/final. CPUs jogam sozinhas. */
const Ludo = {
  id: 'ludo', nome: 'Ludo',
  cores: ['verde', 'amarelo'], pos: {}, vez: 0, dado: null, fim: false, nJog: 2, cpu: {},
  EMOJIS: { verde: '🟢', amarelo: '🟡', azul: '🔵', vermelho: '🔴' },
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    const cores4 = ['verde', 'amarelo', 'azul', 'vermelho'];
    this.cores = cores4.slice(0, this.nJog || 2);
    this.pos = {}; this.cores.forEach(c => { this.pos[c] = [-1, -1, -1, -1]; });
    this.vez = 0; this.dado = null; this.fim = false;
    this.cpu = {};
    Jogo.controles(`
      <select id="lN">
        <option value="2">2 jogadores</option>
        <option value="4">4 jogadores</option>
      </select>
      <select id="lCpu">
        <option value="1">1 CPU (você é verde)</option>
        <option value="0">Todos locais</option>
        <option value="all">Todos CPU (assistir)</option>
      </select>
      <button id="lDado" type="button">Rolar dado</button>
      <button id="lNovo" type="button">Nova partida</button>
      <span id="lInfo"></span>`);
    Jogo.regras('<b>Regras:</b> tire 6 para sair da base. Andou 51 casas na trilha comum e entra na reta final de 6; precisa do número exato para chegar. Cair na casa do outro manda ele para a base. Vence quem levar os 4 primeiro.');
    Jogo.el('lN').value = String(this.nJog || 2);
    Jogo.el('lN').onchange = (e) => { this.nJog = Number(e.target.value); this.montar(); };
    Jogo.el('lCpu').onchange = () => this.ajustarCPU();
    Jogo.el('lDado').onclick = () => this.rolar();
    Jogo.el('lNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.ajustarCPU(true);
    this.desenhar();
  },
  ajustarCPU(silencioso) {
    const sel = Jogo.el('lCpu');
    const v = sel ? sel.value : '1';
    this.cpu = {};
    if (v === 'all') this.cores.forEach(c => { this.cpu[c] = true; });
    else if (v === '1') this.cores.forEach(c => { this.cpu[c] = c !== 'verde'; });
    if (!silencioso) this.desenhar();
    else this.desenhar();
  },
  corAtual() { return this.cores[this.vez % this.cores.length]; },
  inicioDe(cor) { return { verde: 0, amarelo: 13, azul: 26, vermelho: 39 }[cor]; },
  casaGlobal(cor, p) {
    if (p < 0 || p >= 51) return -1;
    return (this.inicioDe(cor) + p) % 52;
  },
  rolar() {
    if (this.fim || this.dado) return;
    const cor = this.corAtual();
    if (this.cpu[cor]) return;
    this.dado = 1 + Math.floor(Math.random() * 6);
    Jogo.clique();
    this.desenhar();
    if (!this.temJogada(cor, this.dado)) {
      Jogo.estado(cor + ' tirou ' + this.dado + ' e não tem jogada. Passe a vez.');
      setTimeout(() => this.passar(), 800);
    }
    this.autoCPU();
  },
  temJogada(cor, dado) {
    return this.jogadas(cor, dado).length > 0;
  },
  jogadas(cor, dado) {
    const out = [];
    this.pos[cor].forEach((p, i) => {
      if (p === -1 && dado === 6) out.push(i);
      else if (p >= 0 && p < 57 && p + dado <= 57) {
        // captura simulada sempre permitida
        out.push(i);
      }
    });
    return out;
  },
  mover(cor, idx) {
    const p = this.pos[cor][idx];
    let np;
    if (p === -1) np = 0;
    else np = p + this.dado;
    if (np > 57) return false;
    // captura: quem estiver na casa global volta à base
    if (np < 51) {
      const g = this.casaGlobal(cor, np);
      for (const outra of this.cores) {
        if (outra === cor) continue;
        this.pos[outra] = this.pos[outra].map(q => (q >= 0 && q < 51 && this.casaGlobal(outra, q) === g) ? -1 : q);
      }
    }
    this.pos[cor][idx] = np;
    if (np === 57) Jogo.vitoria(); else Jogo.clique();
    const ganhou = this.pos[cor].every(q => q === 57);
    if (ganhou) {
      this.fim = true;
      Jogo.estado(cor + ' venceu o Ludo!');
      this.desenhar();
      return true;
    }
    const seis = this.dado === 6;
    this.dado = null;
    if (!seis) this.vez++;
    this.desenhar();
    this.autoCPU();
    return true;
  },
  passar() {
    this.dado = null; this.vez++;
    this.desenhar(); this.autoCPU();
  },
  autoCPU() {
    if (this.fim || this.dado) {
      // CPU com dado já rolado escolhe peça
      const cor = this.corAtual();
      if (this.fim || !this.cpu[cor] || !this.dado) return;
      const ops = this.jogadas(cor, this.dado);
      if (!ops.length) { setTimeout(() => this.passar(), 600); return; }
      // prefere sair da base e chegar
      ops.sort((a, b) => this.pos[cor][b] - this.pos[cor][a]);
      const pick = ops[0];
      setTimeout(() => this.mover(cor, pick), 600);
      return;
    }
    const cor = this.corAtual();
    if (this.fim || !this.cpu[cor]) return;
    setTimeout(() => {
      if (this.fim) return;
      this.dado = 1 + Math.floor(Math.random() * 6);
      Jogo.clique(); this.desenhar();
      const ops = this.jogadas(cor, this.dado);
      if (!ops.length) {
        Jogo.estado(cor + ' (CPU) tirou ' + this.dado + ' e passou.');
        setTimeout(() => this.passar(), 700);
        return;
      }
      ops.sort((a, b) => this.pos[cor][b] - this.pos[cor][a]);
      setTimeout(() => this.mover(cor, ops[0]), 700);
    }, 600);
  },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    const cor = this.corAtual();
    if (!this.fim) Jogo.estado('Vez de ' + cor + (this.dado ? ' — dado: ' + this.dado + '. Toque numa peça.' : ' — role o dado.'));
    const info = Jogo.el('lInfo');
    if (info) info.textContent = this.dado ? 'Dado: ' + this.dado : '';
    let html = '<div class="fileira">';
    for (const c of this.cores) {
      html += '<div class="monte"><b>' + c + ' ' + this.EMOJIS[c] + '</b><br>';
      this.pos[c].forEach((p, i) => {
        const rot = p === -1 ? 'base' : p === 57 ? 'fim!' : p < 51 ? 'casa ' + (p + 1) : 'reta ' + (p - 50);
        html += '<button type="button" data-cor="' + c + '" data-i="' + i + '">' + this.EMOJIS[c] + ' ' + rot + '</button> ';
      });
      html += '</div>';
    }
    html += '</div><p class="pequeno">Trilha comum de 52 casas + reta final de 6 por cor. Peças na mesma casa global capturam.</p>';
    t.innerHTML = html;
    t.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        if (this.fim || !this.dado) return;
        const c = b.getAttribute('data-cor');
        if (c !== this.corAtual() || this.cpu[c]) return;
        const i = Number(b.getAttribute('data-i'));
        if (this.jogadas(c, this.dado).includes(i)) this.mover(c, i);
      };
    });
  }
};

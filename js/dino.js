/* Dino Runner: corredor lateral estilo Chrome offline. Pular, abaixar, placar. Solo. */
const Dino = {
  id: 'dino', nome: 'Dino Runner',
  LARG: 640, ALT: 180, CHAO: 142,
  estado: 'parado', pontos: 0, recorde: 0, distancia: 0,
  velocidade: 6, frameId: null, ultimoTs: 0, spawnEm: 0,
  quadros: 0, ultimoMarco: 0, canvas: null, ctx: null,
  jogador: null, obstaculos: [], nuvens: [],
  _keydown: null, _keyup: null,

  montar() {
    this.parar();
    Jogo.limpar(); Jogo.titulo(this.nome);
    Jogo.controles(`
      <button id="dPlay" type="button">Iniciar / Pausar</button>
      <button id="dJump" type="button">Pular</button>
      <button id="dDuck" type="button">Abaixar (segure)</button>
      <button id="dNovo" type="button">Novo jogo</button>`);
    Jogo.regras('<b>Regras:</b> Espaço/↑/W ou toque pula os cactos; ↓/S (segure) abaixa para os pássaros e acelera a queda. A velocidade aumenta com a distância. Bateu em cacto ou pássaro, acabou — pule de novo para recomeçar.');
    Jogo.el('tabuleiro').innerHTML =
      '<canvas id="dCanvas" class="jogo-canvas" width="640" height="180" aria-label="Dino Runner"></canvas>' +
      '<p class="pequeno">Toque no campo ou pressione Espaço para pular.</p>';
    this.canvas = Jogo.el('dCanvas');
    this.ctx = this.canvas && this.canvas.getContext ? this.canvas.getContext('2d') : null;
    if (this.canvas) this.canvas.onclick = () => this.pular();
    Jogo.el('dPlay').onclick = () => this.alternar();
    Jogo.el('dJump').onclick = () => this.pular();
    const duck = Jogo.el('dDuck');
    duck.onpointerdown = (e) => { e.preventDefault(); this.abaixar(true); };
    duck.onpointerup = () => this.abaixar(false);
    duck.onpointerleave = () => this.abaixar(false);
    duck.onpointercancel = () => this.abaixar(false);
    Jogo.el('dNovo').onclick = () => { Jogo.clique(); this.reiniciar(true); };
    this.ouvirTeclas();
    this.reiniciar(false);
  },

  parar() {
    this.pararLoop();
    if (this._keydown) document.removeEventListener('keydown', this._keydown);
    if (this._keyup) document.removeEventListener('keyup', this._keyup);
    this._keydown = null; this._keyup = null;
  },

  pararLoop() {
    if (this.frameId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.frameId);
    }
    this.frameId = null;
  },

  ouvirTeclas() {
    this._keydown = (e) => {
      const k = e.code || e.key;
      if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) this.pular();
      } else if (k === 'ArrowDown' || k === 'KeyS') {
        e.preventDefault();
        this.abaixar(true);
      }
    };
    this._keyup = (e) => {
      const k = e.code || e.key;
      if (k === 'ArrowDown' || k === 'KeyS') this.abaixar(false);
    };
    document.addEventListener('keydown', this._keydown);
    document.addEventListener('keyup', this._keyup);
  },

  reiniciar(rodar = true) {
    this.pararLoop();
    this.pontos = 0; this.distancia = 0; this.velocidade = 6;
    this.spawnEm = 260; this.quadros = 0; this.ultimoMarco = 0;
    this.jogador = { x: 48, y: this.CHAO - 34, w: 26, h: 34, vy: 0, noChao: true, abaixado: false };
    this.obstaculos = [];
    this.nuvens = [
      { x: 90, y: 28 }, { x: 250, y: 18 }, { x: 420, y: 34 }, { x: 570, y: 22 }
    ];
    this.estado = rodar ? 'rodando' : 'parado';
    this.desenhar();
    if (rodar) this.iniciarLoop();
  },

  alternar() {
    if (this.estado === 'rodando') {
      this.estado = 'pausado';
      this.pararLoop();
      this.desenhar();
    } else if (this.estado === 'fim') {
      this.reiniciar(true);
    } else {
      this.estado = 'rodando';
      this.iniciarLoop();
      this.desenhar();
    }
  },

  iniciarLoop() {
    if (this.frameId != null || typeof requestAnimationFrame !== 'function') return;
    this.ultimoTs = 0;
    this.frameId = requestAnimationFrame((ts) => this.frame(ts));
  },

  frame(ts) {
    this.frameId = null;
    if (this.estado !== 'rodando') return;
    if (!this.ultimoTs) this.ultimoTs = ts;
    const passos = Math.min(3, Math.max(0.2, (ts - this.ultimoTs) / 16.7));
    this.ultimoTs = ts;
    this.atualizar(passos);
    this.desenhar();
    if (this.estado === 'rodando') {
      this.frameId = requestAnimationFrame((t) => this.frame(t));
    }
  },

  pular() {
    if (this.estado === 'fim') { this.reiniciar(true); return; }
    if (this.estado === 'parado' || this.estado === 'pausado') {
      this.estado = 'rodando';
      this.iniciarLoop();
    }
    const j = this.jogador;
    if (this.estado !== 'rodando' || !j || !j.noChao) return;
    j.abaixado = false; j.w = 26; j.h = 34;
    j.y = this.CHAO - j.h;
    j.vy = -12.5; j.noChao = false;
    Jogo.clique();
  },

  abaixar(on) {
    const j = this.jogador;
    if (!j) return;
    if (on) {
      j.abaixado = true; j.w = 38; j.h = 20;
      if (j.noChao) j.y = this.CHAO - j.h;
      else j.vy = Math.max(j.vy, 14);
    } else {
      j.abaixado = false; j.w = 26; j.h = 34;
      if (j.noChao) j.y = this.CHAO - j.h;
    }
    if (this.estado !== 'rodando') this.desenhar();
  },

  criarObstaculo() {
    const x = this.LARG + 20;
    const r = Math.random();
    if (this.pontos >= 250 && r < 0.22) {
      this.obstaculos.push({ tipo: 'passaro', x, y: this.CHAO - 46, w: 36, h: 18 });
    } else if (r < 0.55) {
      this.obstaculos.push({ tipo: 'cacto', x, y: this.CHAO - 28, w: 18, h: 28 });
    } else if (r < 0.82) {
      this.obstaculos.push({ tipo: 'cacto', x, y: this.CHAO - 42, w: 22, h: 42 });
    } else {
      this.obstaculos.push({ tipo: 'duplo', x, y: this.CHAO - 34, w: 38, h: 34 });
    }
  },

  atualizar(passos = 1) {
    if (this.estado !== 'rodando' || !this.jogador) return;
    const j = this.jogador;
    this.quadros += passos;
    this.distancia += this.velocidade * passos;
    this.pontos = Math.floor(this.distancia / 12);
    const marco = Math.floor(this.pontos / 100);
    if (marco > this.ultimoMarco) {
      this.ultimoMarco = marco;
      Jogo.beep(880, 120);
    }
    this.velocidade = Math.min(13, 6 + this.pontos / 160);
    if (!j.noChao) {
      j.vy += (j.abaixado ? 1.35 : 0.72) * passos;
      j.y += j.vy * passos;
      const chaoY = this.CHAO - j.h;
      if (j.y >= chaoY) { j.y = chaoY; j.vy = 0; j.noChao = true; }
    }
    this.spawnEm -= this.velocidade * passos;
    if (this.spawnEm <= 0) {
      this.criarObstaculo();
      this.spawnEm = 270 + Math.random() * 300;
    }
    for (const o of this.obstaculos) o.x -= this.velocidade * passos;
    this.obstaculos = this.obstaculos.filter(o => o.x + o.w > -12);
    for (const n of this.nuvens) {
      n.x -= this.velocidade * 0.25 * passos;
      if (n.x < -50) { n.x = this.LARG + 30; n.y = 14 + Math.random() * 28; }
    }
    if (this.colisao()) this.fimDeJogo();
  },

  colide(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  },

  colisao() {
    const j = this.jogador;
    const pj = { x: j.x + 4, y: j.y + 3, w: j.w - 8, h: j.h - 5 };
    return this.obstaculos.some(o =>
      this.colide(pj, { x: o.x + 3, y: o.y + 3, w: o.w - 6, h: o.h - 5 }));
  },

  fimDeJogo() {
    this.estado = 'fim';
    if (this.pontos > this.recorde) this.recorde = this.pontos;
    this.pararLoop();
    Jogo.beep(180, 180);
    this.desenhar();
  },

  pad(n) { return String(Math.max(0, Math.floor(n))).padStart(5, '0'); },

  textoEstado() {
    if (this.estado === 'fim') {
      return 'Fim de jogo: ' + this.pontos + ' pontos (recorde ' + this.recorde + '). Pule para recomeçar.';
    }
    if (this.estado === 'pausado') return 'Pausado — ' + this.pontos + ' pontos.';
    if (this.estado === 'parado') return 'Pressione Espaço ou toque em Pular para começar.';
    return 'Pontos: ' + this.pontos + ' · Recorde: ' + this.recorde;
  },

  desenhar() {
    const ctx = this.ctx;
    Jogo.estado(this.textoEstado());
    if (!ctx || !this.jogador) return;
    const cor = '#535353';
    ctx.fillStyle = '#f7f7f2';
    ctx.fillRect(0, 0, this.LARG, this.ALT);
    ctx.fillStyle = '#b5b5aa';
    for (const n of this.nuvens) {
      ctx.fillRect(n.x, n.y, 34, 5);
      ctx.fillRect(n.x + 6, n.y - 5, 20, 5);
    }
    ctx.fillStyle = cor;
    ctx.fillRect(0, this.CHAO, this.LARG, 2);
    const off = -(Math.floor(this.distancia) % 26);
    for (let x = off; x < this.LARG; x += 26) ctx.fillRect(x, this.CHAO + 8, 11, 2);
    for (const o of this.obstaculos) this.desenharObstaculo(o, cor);
    this.desenharDino(cor);
    ctx.fillStyle = cor;
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('HI ' + this.pad(this.recorde) + '  ' + this.pad(this.pontos), this.LARG - 12, 24);
    ctx.textAlign = 'center';
    if (this.estado === 'parado') ctx.fillText('ESPAÇO PARA PULAR', this.LARG / 2, 70);
    if (this.estado === 'pausado') ctx.fillText('PAUSADO', this.LARG / 2, 70);
    if (this.estado === 'fim') ctx.fillText('F I M  D E  J O G O', this.LARG / 2, 70);
  },

  desenharObstaculo(o, cor) {
    const ctx = this.ctx;
    ctx.fillStyle = cor;
    if (o.tipo === 'passaro') {
      const asa = Math.floor(this.quadros / 7) % 2 === 0;
      ctx.fillRect(o.x + 6, o.y + 7, 24, 7);
      ctx.fillRect(o.x + 26, o.y + 4, 8, 6);
      ctx.fillRect(o.x + 12, asa ? o.y : o.y + 12, 12, 5);
      return;
    }
    const troncos = o.tipo === 'duplo' ? [2, 20] : [Math.floor((o.w - 8) / 2)];
    for (const dx of troncos) {
      ctx.fillRect(o.x + dx, o.y, 8, o.h);
      ctx.fillRect(o.x + dx - 5, o.y + 9, 5, 5);
      ctx.fillRect(o.x + dx - 5, o.y + 5, 5, 5);
      ctx.fillRect(o.x + dx + 8, o.y + 14, 5, 5);
      ctx.fillRect(o.x + dx + 8, o.y + 10, 5, 5);
    }
  },

  desenharDino(cor) {
    const ctx = this.ctx;
    const j = this.jogador;
    const passo = Math.floor(this.quadros / 5) % 2 === 0;
    ctx.fillStyle = cor;
    if (j.abaixado) {
      ctx.fillRect(j.x + 4, j.y + 7, 28, 9);
      ctx.fillRect(j.x + 28, j.y + 3, 10, 8);
      ctx.fillRect(j.x - 6, j.y + 9, 10, 5);
      ctx.fillRect(j.x + (passo ? 8 : 22), j.y + 16, 7, 4);
    } else {
      ctx.fillRect(j.x + 4, j.y + 11, 17, 15);
      ctx.fillRect(j.x + 15, j.y, 11, 13);
      ctx.fillRect(j.x + 22, j.y + 7, 6, 4);
      ctx.fillRect(j.x - 7, j.y + 14, 11, 6);
      ctx.fillRect(j.x + 17, j.y + 17, 7, 4);
      if (!j.noChao) {
        ctx.fillRect(j.x + 6, j.y + 26, 7, 7);
        ctx.fillRect(j.x + 15, j.y + 25, 7, 6);
      } else if (passo) {
        ctx.fillRect(j.x + 6, j.y + 26, 7, 8);
        ctx.fillRect(j.x + 16, j.y + 25, 7, 5);
      } else {
        ctx.fillRect(j.x + 6, j.y + 25, 7, 5);
        ctx.fillRect(j.x + 16, j.y + 26, 7, 8);
      }
    }
    ctx.fillStyle = '#f7f7f2';
    ctx.fillRect(j.x + (j.abaixado ? 33 : 20), j.y + (j.abaixado ? 5 : 4), 3, 3);
  }
};

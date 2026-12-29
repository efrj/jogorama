/* Utilidades compartilhadas: som, estado, ajuda de tabuleiro. */
const Jogo = {
  somLigado: true,
  el(id) { return document.getElementById(id); },
  estado(msg) { this.el('estadoJogo').textContent = msg || ''; },
  titulo(nome) { this.el('tituloJogo').textContent = nome; },
  limpar() {
    this.el('tabuleiro').innerHTML = '';
    this.el('controles').innerHTML = '';
    this.el('regras').innerHTML = '';
  },
  regras(texto) { this.el('regras').innerHTML = texto; },
  controles(html) { this.el('controles').innerHTML = html; },
  beep(freq = 520, ms = 90) {
    if (!this.somLigado) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = freq;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      o.stop(ctx.currentTime + ms / 1000);
      o.onended = () => ctx.close();
    } catch (e) { /* sem audio: segue o jogo */ }
  },
  clique() { this.beep(620, 70); },
  vitoria() { this.beep(760, 140); setTimeout(() => this.beep(980, 180), 130); },
  adversario(p) { return p === 1 ? 2 : 1; }
};

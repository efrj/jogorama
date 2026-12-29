/* Mancala Kalah: 6 covas + armazém por lado. 2P + CPU. */
const Mancala = {
  id: 'mancala', nome: 'Mancala (Kalah)',
  covas: [], vez: 0, modo: 'cpu', fim: false,
  montar() {
    Jogo.limpar(); Jogo.titulo(this.nome);
    this.covas = [4,4,4,4,4,4,0,4,4,4,4,4,4,0];
    this.vez = 0; this.fim = false;
    Jogo.controles(`
      <select id="mModo">
        <option value="cpu">Você (baixo) vs CPU</option>
        <option value="2p">2 jogadores locais</option>
      </select>
      <button id="mNovo" type="button">Nova partida</button>`);
    Jogo.regras('<b>Regras:</b> escolha uma cova sua e semeie 1 por casa no sentido horário, incluindo seu armazém e pulando o do adversário. Última semente no seu armazém = jogue de novo; última em cova vazia sua = captura o oposto. Fim quando um lado esvazia; resto vai ao armazém do outro.');
    Jogo.el('mModo').value = this.modo;
    Jogo.el('mModo').onchange = (e) => { this.modo = e.target.value; this.montar(); };
    Jogo.el('mNovo').onclick = () => { Jogo.clique(); this.montar(); };
    this.desenhar();
  },
  lado(i) { return i < 7 ? 0 : 1; },
  armazem(j) { return j === 0 ? 6 : 13; },
  minhas(i, jog) { return jog === 0 ? i >= 0 && i <= 5 : i >= 7 && i <= 12; },
  desenhar() {
    const t = Jogo.el('tabuleiro');
    let html = '<div class="fileira"><div class="monte"><b>Armazém CPU/top</b><br><span style="font-size:26px">' + this.covas[13] + '</span></div></div><div class="fileira">';
    for (let i = 12; i >= 7; i--) html += '<button type="button" class="carta" data-c="' + i + '">' + this.covas[i] + '</button>';
    html += '</div><div class="fileira">';
    for (let i = 0; i <= 5; i++) html += '<button type="button" class="carta" data-c="' + i + '">' + this.covas[i] + '</button>';
    html += '</div><div class="fileira"><div class="monte"><b>Seu armazém</b><br><span style="font-size:26px">' + this.covas[6] + '</span></div></div>';
    t.innerHTML = html;
    t.querySelectorAll('[data-c]').forEach(b => b.onclick = () => this.jogar(Number(b.getAttribute('data-c'))));
    if (!this.fim) {
      Jogo.estado((this.modo === 'cpu' ? (this.vez === 0 ? 'Sua vez.' : 'Vez da CPU…') : 'Vez do jogador ' + (this.vez + 1) + '.') + ' — você ' + this.covas[6] + ' × ' + this.covas[13] + ' CPU');
      if (this.modo === 'cpu' && this.vez === 1) setTimeout(() => this.jogadaCPU(), 500);
    }
  },
  jogar(i) {
    if (this.fim) return;
    if (this.modo === 'cpu' && this.vez === 1) return;
    if (!this.minhas(i, this.vez) || this.covas[i] === 0) return;
    this.semeia(i);
  },
  semeia(i) {
    const jog = this.vez;
    let n = this.covas[i]; this.covas[i] = 0;
    let pos = i;
    while (n > 0) {
      pos = (pos + 1) % 14;
      if (jog === 0 && pos === 13) continue;
      if (jog === 1 && pos === 6) continue;
      this.covas[pos]++; n--;
    }
    Jogo.clique();
    // captura
    if (pos !== 6 && pos !== 13 && this.minhas(pos, jog) && this.covas[pos] === 1) {
      const op = 12 - pos;
      if (this.covas[op] > 0) {
        this.covas[this.armazem(jog)] += this.covas[op] + 1;
        this.covas[op] = 0; this.covas[pos] = 0;
      }
    }
    if (this.terminou()) { this.encerrar(); return; }
    const deNovo = (jog === 0 && pos === 6) || (jog === 1 && pos === 13);
    if (!deNovo) this.vez = 1 - this.vez;
    this.desenhar();
  },
  terminou() {
    const a = this.covas.slice(0, 6).every(v => v === 0);
    const b = this.covas.slice(7, 12).every(v => v === 0);
    return a || b;
  },
  encerrar() {
    this.fim = true;
    const ra = this.covas.slice(0, 6).reduce((s, v) => s + v, 0);
    const rb = this.covas.slice(7, 12).reduce((s, v) => s + v, 0);
    this.covas[6] += ra; this.covas[13] += rb;
    for (let i = 0; i <= 5; i++) this.covas[i] = 0;
    for (let i = 7; i <= 12; i++) this.covas[i] = 0;
    const a = this.covas[6], b = this.covas[13];
    Jogo.estado('Fim: você ' + a + ' × ' + b + ' CPU. ' + (a > b ? 'Você venceu!' : b > a ? 'CPU venceu.' : 'Empate.'));
    Jogo.vitoria(); this.desenhar();
  },
  jogadaCPU() {
    if (this.fim || this.vez !== 1) return;
    const ops = [];
    for (let i = 7; i <= 12; i++) if (this.covas[i] > 0) ops.push(i);
    if (!ops.length) { this.encerrar(); return; }
    // prefere terminar no armazém
    for (const i of ops) {
      if ((i + this.covas[i]) % 14 === 13 || (i <= 12 && this.covas[i] === 13 - i)) { this.semeia(i); return; }
    }
    this.semeia(ops[Math.floor(Math.random() * ops.length)]);
  }
};

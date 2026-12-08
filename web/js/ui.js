// Toda a manipulação de DOM fica aqui.
const $ = (id) => document.getElementById(id);

export const formatarValor = (centavos) =>
  "R$ " + (centavos / 100).toFixed(2).replace(".", ",");

const ICONES = ["✉️", "📬", "🐦", "⭐", "🚚", "🌎", "📦"];

function criarSelo(valor, indice, aoClicar) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "selo";
  btn.style.setProperty("--cor", `hsl(${(valor * 47) % 360} 60% 40%)`);
  btn.innerHTML =
    `<span class="icone">${ICONES[valor % ICONES.length]}</span>` +
    `<span class="valor">${formatarValor(valor)}</span>`;
  btn.addEventListener("click", () => aoClicar(valor, indice));
  btn.setAttribute("aria-label", `Selo de ${formatarValor(valor)}`);
  return btn;
}

export const ui = {
  renderPlacar(jogo) {
    $("rodada").textContent = jogo.rodada;
    $("nivel").textContent = jogo.nivel + 1;
    $("pontos").textContent = jogo.pontos;
    $("vidaTxt").textContent = `${jogo.vida}%`;
    const barra = $("vidaBar");
    barra.style.width = `${jogo.vida}%`;
    barra.classList.toggle("media", jogo.vida <= 60 && jogo.vida > 30);
    barra.classList.toggle("baixa", jogo.vida <= 30);
  },

  renderRodada(jogo, aoColar, aoRemover) {
    $("trocoValor").textContent = formatarValor(jogo.troco);
    $("gaveta").replaceChildren(...jogo.selosDisponiveis.map((v, i) => criarSelo(v, i, aoColar)));

    this.renderCarta(jogo, aoRemover);
    this.mensagem("");
    $("dicaPerda").textContent = jogo.perdaPorExtra;
    $("btnEntregar").hidden = false;
    $("btnProxima").hidden = true;
    $("btnLimpar").disabled = false;
    $("gaveta").style.pointerEvents = "";
    this.renderPlacar(jogo);
  },

  renderCarta(jogo, aoRemover) {
    $("cartaSelos").replaceChildren(...jogo.carta.map((v, i) => criarSelo(v, i, aoRemover)));
    $("soma").textContent = formatarValor(jogo.soma);
    $("qtd").textContent = jogo.carta.length;
    $("btnEntregar").disabled = !jogo.exato;
    document.querySelector(".carta-info").classList.toggle("excedeu", jogo.excedeu);
  },

  renderTempo(restante, total) {
    $("tempoTxt").textContent = `${restante.toFixed(1)}s`;
    const barra = $("tempoBar");
    const frac = total > 0 ? restante / total : 0;
    barra.style.width = `${frac * 100}%`;
    barra.classList.toggle("urgente", frac <= 0.25);
  },

  mensagem(texto, tipo = "") {
    const el = $("mensagem");
    el.textContent = texto;
    el.className = "mensagem " + tipo;
  },

  tremer() {
    const el = $("cartaSelos");
    el.classList.remove("tremer");
    void el.offsetWidth; // reinicia a animação
    el.classList.add("tremer");
  },

  travarRodada() {
    $("btnEntregar").hidden = true;
    $("btnLimpar").disabled = true;
    $("btnProxima").hidden = false;
    $("gaveta").style.pointerEvents = "none";
    document.querySelectorAll("#cartaSelos .selo").forEach((s) => (s.style.pointerEvents = "none"));
  },

  mostrarGameOver(jogo) {
    $("pontosFinais").textContent = jogo.pontos;
    $("rodadasFinais").textContent = jogo.rodadasCompletas;
    $("gameOver").hidden = false;
  },
  esconderGameOver() { $("gameOver").hidden = true; },
};

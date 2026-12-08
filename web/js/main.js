// Orquestra Jogo (regras) + UI (DOM) + API (Java) + cronômetro.
import { Jogo } from "./game.js";
import { ui, formatarValor } from "./ui.js";
import { buscarMinimo } from "./api.js";

const jogo = new Jogo();
const $ = (id) => document.getElementById(id);

let intervalo = null;
let fimDoTempo = 0;      // instante (performance.now) em que o relógio zera
let encerrada = false;   // evita finalizar a mesma rodada duas vezes

// ---------- Cronômetro ----------
function iniciarCronometro(segundos) {
  pararCronometro();
  fimDoTempo = performance.now() + segundos * 1000;
  intervalo = setInterval(tick, 100);
  tick();
}

function pararCronometro() {
  clearInterval(intervalo);
  intervalo = null;
}

function tick() {
  jogo.tempoRestante = Math.max(0, (fimDoTempo - performance.now()) / 1000);
  ui.renderTempo(jogo.tempoRestante, jogo.tempoTotal);
  if (jogo.tempoRestante <= 0) tempoEsgotado();
}

// ---------- Fluxo da rodada ----------
function iniciarRodada() {
  encerrada = false;
  ui.renderRodada(jogo, colar, remover);
  iniciarCronometro(jogo.tempoTotal);
}

function colar(valor) {
  if (encerrada) return;
  if (!jogo.colar(valor)) {
    ui.mensagem("Esse selo ultrapassaria o valor do troco!", "erro");
    ui.tremer();
    return;
  }
  ui.mensagem("");
  ui.renderCarta(jogo, remover);
}

function remover(_valor, indice) {
  if (encerrada) return;
  jogo.remover(indice);
  ui.renderCarta(jogo, remover);
}

function finalizarRodada() {
  ui.renderPlacar(jogo);
  if (jogo.fimDeJogo) {
    $("btnProxima").hidden = true;
    setTimeout(() => ui.mostrarGameOver(jogo), 1800);
  }
}

async function entregar() {
  if (encerrada) return;
  encerrada = true;
  pararCronometro();
  $("btnEntregar").disabled = true;
  try {
    const { minimo, selos } = await buscarMinimo(jogo.troco, jogo.selosDisponiveis);
    const r = jogo.avaliar(minimo);
    ui.travarRodada();

    if (r.perfeito) {
      ui.mensagem(`✅ Perfeito! ${r.usados} selos — o mínimo possível. +${r.ganho} pontos (bônus de tempo: ${r.bonus}).`, "ok");
    } else {
      const otimo = selos.map(formatarValor).join(" + ");
      ui.mensagem(
        `Você usou ${r.usados} selos, mas o mínimo era ${r.minimo} (${otimo}). ` +
        `${r.extras} selo(s) a mais: -${r.perda}% de vida, +${r.ganho} pontos.`, "erro");
      ui.tremer();
    }
    finalizarRodada();
  } catch (e) {
    // Falha de rede: devolve o jogo ao jogador com o tempo que sobrou.
    encerrada = false;
    ui.mensagem("Erro ao falar com o servidor Java: " + e.message, "erro");
    $("btnEntregar").disabled = !jogo.exato;
    iniciarCronometro(jogo.tempoRestante);
  }
}

async function tempoEsgotado() {
  if (encerrada) return;
  encerrada = true;
  pararCronometro();
  ui.travarRodada();

  const perda = jogo.estourouTempo();
  let dica = "";
  try {
    const { minimo, selos } = await buscarMinimo(jogo.troco, jogo.selosDisponiveis);
    dica = ` O mínimo era ${minimo} selo(s): ${selos.map(formatarValor).join(" + ")}.`;
  } catch { /* sem dica se o servidor falhar */ }

  ui.mensagem(`⏰ Tempo esgotado! -${perda}% de vida.${dica}`, "erro");
  ui.tremer();
  finalizarRodada();
}

$("btnEntregar").addEventListener("click", entregar);
$("btnLimpar").addEventListener("click", () => { if (encerrada) return; jogo.limpar(); ui.renderCarta(jogo, remover); ui.mensagem(""); });
$("btnProxima").addEventListener("click", () => { jogo.novaRodada(); iniciarRodada(); });
$("btnReiniciar").addEventListener("click", () => { ui.esconderGameOver(); jogo.reiniciar(); iniciarRodada(); });

iniciarRodada();

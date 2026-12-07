// Orquestra Jogo (regras) + UI (DOM) + API (Java).
import { Jogo } from "./game.js";
import { ui, formatarValor } from "./ui.js";
import { buscarMinimo } from "./api.js";

const jogo = new Jogo();
const $ = (id) => document.getElementById(id);

function iniciarRodada() {
  ui.renderRodada(jogo, colar, remover);
}

function colar(valor) {
  if (!jogo.colar(valor)) {
    ui.mensagem("Esse selo ultrapassaria o valor do troco!", "erro");
    ui.tremer();
    return;
  }
  ui.mensagem("");
  ui.renderCarta(jogo, remover);
}

function remover(_valor, indice) {
  jogo.remover(indice);
  ui.renderCarta(jogo, remover);
}

async function entregar() {
  $("btnEntregar").disabled = true;
  try {
    const { minimo, selos } = await buscarMinimo(jogo.troco, jogo.selosDisponiveis);
    const r = jogo.avaliar(minimo);
    ui.renderPlacar(jogo);
    ui.travarRodada();

    if (r.perfeito) {
      ui.mensagem(`✅ Perfeito! ${r.usados} selos — é o mínimo possível. +${r.ganho} pontos.`, "ok");
    } else {
      const otimo = selos.map(formatarValor).join(" + ");
      ui.mensagem(
        `Você usou ${r.usados} selos, mas o mínimo era ${r.minimo} (${otimo}). ` +
        `${r.extras} selo(s) a mais: -${r.perda}% de vida, +${r.ganho} pontos.`, "erro");
      ui.tremer();
    }

    if (jogo.fimDeJogo) {
      $("btnProxima").hidden = true;
      setTimeout(() => ui.mostrarGameOver(jogo), 1800);
    }
  } catch (e) {
    ui.mensagem("Erro ao falar com o servidor Java: " + e.message, "erro");
    $("btnEntregar").disabled = !jogo.exato;
  }
}

$("btnEntregar").addEventListener("click", entregar);
$("btnLimpar").addEventListener("click", () => { jogo.limpar(); ui.renderCarta(jogo, remover); ui.mensagem(""); });
$("btnProxima").addEventListener("click", () => { jogo.novaRodada(); iniciarRodada(); });
$("btnReiniciar").addEventListener("click", () => { ui.esconderGameOver(); jogo.reiniciar(); iniciarRodada(); });

iniciarRodada();

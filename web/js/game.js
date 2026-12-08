// Estado e regras do jogo (sem nenhuma manipulação de DOM).
import {
  VIDA_INICIAL, PERDA_POR_SELO_EXTRA, PERDA_ACRESCIMO_POR_NIVEL, PONTOS_BASE, PONTOS_POR_ERRO,
  RODADAS_POR_NIVEL, NIVEIS, TEMPO_INICIAL, TEMPO_REDUCAO_POR_RODADA, TEMPO_MINIMO,
  PERDA_TEMPO_ESGOTADO, BONUS_TEMPO_MAX, CRESCIMENTO_TROCO_POR_RODADA, TROCO_LIMITE,
} from "./config.js";

const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export class Jogo {
  constructor() { this.reiniciar(); }

  reiniciar() {
    this.vida = VIDA_INICIAL;
    this.pontos = 0;
    this.rodada = 0;
    this.rodadasCompletas = 0;
    this.novaRodada();
  }

  novaRodada() {
    this.rodada++;
    this.nivel = Math.min(Math.floor((this.rodada - 1) / RODADAS_POR_NIVEL), NIVEIS.length - 1);
    const cfg = NIVEIS[this.nivel];

    // O troco cresce gradualmente, mesmo dentro do mesmo nível.
    const extra = Math.floor((this.rodada - 1) * CRESCIMENTO_TROCO_POR_RODADA);
    const trocoMax = Math.min(cfg.trocoMax + extra, TROCO_LIMITE);
    const trocoMin = Math.min(cfg.trocoMin + Math.floor(extra / 2), trocoMax - 5);

    this.selosDisponiveis = [...cfg.selos];
    this.troco = aleatorio(trocoMin, trocoMax);
    this.carta = [];

    // O relógio encurta a cada rodada.
    this.tempoTotal = Math.max(TEMPO_MINIMO, TEMPO_INICIAL - (this.rodada - 1) * TEMPO_REDUCAO_POR_RODADA);
    this.tempoRestante = this.tempoTotal;
  }

  /** % de vida perdida por cada selo extra no nível atual. */
  get perdaPorExtra() { return PERDA_POR_SELO_EXTRA + this.nivel * PERDA_ACRESCIMO_POR_NIVEL; }

  get soma() { return this.carta.reduce((a, b) => a + b, 0); }
  get exato() { return this.soma === this.troco; }
  get excedeu() { return this.soma > this.troco; }
  get fimDeJogo() { return this.vida <= 0; }

  colar(valor) {
    if (this.soma + valor > this.troco) return false; // não passa do troco
    this.carta.push(valor);
    return true;
  }

  remover(indice) { this.carta.splice(indice, 1); }
  limpar() { this.carta = []; }

  /** Compara a resposta com o mínimo calculado pelo Java e aplica penalidades/bônus. */
  avaliar(minimo) {
    const usados = this.carta.length;
    const extras = Math.max(0, usados - minimo);
    const perda = extras * this.perdaPorExtra;
    const perfeito = extras === 0;

    this.vida = Math.max(0, this.vida - perda);
    const bonus = perfeito ? Math.round(BONUS_TEMPO_MAX * (this.tempoRestante / this.tempoTotal)) : 0;
    const ganho = Math.max(0, PONTOS_BASE - extras * PONTOS_POR_ERRO) + bonus;
    this.pontos += ganho;
    if (!this.fimDeJogo) this.rodadasCompletas++;

    return { usados, minimo, extras, perda, ganho, bonus, perfeito };
  }

  /** O tempo acabou: sem pontos e com perda fixa de vida. */
  estourouTempo() {
    this.vida = Math.max(0, this.vida - PERDA_TEMPO_ESGOTADO);
    return PERDA_TEMPO_ESGOTADO;
  }
}

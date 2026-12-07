// Estado e regras do jogo (sem nenhuma manipulação de DOM).
import {
  VIDA_INICIAL, PERDA_POR_SELO_EXTRA, PONTOS_BASE, PONTOS_POR_ERRO, RODADAS_POR_NIVEL, NIVEIS,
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
    const nivel = Math.min(Math.floor((this.rodada - 1) / RODADAS_POR_NIVEL), NIVEIS.length - 1);
    const cfg = NIVEIS[nivel];
    this.selosDisponiveis = [...cfg.selos];
    this.troco = aleatorio(cfg.trocoMin, cfg.trocoMax);
    this.carta = [];
  }

  get soma() { return this.carta.reduce((a, b) => a + b, 0); }
  get exato() { return this.soma === this.troco; }
  get excedeu() { return this.soma > this.troco; }
  get fimDeJogo() { return this.vida <= 0; }

  colar(valor) {
    // impede colar selos além do troco
    if (this.soma + valor > this.troco) return false;
    this.carta.push(valor);
    return true;
  }

  remover(indice) { this.carta.splice(indice, 1); }
  limpar() { this.carta = []; }

  /** Compara a resposta do jogador com o mínimo calculado pelo Java e aplica penalidades. */
  avaliar(minimo) {
    const usados = this.carta.length;
    const extras = Math.max(0, usados - minimo);
    const perda = extras * PERDA_POR_SELO_EXTRA;

    this.vida = Math.max(0, this.vida - perda);
    const ganho = Math.max(0, PONTOS_BASE - extras * PONTOS_POR_ERRO);
    this.pontos += ganho;
    if (!this.fimDeJogo) this.rodadasCompletas++;

    return { usados, minimo, extras, perda, ganho, perfeito: extras === 0 };
  }
}

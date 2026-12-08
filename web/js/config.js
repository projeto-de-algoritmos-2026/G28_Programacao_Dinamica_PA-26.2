// Parâmetros do jogo — ajuste aqui sem mexer na lógica.
export const VIDA_INICIAL = 100;
export const PERDA_POR_SELO_EXTRA = 10;      // % de vida perdida por selo extra no nível 1
export const PERDA_ACRESCIMO_POR_NIVEL = 2;  // a cada nível, cada selo extra dói 2% a mais
export const PONTOS_BASE = 100;              // pontos por rodada concluída
export const PONTOS_POR_ERRO = 25;           // desconto de pontos por selo extra (mínimo 0)
export const RODADAS_POR_NIVEL = 3;

// ----- Tempo -----
export const TEMPO_INICIAL = 40;             // segundos na rodada 1
export const TEMPO_REDUCAO_POR_RODADA = 1.5; // segundos a menos a cada rodada
export const TEMPO_MINIMO = 10;              // o relógio nunca fica menor que isso
export const PERDA_TEMPO_ESGOTADO = 20;      // % de vida perdida se o tempo acabar
export const BONUS_TEMPO_MAX = 50;           // bônus máximo por rapidez (só em acerto perfeito)

// ----- Troco crescente -----
export const CRESCIMENTO_TROCO_POR_RODADA = 2; // o troco máximo sobe a cada rodada
export const TROCO_LIMITE = 150;

// Os níveis mais altos usam conjuntos "não canônicos", onde a estratégia gulosa
// (sempre pegar o maior selo) NÃO dá a resposta ótima — é aí que a PD brilha.
export const NIVEIS = [
  { selos: [1, 2, 5, 10],      trocoMin: 6,  trocoMax: 30 },
  { selos: [1, 5, 10, 25],     trocoMin: 20, trocoMax: 60 },
  { selos: [1, 4, 6],          trocoMin: 8,  trocoMax: 40 },
  { selos: [1, 3, 4, 9],       trocoMin: 12, trocoMax: 50 },
  { selos: [1, 5, 12, 20],     trocoMin: 24, trocoMax: 70 },
  { selos: [1, 7, 10, 13, 30], trocoMin: 25, trocoMax: 90 },
];

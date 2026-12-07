import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Algoritmo de programação dinâmica (Coin Change) que calcula o
 * número MÍNIMO de selos necessários para formar um valor de troco.
 *
 * dp[0] = 0
 * dp[v] = 1 + min(dp[v - s]) para cada selo s <= v
 *
 * Complexidade: O(troco * quantidade de tipos de selo).
 */
public final class TrocoSolver {

    public record Resultado(int minimo, List<Integer> selos) {}

    private TrocoSolver() {}

    /** Retorna null se o troco for impossível de formar com os selos dados. */
    public static Resultado resolver(int troco, int[] selos) {
        if (troco < 0) throw new IllegalArgumentException("Troco não pode ser negativo.");
        if (selos == null || selos.length == 0) throw new IllegalArgumentException("Informe ao menos um selo.");
        for (int s : selos) {
            if (s <= 0) throw new IllegalArgumentException("Valores de selo devem ser positivos.");
        }

        final int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[troco + 1];
        int[] escolhido = new int[troco + 1]; // selo usado para chegar em cada valor (reconstrução)

        for (int v = 1; v <= troco; v++) {
            dp[v] = INF;
            for (int s : selos) {
                if (s <= v && dp[v - s] + 1 < dp[v]) {
                    dp[v] = dp[v - s] + 1;
                    escolhido[v] = s;
                }
            }
        }

        if (dp[troco] >= INF) return null;

        List<Integer> usados = new ArrayList<>();
        for (int v = troco; v > 0; v -= escolhido[v]) {
            usados.add(escolhido[v]);
        }
        Collections.sort(usados, Collections.reverseOrder());
        return new Resultado(dp[troco], usados);
    }
}

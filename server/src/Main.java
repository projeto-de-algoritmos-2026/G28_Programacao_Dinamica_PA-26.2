import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Servidor HTTP leve:
 *   GET /api/minimo?troco=37&selos=1,5,6,9  -> {"minimo":5,"selos":[...]}
 *   GET /...                                -> arquivos estáticos da pasta web/
 *
 * Uso: java -cp out Main [pastaWeb] [porta]
 */
public class Main {

    public static void main(String[] args) throws IOException {
        Path webDir = Path.of(args.length > 0 ? args[0] : "web").toAbsolutePath().normalize();
        int porta = args.length > 1 ? Integer.parseInt(args[1]) : 8080;

        HttpServer server = HttpServer.create(new InetSocketAddress(porta), 0);
        server.createContext("/api/minimo", Main::handleMinimo);
        server.createContext("/", ex -> handleStatic(ex, webDir));
        server.start();

        System.out.println("Correios do Troco rodando em http://localhost:" + porta);
        System.out.println("Servindo arquivos de: " + webDir);
    }

    // ---------- API ----------
    private static void handleMinimo(HttpExchange ex) throws IOException {
        try {
            Map<String, String> q = parseQuery(ex.getRequestURI().getRawQuery());
            int troco = Integer.parseInt(q.getOrDefault("troco", ""));
            if (troco > 100_000) throw new IllegalArgumentException("Troco muito grande.");

            String[] partes = q.getOrDefault("selos", "").split(",");
            int[] selos = new int[partes.length];
            for (int i = 0; i < partes.length; i++) selos[i] = Integer.parseInt(partes[i].trim());

            TrocoSolver.Resultado r = TrocoSolver.resolver(troco, selos);
            if (r == null) {
                enviar(ex, 422, "application/json", "{\"erro\":\"Troco impossível com estes selos.\"}");
                return;
            }
            String lista = r.selos().stream().map(String::valueOf).collect(Collectors.joining(","));
            enviar(ex, 200, "application/json",
                    "{\"minimo\":" + r.minimo() + ",\"selos\":[" + lista + "]}");
        } catch (IllegalArgumentException e) { // inclui NumberFormatException
            enviar(ex, 400, "application/json", "{\"erro\":\"Parâmetros inválidos.\"}");
        }
    }

    private static Map<String, String> parseQuery(String raw) {
        Map<String, String> map = new HashMap<>();
        if (raw == null) return map;
        for (String par : raw.split("&")) {
            String[] kv = par.split("=", 2);
            String k = URLDecoder.decode(kv[0], StandardCharsets.UTF_8);
            String v = kv.length > 1 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "";
            map.put(k, v);
        }
        return map;
    }

    // ---------- Arquivos estáticos ----------
    private static void handleStatic(HttpExchange ex, Path webDir) throws IOException {
        String caminho = ex.getRequestURI().getPath();
        if (caminho.equals("/")) caminho = "/index.html";

        Path arquivo = webDir.resolve(caminho.substring(1)).normalize();
        if (!arquivo.startsWith(webDir) || !Files.isRegularFile(arquivo)) {
            enviar(ex, 404, "text/plain; charset=utf-8", "404 - Não encontrado");
            return;
        }
        byte[] dados = Files.readAllBytes(arquivo);
        ex.getResponseHeaders().set("Content-Type", mime(arquivo.toString()));
        ex.sendResponseHeaders(200, dados.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(dados); }
    }

    private static String mime(String nome) {
        if (nome.endsWith(".html")) return "text/html; charset=utf-8";
        if (nome.endsWith(".css"))  return "text/css; charset=utf-8";
        if (nome.endsWith(".js"))   return "text/javascript; charset=utf-8";
        if (nome.endsWith(".svg"))  return "image/svg+xml";
        if (nome.endsWith(".png"))  return "image/png";
        return "application/octet-stream";
    }

    private static void enviar(HttpExchange ex, int status, String tipo, String corpo) throws IOException {
        byte[] bytes = corpo.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", tipo.contains("charset") ? tipo : tipo + "; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }
}

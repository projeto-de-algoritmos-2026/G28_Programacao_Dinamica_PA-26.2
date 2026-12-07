// Comunicação com o servidor Java (algoritmo de programação dinâmica).
export async function buscarMinimo(troco, selos) {
  const url = `/api/minimo?troco=${troco}&selos=${selos.join(",")}`;
  const resp = await fetch(url);
  const dados = await resp.json();
  if (!resp.ok) throw new Error(dados.erro || "Erro ao consultar o servidor.");
  return dados; // { minimo, selos: [...] }
}

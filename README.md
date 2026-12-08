# G28_Programacao_Dinamica_PA-26.2

# Jogo dos Selos: Uma mistura de velocidade e estratégia

## Alunos

| Matrícula | Aluno |
| -- | -- |
| 231026302 | Caio Lucas Messias Sabino |
| 231027201 | João Igor Pereira da Costa |

> **Correios do Troco** é um jogo web em que você trabalha no balcão dos
> correios e precisa devolver o troco dos clientes em **selos**, usando o
> **menor número de selos possível**. Quem confere a sua resposta é um
> servidor Java que resolve o problema do troco (*Coin Change*) com
> **programação dinâmica**.

---

## Sobre o Projeto

Dado um valor de troco `V` e um conjunto de tipos de selo
`S = {s1, s2, ..., sk}` (com quantidade ilimitada de cada um), o problema é
achar a **menor quantidade de selos** cuja soma seja exatamente `V`.

A estratégia gulosa (sempre pegar o maior selo que cabe) funciona em
sistemas "canônicos", como as moedas do real, mas **falha** em muitos
outros conjuntos. Com os selos `{1, 4, 6}` e troco `8`:

| Estratégia | Selos usados | Quantidade |
| :-- | :-- | :--: |
| Gulosa | 6 + 1 + 1 | 3 |
| Programação dinâmica | 4 + 4 | **2** |

A programação dinâmica resolve isso montando a resposta de baixo para cima,
do valor `0` até `V`:

1. **Caso base:** `dp[0] = 0`, pois troco zero não precisa de selo nenhum.
2. **Recorrência:** para cada valor `v` de `1` até `V`, testa todos os
   selos `s ≤ v` e fica com o melhor:

   ```
   dp[v] = 1 + min( dp[v - s] )   para todo selo s ≤ v
   ```

3. **Reconstrução:** além de `dp[v]`, o algoritmo guarda em `escolhido[v]`
   qual selo deu o mínimo. Para listar os selos da resposta ótima, basta
   seguir `v → v - escolhido[v]` até chegar em `0`.
4. **Troco impossível:** se `dp[V]` continuar "infinito" no fim, não existe
   combinação de selos que forme o valor.

**Complexidade:** O(V · k) de tempo e O(V) de memória, onde `V` é o valor do
troco e `k` é o número de tipos de selo.

### Como o jogo funciona

* A cada rodada aparece um troco e uma gaveta com os tipos de selo
  disponíveis. Você clica nos selos para colá-los na carta (e clica de novo
  para tirá-los). O jogo não deixa a soma passar do troco.
* Quando a soma bate exatamente com o troco, o botão **Entregar troco** é
  liberado. O frontend pergunta ao servidor Java qual é o mínimo e compara
  com a sua resposta.
* **Acertou o mínimo:** +100 pontos.
* **Usou selos a mais:** cada selo extra tira **10% de vida** e 25 dos 100
  pontos da rodada, e o jogo mostra qual era a combinação ótima.
* Quando a vida chega a 0%, acaba o expediente.
* A cada 3 rodadas o nível sobe. Os primeiros níveis usam conjuntos em que
  o guloso acerta; os últimos usam conjuntos em que **o guloso erra**, e
  aí só pensando como a PD para não perder vida:

| Nível | Rodadas | Selos (centavos) | Troco (centavos) |
| :--: | :--: | :-- | :--: |
| 1 | 1 a 3 | 1, 2, 5, 10 | 6 a 30 |
| 2 | 4 a 6 | 1, 5, 10, 25 | 20 a 60 |
| 3 | 7 a 9 | 1, 4, 6 | 8 a 40 |
| 4 | 10 a 12 | 1, 3, 4, 9 | 12 a 50 |
| 5 | 13 a 15 | 1, 5, 12, 20 | 24 a 70 |
| 6 | 16 em diante | 1, 7, 10, 13, 30 | 25 a 90 |

Os níveis ficam em `web/js/config.js` e podem ser ajustados sem mexer na
lógica.

---

## Screenshots

| Montando a carta | Acerto perfeito |
| :---: | :---: |
| ![Rodada 1 com a carta pela metade](docs/img/inicio.png) | ![Troco entregue com o mínimo de selos](docs/img/perfeito.png) |

| Guloso perde para a PD | Fim de expediente |
| :---: | :---: |
| ![Jogada gulosa 6+1+1 contra o ótimo 4+4](docs/img/guloso.png) | ![Tela de fim de jogo](docs/img/fim.png) |

---

## Pré-requisitos e Instalação

* **Linguagem:** Java 17 ou superior (testado em Java 21)
* **Navegador:** qualquer navegador moderno
* Sem dependências externas: não precisa de Maven, Gradle nem Node. O
  servidor usa só o `com.sun.net.httpserver` que já vem no JDK.

### Como rodar

```bash
# Clone este repositório
git clone https://github.com/projeto-de-algoritmos-2026/G28_Programacao_Dinamica_PA-26.2.git

# Entre na pasta do projeto
cd G28_Programacao_Dinamica_PA-26.2

# Compile o servidor
javac -d out server/src/*.java

# Rode o servidor (serve a pasta web/ e a API)
java -cp out Main web
```

Depois abra `http://localhost:8080` no navegador.

O servidor recebe dois argumentos opcionais: a pasta do frontend e a porta.
Para usar outra porta: `java -cp out Main web 9090`.

> Rode os comandos a partir da raiz do repositório, porque o caminho
> `web` é relativo à pasta atual.

### Como testar

**No jogo:** com o servidor rodando, abra `http://localhost:8080` e jogue.
Para ver a PD vencendo o guloso, chegue ao nível 3 (rodada 7) e tente montar
um troco como `R$ 0,08` com o maior selo primeiro (`6 + 1 + 1`): o jogo
desconta vida e mostra a resposta ótima `4 + 4`.

**Na API:** com o servidor rodando, em outro terminal:

```bash
# Caso em que o guloso erra: o mínimo é 2 selos (4 + 4)
curl "http://localhost:8080/api/minimo?troco=8&selos=1,4,6"
# {"minimo":2,"selos":[4,4]}

# Troco impossível de formar (só selos pares para um valor ímpar)
curl "http://localhost:8080/api/minimo?troco=7&selos=2,4"
# {"erro":"Troco impossível com estes selos."}

# Parâmetro inválido
curl "http://localhost:8080/api/minimo?troco=abc&selos=1"
# {"erro":"Parâmetros inválidos."}
```

---
## API

A rota é `GET` e responde JSON.

- `/api/minimo?troco=37&selos=1,5,6,9`: número mínimo de selos para formar
  o troco e quais são eles, em ordem decrescente.
  - `200`: `{"minimo": 5, "selos": [9, 9, 9, 9, 1]}`
  - `400`: parâmetros inválidos (não numéricos, selo `≤ 0`, troco negativo
    ou maior que `100000`).
  - `422`: não existe combinação de selos que forme o troco.

## [Vídeo](https://drive.google.com/file/d/1jB3RFzNQLdvKKfW3mw9aWy7r-PdXMqXr/view?usp=drive_link)

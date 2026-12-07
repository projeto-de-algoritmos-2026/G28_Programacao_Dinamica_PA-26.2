# G28_Programacao_Dinamica_PA-26.2

# Mediana das Medianas: Seleção Linear no Pior Caso

## Alunos

| Matrícula | Aluno |
| -- | -- |
| 231026302 | Caio Lucas Messias Sabino |
| 231027201 | João Igor Pereira da Costa |

> Implementação e visualização do algoritmo de **seleção do k-ésimo menor
> elemento** pela técnica de **mediana das medianas** (divisão e conquista),
> com passo a passo interativo, um QuickSort que usa esse pivô e uma
> comparação de custo com o QuickSelect tradicional.

---

## Sobre o Projeto

Dado um vetor de `n` inteiros e uma posição `k`, o problema é achar o
elemento que ficaria na posição `k` se o vetor estivesse ordenado, sem
precisar ordená-lo. O QuickSelect resolve isso em O(n) **em média**, mas um
pivô ruim (por exemplo, sempre o primeiro elemento de um vetor já ordenado)
leva a O(n²). A **mediana das medianas** (Blum, Floyd, Pratt, Rivest e
Tarjan, 1973) escolhe um pivô que **garante** O(n) no pior caso:

1. **Dividir:** separa o vetor em grupos de 5 elementos e ordena cada grupo
   (insertion sort, custo constante por grupo) para pegar sua mediana.
2. **Conquistar o pivô:** acha, **recursivamente**, a mediana dessas
   `n/5` medianas. Ela é o pivô.
3. **Particionar:** divide o vetor em *menores*, *iguais* e *maiores* que o
   pivô.
4. **Conquistar:** se `k` cai nos iguais, o pivô é a resposta; senão,
   continua recursivamente **apenas** na parte que contém a posição `k`.

O pivô escolhido é maior que pelo menos ~3n/10 elementos e menor que pelo
menos ~3n/10, então cada passo descarta ao menos 30% do vetor. A recorrência
fica:

```
T(n) ≤ T(n/5) + T(7n/10) + O(n)   =>   T(n) = O(n)
```

pois `1/5 + 7/10 < 1`.

Além da seleção, o projeto traz:

* **QuickSort com pivô MoM:** usa a mediana exata (achada pela mediana das
  medianas) como pivô, o que deixa as partições sempre equilibradas e
  garante O(n log n) no pior caso.
* **Comparação de algoritmos:** roda, sobre a mesma entrada gerada, a
  mediana das medianas, o QuickSelect com pivô aleatório, o QuickSelect com
  pivô no primeiro elemento e a ordenação com `Arrays.sort`, contando
  comparações e medindo tempo.

**Exemplo em que o pivô ingênuo falha:** com `n = 20000` e o vetor já
ordenado, buscar a mediana com o QuickSelect de pivô no primeiro elemento
faz cerca de **150 milhões** de comparações (n²/2), enquanto a mediana das
medianas faz cerca de **150 mil** (linear).

---

## Screenshots

| Seleção passo a passo | QuickSort com pivô MoM | Comparação de algoritmos |
| :---: | :---: | :---: |
| ![Screenshot 1](public/img/selecao.png) | ![Screenshot 2](public/img/ordenacao.png) | ![Screenshot 3](public/img/comparacao.png) |

---

## Pré-requisitos e Instalação

* **Linguagem:** Java 17 ou superior (testado em Java 21)
* Sem dependências externas: não precisa de Maven, Gradle ou Node

### Como rodar

```bash
# Clone este repositório
git clone https://github.com/projeto-de-algoritmos-2026/G28_Dividir-e-Conquistar_MedianaDasMedianas_PA-26.2-.git

# Entre na pasta do projeto
cd G28_Dividir-e-Conquistar_MedianaDasMedianas_PA-26.2-

# Compile e rode o servidor
javac -d out src/*.java
java -cp out ServidorMain
```

Depois abra `http://localhost:8080` no navegador. Para usar outra porta:
`java -cp out ServidorMain 9090`.

### Rodar os testes

```bash
javac -d out src/*.java test/MedianaTest.java && java -cp out MedianaTest
```

---

## Estrutura

```
src/
  MedianaDasMedianas.java  - algoritmo de seleção (k-ésimo menor) com pivô MoM
  Grupos.java              - divisão em grupos de 5, insertion sort e mediana do grupo
  Particao.java            - partição em menores / iguais / maiores que o pivô
  Rodada.java              - registro de cada chamada recursiva (passo a passo)
  Contador.java            - contador de comparações
  QuickSortMoM.java        - QuickSort usando a mediana das medianas como pivô
  QuickSelect.java         - QuickSelect clássico (pivô 1º elemento ou aleatório)
  Comparador.java          - gera entradas e compara os algoritmos
  Json.java                - montagem de JSON sem bibliotecas
  ServidorMediana.java     - servidor HTTP (API) e arquivos estáticos
  ServidorMain.java        - ponto de entrada
test/
  MedianaTest.java         - testes dos algoritmos
public/
  index.html, styles.css, script.js - frontend
  img/                     - screenshots
```

## API

Todas as rotas são `GET` e respondem JSON.

- `/api/selecionar?vetor=7,2,9,4&k=2`: k-ésimo menor elemento, com
  conferência por ordenação, número de comparações e o passo a passo de
  cada chamada recursiva (para vetores de até 300 elementos).
- `/api/ordenar?vetor=7,2,9,4`: vetor ordenado pelo QuickSort com pivô MoM
  e as partições feitas.
- `/api/comparar?n=5000&tipo=ordenado&k=10`: gera uma entrada (`aleatorio`,
  `ordenado`, `decrescente` ou `repetidos`, com `n` até 20000) e compara os
  algoritmos. Sem `k`, busca a mediana.
- `/api/gerar?n=25&tipo=aleatorio`: gera um vetor para preencher o campo
  de entrada.

O frontend também aceita parâmetros na URL para abrir já executando, por
exemplo `http://localhost:8080/?aba=comparacao&n=20000&tipo=ordenado&executar`.

## [Vídeo]()

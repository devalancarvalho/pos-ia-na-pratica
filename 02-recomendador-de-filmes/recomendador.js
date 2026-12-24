// Toda a lógica de recomendação. Funciona no navegador e no Node.
const GENEROS = ["acao", "aventura", "animacao", "comedia", "drama", "fantasia", "ficcao", "romance", "suspense", "terror"];

// Pesos: gênero importa mais que a época do filme
const PESO_GENERO = 1.0;
const PESO_ANO = 0.3;

// 1. Cada filme vira uma lista de números (vetor)
function vetorDoFilme(filme) {
  const generos = GENEROS.map((g) => (filme.generos.includes(g) ? PESO_GENERO : 0)); // 0 ou 1
  const ano = ((filme.ano - 1980) / (2020 - 1980)) * PESO_ANO; // normalizado
  return [...generos, ano];
}

// 2. O gosto da pessoa é a média dos vetores dos filmes que ela curtiu
function vetorDoUsuario(curtidos) {
  const vetores = curtidos.map(vetorDoFilme);
  return vetores[0].map((_, i) => vetores.reduce((soma, v) => soma + v[i], 0) / vetores.length);
}

// Sorteio com semente: os dados de treino são sempre os mesmos (os pesos iniciais da rede não)
function sorteador(semente) {
  return () => {
    semente = (semente * 16807) % 2147483647;
    return (semente - 1) / 2147483646;
  };
}

// 3. Dados de treino INVENTADOS: pessoas que gostam de 1 ou 2 gêneros
function gerarExemplos(filmes, quantidade, semente) {
  const sorte = sorteador(semente);
  const entradas = [];
  const respostas = [];
  for (let p = 0; p < quantidade; p++) {
    const gostos = [GENEROS[Math.floor(sorte() * GENEROS.length)]];
    if (sorte() > 0.5) gostos.push(GENEROS[Math.floor(sorte() * GENEROS.length)]);
    const gostaria = (f) => f.generos.some((g) => gostos.includes(g));

    const favoritos = filmes.filter(gostaria).sort(() => sorte() - 0.5).slice(0, 1 + Math.floor(sorte() * 3));
    const usuario = vetorDoUsuario(favoritos);

    // Pares [pessoa, filme]: 1 = gostaria, 0 = não gostaria
    for (const filme of filmes) {
      if (favoritos.includes(filme)) continue;
      entradas.push([...usuario, ...vetorDoFilme(filme)]);
      respostas.push([gostaria(filme) ? 1 : 0]);
    }
  }
  return { entradas, respostas };
}

// 4. A rede neural aprende a dar uma nota de 0 a 1 para cada par
async function treinar(tf, filmes, aoTerminarEpoca) {
  const { entradas, respostas } = gerarExemplos(filmes, 300, 42);
  const xs = tf.tensor2d(entradas);
  const ys = tf.tensor2d(respostas);

  const modelo = tf.sequential();
  modelo.add(tf.layers.dense({ inputShape: [entradas[0].length], units: 32, activation: "relu" }));
  modelo.add(tf.layers.dense({ units: 16, activation: "relu" }));
  modelo.add(tf.layers.dense({ units: 1, activation: "sigmoid" }));
  modelo.compile({ optimizer: tf.train.adam(0.01), loss: "binaryCrossentropy", metrics: ["accuracy"] });

  await modelo.fit(xs, ys, {
    epochs: 15,
    batchSize: 128,
    shuffle: true,
    verbose: 0,
    callbacks: { onEpochEnd: aoTerminarEpoca },
  });
  xs.dispose();
  ys.dispose();
  return modelo;
}

// 5. Dá nota para os filmes que a pessoa ainda não escolheu e ordena
function recomendar(tf, modelo, filmes, curtidos, quantos = 5) {
  if (curtidos.length === 0) return []; // cold start: sem escolhas, não há gosto para medir
  const usuario = vetorDoUsuario(curtidos);
  const candidatos = filmes.filter((f) => !curtidos.includes(f));
  const notas = tf.tidy(() =>
    modelo.predict(tf.tensor2d(candidatos.map((f) => [...usuario, ...vetorDoFilme(f)]))).dataSync()
  );
  return candidatos
    .map((filme, i) => ({ filme, nota: notas[i] }))
    .sort((a, b) => b.nota - a.nota)
    .slice(0, quantos);
}

if (typeof module !== "undefined") {
  module.exports = { GENEROS, vetorDoFilme, vetorDoUsuario, gerarExemplos, treinar, recomendar };
}

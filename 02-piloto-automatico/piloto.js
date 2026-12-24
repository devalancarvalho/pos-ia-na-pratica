// Visão computacional + rede neural que aprende a dirigir imitando um "professor"
const VL = 32, VA = 24; // a IA enxerga a tela em 32 x 24 pixels
const tela = document.createElement("canvas");
tela.width = VL; tela.height = VA;
const olho = tela.getContext("2d", { willReadFrequently: true });

function enxergar(c) {
  desenhar(olho, VL, VA, c);
  const p = olho.getImageData(0, 0, VL, VA).data;
  const v = new Float32Array(VL * VA * 3);
  for (let i = 0, j = 0; i < p.length; i += 4) { v[j++] = p[i] / 255; v[j++] = p[i + 1] / 255; v[j++] = p[i + 2] / 255; }
  return v;
}

// O professor usa os dados internos do jogo (a rede NÃO tem acesso a eles)
function professor(c) {
  let alvo = 0;
  const perto = c.rivais.filter((r) => !r.batido && r.z - c.z > -0.5 && r.z - c.z < 24).sort((a, b) => a.z - b.z)[0];
  if (perto) alvo = perto.x > 0.1 ? -0.3 : perto.x < -0.1 ? 0.3 : c.x >= 0 ? 0.6 : -0.6;
  const erro = alvo - c.x + curva(c, c.z) * 0.15;
  return erro > 0.07 ? 1 : erro < -0.07 ? -1 : 0;
}

// Dobra os exemplos espelhando a imagem (esquerda vira direita)
function espelhar(v) {
  const e = new Float32Array(v.length);
  for (let y = 0; y < VA; y++) for (let x = 0; x < VL; x++) for (let k = 0; k < 3; k++)
    e[(y * VL + x) * 3 + k] = v[(y * VL + (VL - 1 - x)) * 3 + k];
  return e;
}

function coletar(dados, quantidade, motorista, semente) {
  const sorte = sorteador(semente);
  let n = semente, c = novaCorrida(n);
  for (let i = 0; i < quantidade; i++) {
    const v = enxergar(c), certo = professor(c);
    dados.push([v, certo + 1], [espelhar(v), 1 - certo]);
    let volante = motorista(c, v);
    if (sorte() < 0.15) volante = Math.floor(sorte() * 3) - 1; // erros de propósito, para aprender a corrigir
    passo(c, volante);
    if (c.z >= CHEGADA) c = novaCorrida(++n);
  }
}

function criarRede(tf) {
  const m = tf.sequential();
  m.add(tf.layers.dense({ inputShape: [VL * VA * 3], units: 48, activation: "relu" }));
  m.add(tf.layers.dense({ units: 24, activation: "relu" }));
  m.add(tf.layers.dense({ units: 3, activation: "softmax" })); // esquerda, reto, direita
  m.compile({ optimizer: tf.train.adam(0.001), loss: "categoricalCrossentropy", metrics: ["accuracy"] });
  return m;
}

function decidir(tf, m, v) {
  return tf.tidy(() => m.predict(tf.tensor2d(v, [1, v.length])).dataSync());
}
const volanteDe = (p) => p.indexOf(Math.max(...p)) - 1;

async function treinar(tf, avisar) {
  const rede = criarRede(tf);
  const dados = [];
  const ajustar = async (rodada) => {
    const xs = tf.tensor2d(dados.map((d) => d[0]).flatMap((v) => Array.from(v)), [dados.length, VL * VA * 3]);
    const ys = tf.tidy(() => tf.oneHot(tf.tensor1d(dados.map((d) => d[1]), "int32"), 3));
    await rede.fit(xs, ys, { epochs: 10, batchSize: 64, shuffle: true, verbose: 0,
      callbacks: { onEpochEnd: (e, l) => avisar(`Aprendendo a dirigir: rodada ${rodada} de 3, passo ${e + 1} de 10 (acerto ${Math.round(l.acc * 100)}%)`) } });
    xs.dispose(); ys.dispose();
  };
  avisar("Observando o professor dirigir...");
  await new Promise((r) => setTimeout(r, 50));
  coletar(dados, 2500, (c) => professor(c), 11);
  await ajustar(1);
  // Rodadas 2 e 3: a própria rede dirige e o professor corrige (técnica DAgger)
  for (const rodada of [2, 3]) {
    coletar(dados, 1200, (c, v) => volanteDe(decidir(tf, rede, v)), 100 * rodada);
    await ajustar(rodada);
  }
  return rede;
}

// Teste em pistas que não foram usadas no treino
function avaliar(motorista, sementes = [901, 902, 903, 904, 905]) {
  const total = { batidas: 0, fora: 0, passos: 0, tempo: 0, chegadas: 0 };
  for (const s of sementes) {
    const c = novaCorrida(s);
    while (c.z < CHEGADA && c.passos < 3000) passo(c, motorista(c));
    total.batidas += c.batidas; total.fora += c.fora; total.passos += c.passos; total.tempo += c.tempo; total.chegadas += c.z >= CHEGADA;
  }
  return { batidasPorCorrida: total.batidas / sementes.length, foraDaPista: (100 * total.fora) / total.passos,
    tempoMedio: total.tempo / sementes.length, chegadas: total.chegadas };
}

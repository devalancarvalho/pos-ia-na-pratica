// Confere se a rede aprendeu, usando pessoas que ela nunca viu no treino
const tf = require("@tensorflow/tfjs");
const { FILMES } = require("./filmes.js");
const { gerarExemplos, treinar, recomendar } = require("./recomendador.js");

(async () => {
  const modelo = await treinar(tf, FILMES);
  const novos = gerarExemplos(FILMES, 200, 7);
  const notas = modelo.predict(tf.tensor2d(novos.entradas)).dataSync();
  const acertos = novos.respostas.filter(([r], i) => (notas[i] > 0.5) === (r === 1)).length;
  const chute = novos.respostas.filter(([r]) => r === 0).length / novos.respostas.length;
  console.log(`Acerto em pessoas novas: ${((acertos / novos.respostas.length) * 100).toFixed(1)}%`);
  console.log(`Chutando sempre "não gosta": ${(chute * 100).toFixed(1)}%`);

  for (const escolhas of [["Toy Story", "Shrek"], ["O Iluminado", "Corra!"], ["Matrix"]]) {
    const curtidos = FILMES.filter((f) => escolhas.includes(f.titulo));
    const top = recomendar(tf, modelo, FILMES, curtidos);
    console.log(`\n${escolhas.join(" + ")} ->`, top.map((r) => `${r.filme.titulo} ${(r.nota * 100).toFixed(0)}%`).join(", "));
  }
})();

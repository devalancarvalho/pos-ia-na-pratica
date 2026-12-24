# Recomendador de filmes com rede neural

Você marca os filmes que curtiu e uma rede neural, rodando no próprio navegador (TensorFlow.js), sugere outros.
Exercício da disciplina **Fundamentos de IA e LLMs** da minha pós em IA Aplicada: a lógica de recomendação vista em aula, aplicada a filmes.

## Como rodar
Abra o `index.html` no navegador (precisa de internet para carregar o TensorFlow.js).

Para rodar o teste:

```
npm install
npm test
```

## Como funciona
1. Cada filme vira uma lista de números: 10 gêneros (tem ou não tem) e o ano em escala pequena.
2. O gosto da pessoa é a média dos filmes que ela marcou.
3. A rede é treinada com 300 pessoas **inventadas**, cada uma gostando de 1 ou 2 gêneros.
4. Para cada filme não marcado, a rede dá uma nota de 0 a 1. Os 5 melhores aparecem na tela.

## Resultado e limites
- Em uma execução do teste: 82,9% de acerto em pessoas inventadas que a rede não viu. Chutar sempre "não gosta" daria 72,9%.
- Como os dados são inventados, a rede aprende a regra que usei para criá-los. Não é um sistema validado com pessoas reais.
- Os números mudam um pouco a cada execução.
- O catálogo tem só 32 filmes e considera apenas gênero e ano.

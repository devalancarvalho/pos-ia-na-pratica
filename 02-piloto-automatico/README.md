# Rodovia Neon: uma IA que dirige olhando a tela

Jogo de corrida original, em perspectiva, e uma rede neural que aprende a pilotar usando só os pixels da tela.
Exercício da disciplina **Fundamentos de IA e LLMs**: a ideia da aula "vencendo qualquer jogo" (ver a tela, decidir, agir) aplicada a uma corrida.

**[Ver no navegador](https://devalancarvalho.github.io/pos-ia-na-pratica/02-piloto-automatico/)** (abre com um modelo já treinado; o botão "Treinar do zero" refaz o treino e leva alguns minutos).

## Como funciona
1. A tela é reduzida para 48 × 36 pixels coloridos (5.184 números).
2. Uma rede densa (48 → 24 → 3) escolhe: esquerda, reto ou direita, 20 vezes por segundo.
3. Para aprender, ela imita um "professor": uma regra escrita à mão que conhece os dados internos do jogo.
4. Depois ela dirige sozinha e o professor corrige os erros (técnica DAgger), em mais duas rodadas.

## Resultado do modelo publicado em 20 pistas fora do treino
| Motorista | Batidas por corrida | Tempo fora da pista |
|---|---|---|
| Rede neural | 0,8 | 0% |
| Sem mexer no volante | 3,05 | 56% |

## Limites
- A rede aprendeu este jogo. Não funciona em outros sem treinar de novo.
- A aula usa um modelo de detecção de objetos já treinado (YOLO); aqui a rede é pequena e treinada do zero.
- Treinando do zero, os números mudam a cada vez.

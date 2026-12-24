# Rodovia Neon: uma IA que dirige olhando a tela

Jogo de corrida original, em perspectiva, e uma rede neural que aprende a pilotar usando só os pixels da tela.
Exercício da disciplina **Fundamentos de IA e LLMs**: a ideia da aula "vencendo qualquer jogo" (ver a tela, decidir, agir) aplicada a uma corrida.

**[Ver no navegador](https://devalancarvalho.github.io/pos-ia-na-pratica/02-piloto-automatico/)** (o treino acontece na hora e pode levar de 1 a 2 minutos).

## Como funciona
1. A tela é reduzida para 32 × 24 pixels coloridos (2.304 números).
2. Uma rede densa (48 → 24 → 3) escolhe: esquerda, reto ou direita, 20 vezes por segundo.
3. Para aprender, ela imita um "professor": uma regra escrita à mão que conhece os dados internos do jogo.
4. Depois ela dirige sozinha e o professor corrige os erros (técnica DAgger), em mais duas rodadas.

## Resultado em 5 pistas fora do treino (uma execução)
| Motorista | Batidas por corrida | Tempo fora da pista |
|---|---|---|
| Rede neural | 0,6 | 0% |
| Sem mexer no volante | 3,2 | 53% |
| Professor | 0 | 0% |

## Limites
- A rede aprendeu este jogo. Não funciona em outros sem treinar de novo.
- A aula usa um modelo de detecção de objetos já treinado (YOLO); aqui a rede é pequena e treinada do zero.
- Os números mudam a cada treino.

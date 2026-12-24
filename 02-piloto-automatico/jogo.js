// Rodovia Neon: jogo de corrida original em perspectiva
const CHEGADA = 900;
const DT = 1 / 20; // 20 decisões por segundo

function sorteador(semente) {
  return () => ((semente = (semente * 16807) % 2147483647) - 1) / 2147483646;
}

function novaCorrida(semente) {
  const sorte = sorteador(semente);
  const rivais = [];
  for (let z = 40; z < CHEGADA; z += 30 + sorte() * 20) {
    rivais.push({ z, x: [-0.6, 0, 0.6][Math.floor(sorte() * 3)], cor: ["#ff3355", "#ffd000", "#ff7a00"][Math.floor(sorte() * 3)] });
  }
  return { z: 0, x: 0, vel: 30, tempo: 0, batidas: 0, fora: 0, passos: 0, rivais, fase: sorte() * 100 };
}

// Curvatura da pista em cada ponto (-1 esquerda, +1 direita)
const curva = (c, z) => Math.sin((z + c.fase) / 45) * Math.sin((z + c.fase) / 110 + 1);

// volante: -1 esquerda, 0 reto, +1 direita
function passo(c, volante) {
  c.vel = Math.min(30, c.vel + 12 * DT);
  c.x += volante * 1.6 * DT - curva(c, c.z) * 0.8 * DT;
  c.x = Math.max(-1.8, Math.min(1.8, c.x));
  if (Math.abs(c.x) > 1) { c.fora++; c.vel = Math.max(12, c.vel - 40 * DT); }
  c.z += c.vel * DT;
  c.tempo += DT;
  c.passos++;
  for (const r of c.rivais) {
    r.z += 10 * DT;
    const dz = r.z - c.z;
    if (!r.batido && dz < 1.5 && dz > -0.5 && Math.abs(r.x - c.x) < 0.35) { r.batido = true; c.batidas++; c.vel = 8; }
  }
}

// Desenha a cena em qualquer tamanho (a mesma função gera a tela e a visão da IA)
function desenhar(g, W, H, c) {
  const horizonte = H * 0.38;
  g.fillStyle = "#1b1140"; g.fillRect(0, 0, W, horizonte);
  g.fillStyle = "#ff5fa2"; g.beginPath(); g.arc(W * 0.5, horizonte, H * 0.14, Math.PI, 0); g.fill();

  const k = 8;
  const centro = (t) => W / 2 + curva(c, c.z + k / t - k) * (1 - t) ** 2 * W * 0.45 - c.x * t * W * 0.5;
  const meia = (t) => t * W * 0.55;
  const linha = Math.max(1, H / 200);

  for (let y = horizonte; y < H; y += linha) {
    const t = Math.max(0.02, (y - horizonte) / (H - horizonte));
    const faixa = Math.floor((c.z + k / t) / 4) % 2 === 0;
    const m = meia(t), x = centro(t);
    g.fillStyle = faixa ? "#0b5d3b" : "#0a4a30"; g.fillRect(0, y, W, linha + 1);
    g.fillStyle = faixa ? "#ffffff" : "#00e5ff"; g.fillRect(x - m * 1.12, y, m * 2.24, linha + 1);
    g.fillStyle = "#3a3a46"; g.fillRect(x - m, y, m * 2, linha + 1);
    if (faixa) { g.fillStyle = "#cfcfe0"; for (const f of [-0.33, 0.33]) g.fillRect(x + m * f - m * 0.012, y, m * 0.024, linha + 1); }
  }

  const carro = (x, y, larg, cor) => {
    g.fillStyle = "#111"; g.fillRect(x - larg / 2, y - larg * 0.18, larg, larg * 0.18);
    g.fillStyle = cor; g.fillRect(x - larg * 0.45, y - larg * 0.45, larg * 0.9, larg * 0.32);
    g.fillStyle = "#9fe8ff"; g.fillRect(x - larg * 0.25, y - larg * 0.62, larg * 0.5, larg * 0.18);
  };

  const chegada = CHEGADA - c.z;
  if (chegada > 0 && chegada < 80) {
    const t = k / (chegada + k);
    g.fillStyle = "#fff"; g.fillRect(centro(t) - meia(t), horizonte + t * (H - horizonte), meia(t) * 2, Math.max(2, t * H * 0.05));
  }
  [...c.rivais].sort((a, b) => b.z - a.z).forEach((r) => {
    const dz = r.z - c.z;
    if (dz < 0 || dz > 80) return;
    const t = k / (dz + k);
    carro(centro(t) + r.x * meia(t), horizonte + t * (H - horizonte), meia(t) * 0.45, r.cor);
  });
  carro(W / 2, H * 0.97, W * 0.17, "#8a5cff");
}

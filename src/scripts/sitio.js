/* Paisaje con viento, huerta y hojarasca, dibujados en canvas a baja resolución. Sin dependencias. */
(function () {
  'use strict';

  /* ---------- Personaje ---------- */
  const TONOS = {
    h: '#231714', H: '#4b3027', s: '#cf9365', S: '#a96d47', g: '#15161c', v: '#a9d3dc', y: '#f2c230',
    w: '#f1e9da', j: '#b0672f', J: '#824721', t: '#fbfaf5', p: '#35466b', P: '#263352', b: '#3a2620', m: '#7a3f30',
  };
  const TORSO = [
    '....hhhhhh......',
    '..hhhHhhhhhh....',
    '.hhHhhhhHhhhh...',
    '.hhhhHhhhhHhhh..',
    'hhHhhhhhhhhhhh..',
    'hhhhhhsshhshhh..',
    '.hhhsssssssshh..',
    '.hhsggggsggggh..',
    '.hhsgvvgggvvg...',
    '..hsggggsgggg...',
    '..yssssssSsss...',
    '...sssssmmss....',
    '....sssssss.....',
    '...wwwSSwww.....',
    '..jwwwttwwwj....',
    '.jjjwwttwwjjj...',
    '.jjjjwttwjjjj...',
    '.jJjjjttjjjJj...',
    '.jJjjjttjjjJj...',
    '.jJjjjttjjjJj...',
    '.sJjjjttjjjJs...',
    '..JJJJJJJJJJ....',
  ];
  const SENTADO = [
    ['...ppppppppp....', '...pppppppppp...', '..........PPp...', '..........PPp...', '..........bbbb..'],
    ['...ppppppppp....', '...pppppppppp...', '.........PPp....', '........PPp.....', '........bbbb....'],
  ];
  /* mira a la izquierda, hacia la montaña */
  function dibujar(filas) {
    const c = document.createElement('canvas'); c.width = 16; c.height = filas.length; const x = c.getContext('2d');
    filas.forEach((f, j) => { for (let i = 0; i < 16; i++) if (f[i] && f[i] !== '.') { x.fillStyle = TONOS[f[i]]; x.fillRect(15 - i, j, 1, 1); } });
    return c;
  }

  /* ---------- Dibujo ---------- */
  const R = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const onda = (x, s) => Math.sin(x * 0.021 + s) * 0.5 + Math.sin(x * 0.047 + s * 2.3) * 0.3 + Math.sin(x * 0.113 + s * 4.1) * 0.2;
  function disco(x, cx, cy, r, c) { x.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); x.fillRect(Math.round(cx) - w, Math.round(cy) + j, w * 2 + 1, 1); } }
  function linea(x, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); x.fillStyle = c; for (let i = 0; i <= n; i++) x.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
  /* Cielo por bandas, con trama en cada unión */
  function cielo(x, w, h, colores) {
    const b = h / colores.length;
    colores.forEach((c, i) => {
      const y = Math.round(i * b); R(x, 0, y, w, Math.ceil(b) + 1, c);
      if (!i) return;
      x.fillStyle = c;
      for (let k = 0; k < 6; k++) { const paso = k < 2 ? 2 : 4; const yy = y - 1 - k; for (let a = (k * 2 + (k % 2)) % paso; a < w; a += paso) x.fillRect(a, yy, 1, 1); }
    });
  }
  function sierra(x, w, base, alto, seed, cam, c, luz) {
    for (let i = 0; i < w; i++) {
      const q = i + Math.floor(cam);
      const t = Math.round(base - alto * (0.55 + 0.45 * onda(q, seed)) - (azar(Math.floor(q / 3) + seed) > 0.6 ? 1 : 0));
      x.fillStyle = c; x.fillRect(i, t, 1, base - t + 60);
      if (luz && onda(q, seed) > onda(q - 1, seed)) { x.fillStyle = luz; x.fillRect(i, t, 1, 2 + Math.floor(azar(q + seed) * 4)); }
    }
  }
  function nube(x, a, b, e, c, c2) { R(x, a + 6 * e, b, 12 * e, 3, c); R(x, a + 2 * e, b + 3, 22 * e, 3, c); R(x, a, b + 6, 30 * e, 3, c); R(x, a + 3 * e, b + 9, 22 * e, 1, c2); }


  /* ---------- Clima ----------
     Calma casi todo el tiempo; cada 8 s o menos entra una ráfaga de unos 3 s. Lo comparte toda la página. */
  const CICLO = 8;
  function clima(t) { const q = t + 3, n = Math.floor(q / CICLO), p = q - n * CICLO; return 0.16 + (p > 4.6 ? Math.pow(Math.sin((p - 4.6) / 3.4 * Math.PI), 1.3) * (1.1 + azar(n) * 0.7) : 0); }

  /* ---------- Paisaje: Josué sentado bajo un guayacán ---------- */
  function monte(cv, quieto, oir) {
    const x = cv.getContext('2d'), poses = SENTADO.map((p) => dibujar(TORSO.concat(p)));
    let W = 0, H = 0, borde0 = 0, tronco = 0, soplo = 0, previo = null, antes = 0, corre = 0, brisa = 0;
    const copa = [];
    /* racimos de la copa: de atrás (oscuros) hacia adelante (claros) */
    [[0, -58, 27, 15], [-20, -47, 19, 12], [22, -46, 21, 12], [-6, -69, 19, 11], [14, -66, 17, 10], [-34, -40, 11, 7], [37, -39, 12, 7]].forEach(([cx, cy, rx, ry], k) => {
      const n = Math.round(rx * ry * 0.62);
      for (let i = 0; i < n; i++) { const a = azar(i + k * 91) * 6.283, r = Math.sqrt(azar(i * 3 + k * 17)); const px = cx + Math.cos(a) * r * rx, py = cy + Math.sin(a) * r * ry; const luz = 0.5 - (py - cy) / ry * 0.42 - (px - cx) / rx * 0.2 + (azar(i + k) - 0.5) * 0.5; copa.push({ x: px, y: py, c: Math.max(0, Math.min(4, Math.floor(luz * 4.4))), f: azar(i * 7 + k), w: azar(i + 5 * k) > 0.55 ? 3 : 2 }); }
    });
    copa.sort((a, b) => a.c - b.c || a.y - b.y);
    const vuelo = Array.from({ length: 80 }, (_, i) => ({ i, x: 0, y: 1e4, v: 1, reposa: 0, sube: 0 }));
    const bajo = (i) => H * 0.87 + onda(i * 1.1, 2) * 3;
    const suelo = (i) => i < borde0 - 13 ? bajo(i) : i < borde0 ? H * 0.7 + (bajo(i) - H * 0.7) * Math.pow((borde0 - i) / 13, 1.5) + Math.floor(azar(Math.floor(i / 2)) * 3) : H * 0.69 - Math.sin(Math.min(1, (i - borde0) / 90) * 1.57) * 6 + onda(i, 5) * 1.2;
    function medir() {
      const e = cv.clientWidth < 700 ? 3 : 4; W = cv.width = Math.max(90, Math.ceil(cv.clientWidth / e)); H = cv.height = Math.max(90, Math.ceil(cv.clientHeight / e));
      borde0 = Math.round(W * (W < 220 ? 0.4 : 0.6)); tronco = borde0 + (W < 220 ? 40 : 58);
      vuelo.forEach((h) => { h.y = 1e4; });
    }
    function pintar(ms) {
      const t = ms / 1000, dt = Math.min(0.1, antes ? t - antes : 0.04); antes = t;
      if (quieto()) soplo = 0; soplo *= Math.pow(0.35, dt);
      const fuerza = clima(t) + soplo; corre += dt * (0.7 + fuerza * 1.1); brisa += dt * (6 + fuerza * 60);
      /* negativo: el viento sopla de derecha a izquierda */
      const viento = (px, f) => -fuerza * (1 + Math.sin(corre * 3 + px * 0.08 + f * 2.4) * 0.8);
      x.clearRect(0, 0, W, H);
      /* cielo: arranca en el rosa de la página */
      const y0 = Math.round(H * 0.2), hc = Math.round(H * 0.62) - y0; x.save(); x.translate(0, y0); cielo(x, W, hc, ['#f5b3c6', '#f8b8b3', '#fbc0a0', '#fdca8f', '#ffd684']); x.restore();
      R(x, 0, y0 + hc, W, H, '#ffd684');
      disco(x, W * (W < 220 ? 0.2 : 0.3), H * 0.47, 15, '#e8402a');
      for (let i = 0; i < 3; i++) { const a = ((azar(i + 4) * W + t * (1.6 + i * 0.7)) % (W + 70)) - 50, b = H * (0.3 + i * 0.075); R(x, a + 8, b, 20, 2, '#fde3e4'); R(x, a, b + 2, 40, 2, '#fde3e4'); R(x, a + 5, b + 4, 24, 1, '#f3a3a8'); }
      sierra(x, W, H * 0.66, H * 0.3, 0.7, 24, '#d9809a', '#f0a5ae');
      sierra(x, W, H * 0.76, H * 0.25, 3.3, 60, '#a34a74', '#c4678a');
      sierra(x, W, H * 0.85, H * 0.17, 5.4, 8, '#692a55', '#873c69');
      sierra(x, W, H * 0.92, H * 0.1, 8.2, 30, '#1f6149', '#2f7a57');
      /* loma y peñasco */
      for (let i = 0; i < W; i++) {
        const y = suelo(i);
        if (i >= borde0 - 13 && i < borde0 + 7) { const k = i - borde0, pie = bajo(i) - (k > 0 ? k * 2.4 : 0) + azar(i) * 3; R(x, i, y, 1, H, k > 0 ? '#2c7a53' : '#1b6a4c'); R(x, i, y, 1, Math.max(0, pie - y), '#6b3f52'); for (let q = 0; q < 4; q++) if (azar(i * 3 + q) > 0.45) R(x, i, y + 2 + q * 5 + azar(i + q) * 3, 1, Math.min(3, Math.max(0, pie - y - q * 5)), q % 2 ? '#8d5a68' : '#4f2b3d'); R(x, i, y, 1, k >= 0 ? 3 : 1, k >= 0 ? '#6cb163' : '#a56f79'); }
        else { R(x, i, y, 1, H, '#2c7a53'); R(x, i, y, 1, 2, '#6cb163'); R(x, i, y + 9 + onda(i, 4) * 3, 1, H, '#1b6a4c'); }
        R(x, i, H - 7 + onda(i * 1.4, 9) * 3, 1, 12, '#0f5b44');
      }
      for (let i = 0; i < W; i += 2) { const k = azar(i + 11); if (k < 0.4 || (i > borde0 - 14 && i < borde0 + 12)) continue; const y = suelo(i), d = Math.round(viento(i, k) * 0.8), h = 2 + k * 3; R(x, i, y - 1, 1, 2, '#6cb163'); R(x, i + Math.round(d * 0.5), y - h * 0.6, 1, 2, '#6cb163'); R(x, i + d, y - h, 1, 2, k > 0.8 ? '#a5d479' : '#5aa05c'); if (k > 0.94) R(x, i + d - 1, y - h - 2, 2, 2, k > 0.97 ? '#fff' : '#f5b3c6'); }
      /* hojas ya caídas */
      for (let i = 0; i < 40; i++) { const a = tronco - 40 + azar(i + 31) * 84; if (a > borde0 + 2 && a < W) R(x, a, suelo(a) + 1 + azar(i) * 6, 2, 1, HOJAS[1 + (i % 3)]); }
      /* tronco y ramas */
      const base = Math.round(suelo(tronco)) + 2, m = (py) => viento(0, 0) * Math.min(1, -py / 70) * 0.8;
      for (let j = 0; j < 46; j++) { const an = j < 5 ? 9 - j : j > 34 ? 3 : 4; R(x, tronco - an / 2 + Math.sin(j * 0.11) * 2 + m(-j) * 0.6, base - j, an, 1, '#5a2f38'); R(x, tronco - an / 2 + Math.sin(j * 0.11) * 2 + m(-j) * 0.6, base - j, 1, 1, '#8a5358'); }
      [[-30, -46], [32, -45], [-13, -62], [17, -60], [2, -66]].forEach(([dx, dy]) => { const s = m(dy); linea(x, tronco + 1, base - 26, tronco + dx + s, base + dy, '#5a2f38'); linea(x, tronco + 2, base - 26, tronco + dx + 1 + s, base + dy, '#5a2f38'); });
      copa.forEach((h) => { const s = viento(h.x + h.y, h.f) * (0.5 + h.f) * Math.min(1.5, -h.y / 46); const sube = Math.sin(corre * 4 + h.f * 9) * (0.35 + fuerza * 0.6); R(x, tronco + h.x + s, base + h.y + sube, h.w, 2, HOJAS[h.c]); });
      /* Josué, con los pies colgando */
      const px = borde0 - 3, py = Math.round(suelo(borde0 + 4)) - 23;
      const aire = Math.sin(t * 1.9), pie = Math.sin(t * 2.4) > 0 ? 1 : 0, mira = (t % 12) > 7 && (t % 12) < 9.4 ? 1 : 0;
      /* piernas que se balancean; al tomar aire sube el pecho y un instante después la cabeza */
      x.drawImage(poses[pie], 0, 22, 16, 5, px, py + 22, 16, 5);
      const pecho = aire > -0.1 ? 1 : 0, cabeza = (Math.sin(t * 1.9 - 0.45) > -0.1 ? 1 : 0);
      x.drawImage(poses[0], 0, 14, 16, 8, px, py + 14 - pecho, 16, 8 + pecho);
      if (aire > 0.45) { R(x, px + 2, py + 16, 1, 4, TONOS.J); R(x, px + 15, py + 16, 1, 4, TONOS.J); }
      x.drawImage(poses[0], 0, 0, 16, 14, px - mira, py - cabeza, 16, 14);
      if (cabeza && !pecho) R(x, px + 5, py + 13, 8, 1, TONOS.w);
      const mechon = Math.min(3, Math.round(fuerza * (1 + Math.sin(corre * 5) * 0.6))); for (let k = 0; k < 3; k++) R(x, px + 3 - mira - Math.max(0, mechon - k), py - cabeza + 1 + k, Math.max(1, mechon - k) + 1, 1, k % 2 ? TONOS.H : TONOS.h);
      if (t % 4.3 < 0.16) { R(x, px + 4 - mira, py + 8 - cabeza, 2, 1, TONOS.S); R(x, px + 8 - mira, py + 8 - cabeza, 2, 1, TONOS.S); }
      /* pájaros lejanos */
      for (let i = 0; i < 3; i++) { const a = W * 1.1 - ((t * 7 + i * 9) % (W * 1.5)), b = H * 0.36 + i * 4 + Math.sin(t + i) * 2, al = Math.sin(t * 7 + i * 2) > 0 ? -1 : 1; R(x, a - 2, b + al, 2, 1, '#692a55'); R(x, a, b, 1, 1, '#692a55'); R(x, a + 1, b + al, 2, 1, '#692a55'); }
      /* trazos de la ráfaga */
      if (fuerza > 0.75) for (let i = 0; i < 5; i++) { const l = 12 + azar(i) * 16, a = W + 30 - ((brisa * (0.9 + azar(i + 3) * 0.5) + i * 97) % (W + 90)), b = H * (0.3 + azar(i + 21) * 0.42); x.globalAlpha = Math.min(0.75, (fuerza - 0.75) * 1.4); R(x, a, b, l, 1, '#fff4ea'); R(x, a - 3, b - 1, 4, 1, '#fff4ea'); x.globalAlpha = 1; }
      /* hojas: en calma caen una a una; la ráfaga arranca un puñado y levanta las del suelo */
      vuelo.forEach((h) => {
        if (h.y > H + 4 || h.x < -8) {
          if (Math.random() > dt * (0.014 + Math.max(0, fuerza - 0.4) * 0.3)) { h.y = 1e4; return; }
          const o = copa[Math.floor(Math.random() * copa.length)]; h.x = tronco + o.x; h.y = base + o.y; h.v = 0.7 + Math.random() * 0.7; h.c = HOJAS[1 + Math.floor(Math.random() * 4)]; h.reposa = 0; h.sube = 0;
        }
        if (h.reposa > 0) { h.reposa -= dt; if (h.reposa <= 0) { h.y = 1e4; return; } if (fuerza > 0.9 && Math.random() < dt * 2) { h.reposa = 0; h.sube = 26; } else { R(x, h.x, h.y, 3, 1, h.c); return; } }
        const g = Math.sin(t * 3 * h.v + h.i); h.sube *= Math.pow(0.3, dt);
        h.x -= ((2 + fuerza * 40) * h.v + g * 7) * dt; h.y += (9 + g * 6 - h.sube - Math.max(0, fuerza - 0.6) * 5) * h.v * dt;
        if (h.sube < 4 && h.y > suelo(h.x) + 1) { h.y = suelo(h.x) + 1 + azar(h.i) * 4; h.reposa = 5 + Math.random() * 6; }
        hoja(x, h.x, h.y, g, h.c);
      });
    }
    oir(cv.closest('section'), 'pointermove', (ev) => { if (previo !== null) soplo = Math.min(2.2, soplo + Math.abs(ev.clientX - previo) * 0.006); previo = ev.clientX; });
    return { cv, medir, pintar, fps: 30, suave: true };
  }

  /* ---------- Huerta ----------
     Un solo paisaje: los botones del HTML marcan dónde va cada semilla y el canvas dibuja el campo detrás. */
  const V = ['#2f6b3a', '#4a9148', '#7cbf5a'];
  /* g: crecimiento de 0 (semilla) a 1 (mata completa). La base del tallo queda en (16, 34) */
  function mata(x, tipo, usos, g) {
    x.clearRect(0, 0, 32, 36); const b = 34, m = 16;
    if (g < 0.1) { R(x, m - 1, b - 2, 3, 2, '#d9b06a'); R(x, m - 1, b - 2, 1, 1, '#f0d59b'); return; }
    if (g < 0.32) { const q = Math.round((g - 0.1) * 18) + 1; R(x, m, b - q, 1, q, V[2]); if (g > 0.18) { R(x, m - 2, b - q - 1, 2, 1, V[2]); R(x, m + 1, b - q - 1, 2, 1, V[1]); } if (g > 0.26) { R(x, m - 3, b - q - 2, 1, 1, V[2]); R(x, m + 3, b - q - 2, 1, 1, V[1]); } return; }
    const f = (g - 0.32) / 0.68, k = Math.max(0.15, Math.min(4, usos) * f), h = 4 + k * 5.6, top = b - h, madura = f > 0.82;
    const rama = (y, l, d, c) => { linea(x, m, y, m + d * l, y - l * 0.45, V[c]); linea(x, m, y + 1, m + d * (l - 1), y + 1 - l * 0.35, V[Math.max(0, c - 1)]); };
    if (tipo === 'maiz') { R(x, m, top, 2, h, V[1]); for (let i = 0; i < k * 2; i++) rama(b - 4 - i * 3.1, 8 - i * 0.4, i % 2 ? 1 : -1, i % 3); if (madura) { R(x, m + 3, top + 9, 4, 8, '#f2c230'); R(x, m + 3, top + 14, 4, 4, V[2]); R(x, m - 5, top + 13, 4, 7, '#f2c230'); R(x, m - 5, top + 17, 4, 4, V[2]); } R(x, m - 1, top - 2, 1, 3, '#e6c67a'); R(x, m + 2, top - 2, 1, 3, '#e6c67a'); }
    else if (tipo === 'girasol') { R(x, m, top, 1, h, V[1]); for (let i = 0; i < k + 1; i++) rama(b - 4 - i * 4, 6, i % 2 ? 1 : -1, 1 + (i % 2)); const r = Math.round((2 + Math.min(4, usos)) * f); if (r < 2) { R(x, m - 1, top - 1, 3, 3, V[2]); } else { disco(x, m, top, r, '#f2c230'); for (let i = 0; i < 8; i++) R(x, m + Math.cos(i * 0.785) * (r + 1), top + Math.sin(i * 0.785) * (r + 1), 1, 1, '#ffe08a'); disco(x, m, top, Math.max(1, r - 3), '#6b3a1e'); } }
    else if (tipo === 'pina') { for (let i = -4; i <= 4; i++) linea(x, m, b - 1, m + i * 2.6 * f, b - 1 - (9 - Math.abs(i) * 1.6) * f, V[(i + 4) % 3]); if (f > 0.5) { const c = Math.round(6 * f); R(x, m - 3, b - 6 - c, 7, c, '#e39a2c'); R(x, m - 2, b - 7 - c, 5, c + 2, '#e39a2c'); for (let i = 0; i < c; i += 2) for (let q = 0; q < 3; q++) R(x, m - 3 + q * 2 + (i % 4 ? 1 : 0), b - 6 - c + i, 1, 1, '#a8641c'); [-2, 0, 2].forEach((i) => linea(x, m, b - 7 - c, m + i, b - 12 - c, V[2])); } }
    else if (tipo === 'repollo') { const r = Math.max(2, Math.round(7 * f)); disco(x, m, b - r, r, V[0]); disco(x, m, b - r - 1, Math.max(1, r - 2), V[2]); if (r > 4) { disco(x, m, b - r - 2, r - 4, '#b6df8c'); linea(x, m, b - r - 4, m, b - r + 2, V[1]); linea(x, m - r + 1, b - r - 1, m - 3, b - r + 1, V[2]); linea(x, m + r - 1, b - r - 1, m + 3, b - r + 1, V[2]); } }
    else { const fruta = { tomate: '#e3462f', cafe: '#c4392d', mora: '#7a3f98' }[tipo]; R(x, m, top + 2, 1, h - 2, '#6b4a2e'); if (tipo === 'tomate') R(x, m + 3, top - 1, 1, h + 1, '#a9743f'); const n = Math.max(1, Math.round(k * 2 + 1)); for (let i = 0; i < n; i++) { const y = b - 5 - i * (h - 5) / n, r = 3 + (i % 2); disco(x, m - 4 + (i % 2) * 8, y, r, V[i % 3]); R(x, m - 5 + (i % 2) * 8, y - 2, 2, 1, V[2]); } disco(x, m, top + 1, 3, V[2]); if (madura) for (let i = 0; i < n; i++) { const y = b - 5 - i * (h - 5) / n, q = tipo === 'cafe' ? 2 : 3; R(x, m - 5 + (i % 2) * 8, y, q, q, fruta); if (q > 2) R(x, m - 5 + (i % 2) * 8, y, 1, 1, '#fff'); } }
  }

  /* Regadera de latón. La boquilla queda siempre en (3, 12) de un lienzo de 34×34 */
  function regadera(cv) {
    const dib = document.createElement('canvas'); dib.width = 26; dib.height = 20; const d = dib.getContext('2d', { willReadFrequently: true });
    const M = '#9fb0b0', L = '#d3dedb', S = '#6b7f82', N = '#45575c';
    [0, 1].forEach((g) => { linea(d, 14 + g, 6, 16 + g, 1, N); linea(d, 16, 1 + g, 22, 1 + g, N); linea(d, 22 + g, 2, 24 + g, 7, N); linea(d, 24 + g, 7, 21 + g, 13, N); });
    R(d, 12, 7, 10, 11, M); R(d, 13, 6, 8, 1, S); R(d, 13, 8, 2, 9, L); R(d, 20, 8, 2, 10, S); R(d, 12, 11, 10, 1, S); R(d, 12, 17, 10, 1, N);
    linea(d, 12, 14, 4, 6, S); linea(d, 12, 13, 5, 6, M); linea(d, 12, 12, 6, 6, L); R(d, 1, 5, 4, 1, N); R(d, 2, 4, 4, 1, M); R(d, 1, 6, 2, 1, N);
    const px = d.getImageData(0, 0, 26, 20).data, x = cv.getContext('2d'); let puesto = null; cv.width = cv.height = 34;
    return (ang) => {
      ang = Math.round(ang * 10) / 10; if (ang === puesto) return; puesto = ang; x.clearRect(0, 0, 34, 34); const c = Math.cos(ang), s = Math.sin(ang);
      for (let j = 0; j < 34; j++) for (let i = 0; i < 34; i++) { const a = i - 3, b = j - 12, u = Math.round(c * a + s * b) + 2, v = Math.round(-s * a + c * b) + 5; if (u < 0 || v < 0 || u > 25 || v > 19) continue; const q = (v * 26 + u) * 4; if (px[q + 3] > 100) { x.fillStyle = 'rgb(' + px[q] + ',' + px[q + 1] + ',' + px[q + 2] + ')'; x.fillRect(i, j, 1, 1); } }
    };
  }

  function cultivo(cv, quieto, oir) {
    const sec = cv.closest('section'), x = cv.getContext('2d'), campo = sec.querySelector('.surco'), texto = sec.querySelector('[data-cosecha]'), lata = sec.querySelector('[data-regadera]'), girar = regadera(lata);
    const fondo = document.createElement('canvas'), ta = document.createElement('canvas'), tb = document.createElement('canvas'); [ta, tb].forEach((c) => { c.width = 44; c.height = 40; });
    const xa = ta.getContext('2d'), xb = tb.getContext('2d');
    let W = 0, H = 0, e = 4, alto = 0, antes = 0, tierra = 0, filas = [], gotas = [], hojas = [];
    let raton = null, sobre = null, chorro = 0, ang = 0, aire = 0, sentido = -1, visto = 0, regado = false, lluvia = -1, brisa = 0;
    /* riego con el dedo: toque en curso y regadera en espejo (-1) cuando no cabe a la derecha */
    let dedo = null, volteo = 1;
    const ps = [...sec.querySelectorAll('.mata')].map((b, n) => {
      const buf = document.createElement('canvas'); buf.width = 32; buf.height = 36; const usos = Number(b.dataset.usos), tipo = b.dataset.planta;
      return { b, n, buf, bx: buf.getContext('2d'), usos, tipo, talla: { pina: 19, repollo: 15 }[tipo] || 5 + usos * 5.6, g: 0, meta: 0, pintado: -1, agua: 0, humedad: 0, x: 0, y: 0, e: 0, pos: 0, vel: 0 };
    });
    const nombre = (p) => p.b.querySelector('span').textContent.trim();
    const contar = (p) => { const s = nombre(p) + ' está en ' + p.b.dataset.en + '.'; if (texto.textContent !== s) texto.textContent = s; ps.forEach((o) => o.b.setAttribute('aria-pressed', String(o === p))); };

    function medir() {
      const r = cv.getBoundingClientRect(); alto = cv.clientHeight; e = cv.clientWidth < 700 ? 3 : 4; W = cv.width = Math.ceil(cv.clientWidth / e); H = cv.height = Math.ceil(alto / e); lata.style.width = lata.style.height = 34 * e + 'px';
      ps.forEach((p) => { const q = p.b.getBoundingClientRect(), s = p.b.querySelector('span').getBoundingClientRect(); p.x = Math.round((q.left + q.width / 2 - r.left) / e); p.y = Math.round((s.top - r.top) / e) - 4; p.q = [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]; });
      filas = [...new Set(ps.map((p) => p.y))]; tierra = filas[0] - 13; pintarFondo();
    }
    function pintarFondo() {
      fondo.width = W; fondo.height = H; const f = fondo.getContext('2d'), T = tierra;
      const cima = Math.round(T * 0.34); R(f, 0, 0, W, H, '#fde6ec'); f.save(); f.translate(0, cima); cielo(f, W, T - cima, ['#fde6ec', '#fce4de', '#f9e6d0', '#ebe7cc', '#cfe2cd']); f.restore();
      sierra(f, W, T - 6, 36, 4.4, 130, '#a9cfc0', '#c2dfcf'); sierra(f, W, T, 32, 1.1, 40, '#74ad9b', '#90c2ae'); sierra(f, W, T + 2, 18, 7.7, 90, '#3f836b', '#559a7e');
      /* finca y cerca al borde del lote */
      const a = Math.round(W * (W < 200 ? 0.7 : 0.8)); R(f, a, T - 13, 24, 13, '#f7ede2'); R(f, a, T - 4, 24, 4, '#c4583d'); for (let i = 0; i < 7; i++) R(f, a - 3 + i, T - 13 - i, 30 - i * 2, 1, i % 3 === 2 ? '#7d3527' : '#a34a33'); R(f, a + 10, T - 9, 5, 9, '#5b3224'); R(f, a + 3, T - 10, 4, 4, '#5f8f88'); R(f, a + 18, T - 10, 4, 4, '#5f8f88');
      [[a - 15, 12], [a + 34, 15], [a + 43, 10]].forEach(([q, h]) => { R(f, q, T - h, 2, h, '#4b3329'); disco(f, q, T - h, 6, '#2d6b52'); disco(f, q - 2, T - h - 2, 3, '#4a8f68'); });
      R(f, 0, T - 2, W, 4, '#4f9160'); for (let i = 0; i < W; i += 2) R(f, i, T - 3 - azar(i) * 2, 1, 3, azar(i + 4) > 0.5 ? '#6cb163' : '#4f9160');
      for (let i = 0; i < W; i += 13) R(f, i, T - 9, 2, 10, '#7a5540'); R(f, 0, T - 7, W, 1, '#96705a'); R(f, 0, T - 4, W, 1, '#96705a');
      /* tierra: surcos finos lejos y anchos cerca */
      R(f, 0, T + 2, W, H, '#5d3626'); let y = T + 3, paso = 3; while (y < H) { R(f, 0, y, W, 1, '#4c2a1d'); for (let i = 0; i < W; i += 3) if (azar(i + y * 3) > 0.62) R(f, i, y + 1, 2 + azar(i + y) * 2, 1, '#6d4330'); y += Math.round(paso); paso = Math.min(9, paso + 0.7); }
      /* caballón de cada fila */
      filas.forEach((q) => { for (let i = 0; i < W; i++) { const o = Math.round(onda(i * 2.2, q) * 1); R(f, i, q - 2 + o, 1, 6, '#6d4330'); R(f, i, q - 2 + o, 1, 1, '#8a5a40'); R(f, i, q + 3 + o, 1, 2, '#3c2016'); if (azar(i + q) > 0.86) R(f, i, q + o, 2, 1, '#8a5a40'); } });
    }
    /* reparte la mata: cada columna sube o baja (hojas) y cada fila se corre (tallo) */
    function mecer(p, t) {
      const f = Math.min(1, p.g * 1.4), tiem = 0.22 + Math.min(1.5, p.e) * 0.62; xa.clearRect(0, 0, 44, 40); xb.clearRect(0, 0, 44, 40);
      for (let c = 0; c < 32; c++) { const lejos = Math.abs(c - 16) / 9; const dy = Math.round(Math.sin(t * (4.2 + p.e * 1.6) + c * 0.55 + p.n * 1.7) * tiem * lejos * f * 1.35); xa.drawImage(p.buf, c, 0, 1, 36, c + 6, 2 + dy, 1, 36); }
      for (let j = 0; j < 40; j++) { const q = Math.max(0, Math.min(1.15, (36 - j) / p.talla)); const dx = Math.round(p.pos * Math.pow(q, 1.35) + Math.sin(t * 5.2 - j * 0.42 + p.n) * tiem * q * f * 0.55); xb.drawImage(ta, 0, j, 44, 1, dx, j, 44, 1); }
      x.drawImage(tb, p.x - 22, p.y - 36);
    }
    function pintar(ms) {
      if (cv.clientHeight !== alto) medir();
      const t = ms / 1000, dt = Math.min(0.05, antes ? t - antes : 0.03); antes = t;
      /* la espera empieza cuando el surco está de verdad en pantalla, no cuando asoma la sección */
      if (!visto && campo.getBoundingClientRect().top < window.innerHeight * 0.6) visto = t;
      const conDedo = !!(dedo && dedo.activo);
      /* si nadie riega, llueve un momento y todo crece igual */
      if (!regado && lluvia < 0 && visto && !conDedo && t - visto > 10) lluvia = t;
      const llueve = lluvia > 0 && t - lluvia < 4.6; if (llueve) ps.forEach((p) => { if (t - lluvia > 0.7 + p.n * 0.22) { p.meta = 1; p.humedad = 1; } });
      if (lluvia > 0 && !regado && t - lluvia > 5) { regado = true; texto.textContent = window.matchMedia('(hover: none)').matches ? 'Llovió y todo creció. Toca una mata para ver dónde la usé.' : 'Llovió y todo creció. Pasa por una mata para ver dónde la usé.'; }
      aire *= Math.exp(-dt / 1.9); brisa += dt * (10 + aire * 70);
      const fuera = quieto() ? 0 : Math.max(0, clima(t) - 0.3) * 0.32; if (aire < 0.25) sentido += (-1 - sentido) * dt * 0.8;
      x.drawImage(fondo, 0, 0);
      /* pasto del lindero */
      for (let i = 0; i < W; i += 3) { const s = Math.round(sentido * (0.3 + aire * 1.3 + fuera) * (1 + Math.sin(t * 2.4 - i * 0.05 * sentido) * 0.8)); R(x, i + s, tierra - 5 - azar(i + 2) * 2, 1, 2, '#86c274'); R(x, i, tierra - 3, 1, 2, '#6cb163'); }
      /* cobertura baja entre surcos: es donde mejor se ve pasar el viento */
      filas.slice(0, -1).forEach((q, k) => { const y = Math.round((q + 12 + filas[k + 1] - ps.find((p) => p.y === filas[k + 1]).talla - 3) / 2) + 2; for (let i = 3; i < W; i += 7) { const h = azar(i + k * 50), a = i + Math.round(azar(i + 3) * 3), s = Math.round((sentido * (0.25 + aire * 1.1 + fuera)) * (1 + Math.sin(t * 2.6 - a * 0.05 * sentido) * 0.9)); if (h < 0.12) continue; R(x, a, y - 1, 1, 2, V[0]); R(x, a - 2 + s, y - 2 - (h > 0.6 ? 1 : 0), 2, 1, V[1]); R(x, a + 1 + s, y - 3, 2, 1, V[2]); if (h > 0.5) R(x, a + s, y - 4, 1, 2, V[1]); } });
      const echando = conDedo || (sobre && sobre.g < 0.98 && raton) || chorro > 0; chorro = Math.max(0, chorro - dt);
      ang += ((echando ? -0.62 : 0) - ang) * Math.min(1, dt * 11); girar(ang);
      ps.forEach((p) => {
        if (p.humedad > 0) { p.humedad = Math.max(0, p.humedad - dt / 14); x.globalAlpha = Math.min(0.75, p.humedad * 1.5); R(x, p.x - 11, p.y - 1, 23, 4, '#3a1f15'); R(x, p.x - 8, p.y + 3, 17, 1, '#3a1f15'); x.globalAlpha = 1; }
        if (p === sobre && echando && ang < -0.4) { p.agua += dt; p.humedad = 1; if (p.agua > (conDedo ? 0.08 : 0.35)) { p.meta = 1; regado = true; } }
        if (p.g < p.meta) p.g = Math.min(1, p.g + dt / 1.7);
        const gp = Math.round(p.g * 40) / 40; if (gp !== p.pintado) { p.pintado = gp; mata(p.bx, p.tipo, p.usos, gp); }
        /* viento: brisa común muy leve + lo que quede de la ráfaga del cursor */
        p.e *= Math.exp(-dt / 2.4); const v = 0.26 + fuera + p.e, ola = Math.sin(t * (1.5 + Math.min(1.2, p.e) * 1.3) - p.x * 0.035 * sentido);
        const meta = sentido * v * (0.95 + ola * 0.9) * 1.75; p.vel += ((meta - p.pos) * 46 - p.vel * 7.5) * dt; p.pos = Math.max(-7, Math.min(7, p.pos + p.vel * dt));
        if (p.g < 0.1) x.drawImage(p.buf, p.x - 16, p.y - 34); else mecer(p, t);
      });
      /* agua */
      if (echando && ang < -0.35 && raton) for (let i = 0; i < 3; i++) if (Math.random() < dt * 34) gotas.push({ x: raton.x / e - 1 + Math.random() * 3 - 1.5, y: raton.y / e + 1, vx: (-5 - Math.random() * 9) * volteo, vy: 14 + Math.random() * 10, s: (sobre ? sobre.y : raton.y / e + 30) + Math.random() * 3 });
      if (llueve && !quieto() && t - lluvia < 3.8) for (let i = 0; i < W / 26; i++) gotas.push({ x: Math.random() * W * 1.1, y: tierra * 0.35 + Math.random() * 20, vx: -14, vy: 120, s: tierra + 6 + Math.random() * (H - tierra), l: true });
      gotas = gotas.filter((g) => { g.vy += (g.l ? 0 : 130) * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (g.y >= g.s) { R(x, g.x - 1, g.s - 1, 1, 1, '#cfeef5'); R(x, g.x + 1, g.s - 1, 1, 1, '#cfeef5'); return false; } R(x, g.x, g.y, 1, g.l ? 3 : 2, g.l ? '#a9cfd8' : '#8fd3e6'); return true; });
      /* ráfaga: trazos y hojitas */
      if (aire > 0.55 && !quieto()) for (let i = 0; i < 4; i++) { const l = 12 + azar(i) * 14, q = (brisa * (0.9 + azar(i + 3) * 0.5) + i * 97) % (W + 80), a = sentido < 0 ? W + 30 - q : q - 50, b = tierra - 24 + azar(i + 21) * (H - tierra) * 0.55; x.globalAlpha = Math.min(0.55, aire - 0.5); R(x, a, b, l, 1, '#fff'); R(x, a + (sentido < 0 ? -3 : l - 1), b - 1, 4, 1, '#fff'); x.globalAlpha = 1; }
      if (aire > 0.7 && hojas.length < 22 && Math.random() < dt * 9) { const vivas = ps.filter((p) => p.g > 0.8); if (vivas.length) { const p = vivas[Math.floor(Math.random() * vivas.length)]; hojas.push({ x: p.x, y: p.y - 6 - Math.random() * p.talla, v: 0.7 + Math.random() * 0.7, k: Math.random() * 9, d: sentido, s: p.y + 4 + Math.random() * 12 }); } }
      hojas = hojas.filter((h) => { const g = Math.sin(t * 5 * h.v + h.k); h.x += h.d * (8 + aire * 46) * h.v * dt; h.y += (7 + g * 12) * dt; if (g > 0) R(x, h.x, h.y, 2, 1, V[2]); else R(x, h.x, h.y, 1, 2, V[1]); return h.x > -4 && h.x < W + 4 && h.y < h.s; });
    }
    /* la boquilla queda siempre en raton, al derecho o en espejo */
    const situar = () => { lata.style.transform = 'translate(' + (raton.x - 3 * volteo * e) + 'px,' + (raton.y - 12 * e) + 'px)' + (volteo < 0 ? ' scaleX(-1)' : ''); };
    const cabe = (a) => a <= cv.clientWidth - 30 * e;
    const cual = (a, b) => ps.find((p) => a >= p.q[0] && a <= p.q[2] && b >= p.q[1] && b <= p.q[3]) || null;
    /* ráfaga: empuja las matas según cuánto se movió la regadera */
    const soplar = (dx, dy, a, b) => {
      const n = Math.min(60, Math.hypot(dx, dy)); if (n <= 1) return;
      if (Math.abs(dx) > 1.5) sentido += (Math.sign(dx) - sentido) * Math.min(1, Math.abs(dx) * 0.03); aire = Math.min(1.5, aire + n * 0.0045); ps.forEach((p) => { const d = Math.hypot(p.x * e - a, (p.y * e - 50 - b) * 0.7); p.e = Math.min(2, p.e + n * (0.0028 + 0.016 * Math.exp(-d * d / 42000))); });
    };
    let quita = 0;

    /* Con el dedo: deslizar de lado (o dejarlo quieto un momento) activa el riego; de arriba abajo sigue siendo scroll */
    function regarDedo() {
      const { a, b } = dedo; raton = { x: a, y: b - 64 }; volteo = cabe(a) ? 1 : -1; situar();
      /* cuenta la mata que está bajo el dedo, no bajo la regadera; el agua se acumula entre pasadas */
      const p = cual(a, b); if (p !== sobre) { sobre = p; if (p) contar(p); }
    }
    function activar() {
      if (!dedo || dedo.activo) return;
      clearTimeout(dedo.espera); clearTimeout(quita); dedo.activo = true; lata.classList.add('sola'); regarDedo();
    }
    function soltar() {
      if (!dedo) return; clearTimeout(dedo.espera);
      if (dedo.activo) { lata.classList.remove('sola'); raton = null; sobre = null; }
      dedo = null;
    }
    oir(campo, 'pointerdown', (ev) => {
      if (ev.pointerType !== 'touch' || !ev.isPrimary) return; soltar();
      const r = cv.getBoundingClientRect();
      dedo = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, a: ev.clientX - r.left, b: ev.clientY - r.top, activo: false, espera: setTimeout(activar, 300) };
    });
    ['pointerup', 'pointercancel'].forEach((n) => oir(sec, n, (ev) => { if (dedo && ev.pointerId === dedo.id) soltar(); }));
    oir(campo, 'touchmove', (ev) => { if (dedo && dedo.activo && ev.cancelable) ev.preventDefault(); }, { passive: false });
    oir(campo, 'contextmenu', (ev) => { if (dedo) ev.preventDefault(); });

    oir(sec, 'pointermove', (ev) => {
      if (ev.pointerType === 'touch') {
        if (!dedo || ev.pointerId !== dedo.id) return;
        const r = cv.getBoundingClientRect(), a0 = dedo.a, b0 = dedo.b; dedo.a = ev.clientX - r.left; dedo.b = ev.clientY - r.top;
        if (!dedo.activo) {
          const dx = Math.abs(ev.clientX - dedo.x0), dy = Math.abs(ev.clientY - dedo.y0);
          if (dx > 8 && dx > dy) activar(); else { if (dy > 8) soltar(); return; }
        }
        soplar(dedo.a - a0, dedo.b - b0, dedo.a, dedo.b); regarDedo(); return;
      }
      const r = cv.getBoundingClientRect(), a = ev.clientX - r.left, b = ev.clientY - r.top, dentro = b > (tierra - 34) * e && b < campo.getBoundingClientRect().bottom - r.top + 10;
      sec.classList.toggle('riega', dentro); if (!dentro) { raton = null; sobre = null; return; }
      const dx = raton ? a - raton.x : 0, dy = raton ? b - raton.y : 0; raton = { x: a, y: b }; volteo = 1; situar(); clearTimeout(quita);
      soplar(dx, dy, a, b);
      const p = cual(a, b); if (p !== sobre) { sobre = p; if (p) { p.agua = 0; contar(p); } }
    });
    oir(sec, 'pointerleave', (ev) => {
      sec.classList.remove('riega');
      /* al levantar el dedo también "sale" el puntero: no se corta un riego en curso */
      if (ev.pointerType === 'touch' && (dedo || lata.classList.contains('sola'))) return;
      raton = null; sobre = null;
    });
    ps.forEach((p) => oir(p.b, 'click', (ev) => {
      contar(p); chorro = 1.3; sobre = p; p.agua = 0;
      /* con el dedo o el teclado no hay cursor: la regadera aparece sobre la mata */
      if (!sec.classList.contains('riega') || ev.detail === 0) { volteo = cabe(p.x * e + 6) ? 1 : -1; raton = { x: p.x * e + 6 * volteo, y: (p.y - Math.max(16, p.talla) - 6) * e }; situar(); lata.classList.add('sola'); clearTimeout(quita); quita = setTimeout(() => { if (dedo && dedo.activo) return; lata.classList.remove('sola'); if (!sec.classList.contains('riega')) { raton = null; sobre = null; } }, 1500); }
    }));
    return { cv, medir, pintar, fps: 45, suave: true };
  }
  function pasto(cv) {
    const W = cv.width = Math.ceil(cv.clientWidth / 4) || 320, H = cv.height = 18, x = cv.getContext('2d'), c = cv.dataset.color; x.clearRect(0, 0, W, H);
    for (let i = 0; i < W; i++) { const y = 14 - (i % 12 < 6 ? 1 : 0); R(x, i, y, 1, H, c); if (azar(i) > 0.45) R(x, i, y - 1 - azar(i + 3) * 6, 1, 8, azar(i + 8) > 0.5 ? '#3f9a5c' : '#1b6a4c'); }
  }

  /* ---------- Hojas sueltas ---------- */
  const HOJAS = ['#b9541f', '#e58a22', '#ffb627', '#ffd566', '#ffe9a3'];
  const hoja = (x, a, b, giro, c) => { if (giro > 0.35) R(x, a, b, 3, 1, c); else if (giro > -0.35) { R(x, a, b, 2, 2, c); } else R(x, a, b, 1, 3, c); };

  /* Portada: cuando hay ráfaga, pasan hojas de derecha a izquierda */
  function soplo(cv) {
    const x = cv.getContext('2d'); let W = 0, H = 0, antes = 0;
    const hs = Array.from({ length: 26 }, (_, i) => ({ i, x: -99, y: 0, v: 1 }));
    function medir() { const e = cv.clientWidth < 700 ? 3 : 4; W = cv.width = Math.ceil(cv.clientWidth / e); H = cv.height = Math.ceil(cv.clientHeight / e); }
    function pintar(ms) {
      const t = ms / 1000, dt = Math.min(0.1, antes ? t - antes : 0.04), f = clima(t); antes = t; x.clearRect(0, 0, W, H);
      hs.forEach((h) => {
        if (h.x < -6 || h.y > H) { if (Math.random() > dt * Math.max(0.01, f - 0.45) * 0.55) { h.x = -99; return; } h.x = W + 4 + Math.random() * 20; h.y = H * (0.05 + Math.random() * 0.8); h.v = 0.7 + Math.random() * 0.8; h.c = HOJAS[1 + Math.floor(Math.random() * 3)]; }
        const g = Math.sin(t * 3.4 * h.v + h.i); h.x -= (12 + f * 46) * h.v * dt; h.y += (5 + g * 13) * dt; hoja(x, h.x, h.y, g, h.c);
      });
    }
    return { cv, medir, pintar, fps: 30 };
  }

  /* Footer: montón de hojas; el cursor las levanta */
  function hojarasca(cv, oir) {
    const x = cv.getContext('2d'); let W = 0, H = 0, e = 4, antes = 0, hs = [], raton = null;
    const lecho = (a, k) => H - 3 - azar(k) * (3 + 9 * Math.pow(0.5 + 0.5 * onda(a * 0.8, 1.4), 2));
    function medir() { e = cv.clientWidth < 700 ? 3 : 4; W = cv.width = Math.ceil(cv.clientWidth / e); H = cv.height = Math.ceil(cv.clientHeight / e); hs = Array.from({ length: Math.round(W * 1.5) }, (_, k) => { const a = azar(k + 900) * W; return { k, x: a, y: lecho(a, k), vx: 0, vy: 0, g: azar(k + 70) * 2 - 1, c: HOJAS[Math.floor(azar(k + 7) * 4)], cae: false }; }); }
    function pintar(ms) {
      const t = ms / 1000, dt = Math.min(0.06, antes ? t - antes : 0.03), f = clima(t); antes = t; x.clearRect(0, 0, W, H);
      R(x, 0, H - 2, W, 2, '#8a3f1c');
      if (Math.random() < dt * (0.5 + f)) { const h = hs[Math.floor(Math.random() * hs.length)]; if (!h.cae) { h.cae = true; h.x = Math.random() * W * 1.15; h.y = -3; h.vx = 0; h.vy = 7; } }
      hs.forEach((h) => {
        if (raton && raton.m > 0.4) { const dx = h.x - raton.x, dy = h.y - raton.y, d = Math.hypot(dx, dy); if (d < 13) { h.cae = true; h.vx += (dx / (d + 1) * 26 + raton.vx * 0.5) * (0.4 + azar(h.k)); h.vy -= (16 + Math.random() * 26); } }
        if (h.cae) {
          h.g = Math.sin(t * 3.2 + h.k); h.vy = Math.min(13, h.vy + 60 * dt); h.vx += ((h.g * 9 - f * 9) - h.vx) * Math.min(1, dt * 1.6); h.vy = Math.max(-46, h.vy); h.vx = Math.max(-60, Math.min(60, h.vx));
          h.x += h.vx * dt; h.y += h.vy * dt; if (h.x < -3) h.x = W + 2; if (h.x > W + 60) h.x = 0; const s = lecho(h.x, h.k); if (h.y >= s && h.vy > 0) { h.y = s; h.cae = false; }
        }
        hoja(x, h.x, h.y, h.g, h.c);
      });
      if (raton) raton.m *= 0.8;
    }
    oir(cv.closest('footer'), 'pointermove', (ev) => { const r = cv.getBoundingClientRect(), a = (ev.clientX - r.left) / e, b = (ev.clientY - r.top) / e; const vx = raton ? a - raton.x : 0, vy = raton ? b - raton.y : 0; raton = { x: a, y: b, vx: Math.max(-20, Math.min(20, vx * 3)), m: Math.min(3, Math.hypot(vx, vy)) }; });
    return { cv, medir, pintar, fps: 30 };
  }

  /* ---------- Comanda: se imprime la primera vez que se ve y se paga con el botón ---------- */
  function comanda(cm, quieto, oir, alVer, fin) {
    const caja = cm.parentNode, b = caja.querySelector('[data-pagar]'), aviso = caja.querySelector('[data-aviso]'); let t = 0;
    const poner = (estado) => { cm.dataset.estado = estado; };
    const luego = (ms, f) => { clearTimeout(t); t = setTimeout(f, ms); };
    const boton = (texto, ocupado) => { b.textContent = texto; if (ocupado) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); };
    /* pedida: la pidió el visitante con el botón; la del scroll no lo bloquea ni se anuncia */
    const imprimir = (pedida) => { boton('Pagar la cuenta', pedida); poner('imprime'); luego(2000, () => { poner('lista'); if (pedida) { boton('Pagar la cuenta', false); aviso.textContent = 'Comanda impresa'; } }); };
    oir(b, 'click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      aviso.textContent = '';
      const estado = cm.dataset.estado;
      if (estado === 'vacia' || estado === 'guardada') { imprimir(true); return; }
      /* si aún se estaba imprimiendo, el papel sale entero antes del sello */
      poner('lista'); boton(b.textContent, true); poner('pagada');
      luego(800, () => { poner('arranca'); luego(700, () => { poner('vacia'); boton('Imprimir otra', false); aviso.textContent = 'Cuenta pagada'; }); });
    });
    b.hidden = false;
    if (!quieto()) { poner('guardada'); alVer(cm, () => { if (cm.dataset.estado === 'guardada') imprimir(false); }); }
    fin.push(() => { clearTimeout(t); poner('lista'); boton('Pagar la cuenta', false); b.hidden = true; });
  }

  /* ---------- Arranque ---------- */
  function iniciar(doc) {
    const raiz = doc.querySelector('[data-cartel]'); if (!raiz) return () => {};
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)'), quieto = () => mq.matches, fin = [], tareas = []; let vivo = true, raf = 0;
    const oir = (el, n, f, o) => { if (!el) return; el.addEventListener(n, f, o); fin.push(() => el.removeEventListener(n, f, o)); };
    const ver = new IntersectionObserver((es) => es.forEach((v) => { v.target._ve = v.isIntersecting; }), { rootMargin: '60px' });
    const una = new IntersectionObserver((es) => es.forEach((v) => { if (v.isIntersecting && v.target._una) { v.target._una(); v.target._una = null; una.unobserve(v.target); } }), { threshold: 0.25 });
    fin.push(() => ver.disconnect(), () => una.disconnect());
    const alVer = (el, f) => { el._una = f; una.observe(el); };

    raiz.querySelectorAll('[data-monte]').forEach((cv) => { const k = monte(cv, quieto, oir); k.antes = 0; k.medir(); k.pintar(performance.now()); tareas.push(k); ver.observe(cv); });
    raiz.querySelectorAll('[data-cultivo]').forEach((cv) => { const k = cultivo(cv, quieto, oir); k.antes = 0; k.medir(); tareas.push(k); ver.observe(cv); if (doc.fonts) doc.fonts.ready.then(() => { if (vivo) k.medir(); }); });
    const bordes = [...raiz.querySelectorAll('[data-pasto]')]; bordes.forEach(pasto);

    raiz.querySelectorAll('[data-soplo]').forEach((cv) => { const k = soplo(cv); k.antes = 0; k.medir(); tareas.push(k); ver.observe(cv); });
    raiz.querySelectorAll('[data-hojarasca]').forEach((cv) => { const k = hojarasca(cv, oir); k.antes = 0; k.medir(); k.pintar(performance.now()); tareas.push(k); ver.observe(cv); });
    const hora = raiz.querySelector('[data-hora]');
    if (hora) { const pon = () => { hora.textContent = ', donde son las ' + new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' }).format(new Date()).replace(/\.$/, '').replace(/\s/g, '\u00a0'); }; pon(); const id = setInterval(pon, 20000); fin.push(() => clearInterval(id)); }

    const oficios = [...raiz.querySelectorAll('[data-oficio]')];
    oficios.forEach((b) => oir(b, 'click', () => oficios.forEach((o) => o.setAttribute('aria-expanded', String(o === b && b.getAttribute('aria-expanded') !== 'true')))));

    const cm = raiz.querySelector('[data-comanda]'); if (cm) comanda(cm, quieto, oir, alVer, fin);
    if (!quieto()) {
      raiz.querySelectorAll('.foto').forEach((f) => { f.classList.add('trama'); alVer(f, () => { f.classList.add('llena'); setTimeout(() => f.classList.remove('trama', 'llena'), 1500); }); });
    }
    /* sin cursor, el color y el acercamiento llegan al entrar en pantalla; se quitan al salir del todo para que se repitan */
    if (window.matchMedia('(hover: none)').matches) {
      const viva = new IntersectionObserver((es) => es.forEach((v) => { if (v.intersectionRatio >= 0.6) v.target.classList.add('viva'); else if (!v.isIntersecting) v.target.classList.remove('viva'); }), { threshold: [0, 0.6], rootMargin: '-54px 0px -8% 0px' });
      raiz.querySelectorAll('.tecnologias, .ficha .foto').forEach((el) => viva.observe(el));
      fin.push(() => viva.disconnect());
    }
    raiz.querySelectorAll('[data-copiar]').forEach((b) => { const o = b.textContent; oir(b, 'click', async () => { let ok = true; try { await navigator.clipboard.writeText(b.dataset.copiar); } catch (err) { ok = false; } b.textContent = ok ? 'Correo copiado' : 'Selecciónalo y cópialo'; setTimeout(() => { b.textContent = o; }, 2200); }); });

    /* enlaces internos: recorre la página desde donde estés hasta la sección, hacia arriba o hacia abajo.
       Lo hace siempre, también con "reducir movimiento" activado en el sistema. */
    let viaje = 0; const frenar = () => { cancelAnimationFrame(viaje); viaje = 0; };
    ['wheel', 'touchstart', 'keydown'].forEach((n) => oir(window, n, frenar, { passive: true }));
    raiz.querySelectorAll('a[href^="#"]').forEach((a) => oir(a, 'click', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const meta = doc.getElementById(a.getAttribute('href').slice(1)); if (!meta) return; ev.preventDefault(); frenar();
      const caja = doc.scrollingElement, ir = (y) => caja.scrollTo({ top: y, behavior: 'instant' });
      const fin2 = Math.max(0, Math.min(caja.scrollHeight - window.innerHeight, caja.scrollTop + meta.getBoundingClientRect().top - (meta.id === 'inicio' ? 0 : 53)));
      const y0 = caja.scrollTop, d = fin2 - y0, dura = Math.min(2600, 800 + Math.abs(d) * 0.3); let t0 = 0;
      const paso = (ms) => { if (!t0) t0 = ms; const p = Math.min(1, (ms - t0) / dura), e = p - Math.sin(p * 6.28318) / 6.28318; ir(y0 + d * e); if (p < 1 && vivo) { viaje = requestAnimationFrame(paso); return; } viaje = 0; meta.setAttribute('tabindex', '-1'); meta.focus({ preventScroll: true }); try { history.pushState(null, '', '#' + meta.id); } catch (err) { /* vista sin historial */ } };
      viaje = requestAnimationFrame(paso);
    }));
    fin.push(frenar);

    const menu = raiz.querySelector('.menu'), secs = [...raiz.querySelectorAll('[data-menu]')]; let color = '';
    function alBajar() {
      let s = secs[0]; secs.forEach((q) => { if (q.getBoundingClientRect().top < 40) s = q; });
      if (s && s.dataset.menu !== color) { color = s.dataset.menu; const [f, t] = color.split(' '); menu.style.setProperty('--fondo-menu', f); menu.style.setProperty('--tinta-menu', t); }
    }
    oir(doc, 'scroll', alBajar, { passive: true, capture: true }); alBajar();

    let tm = 0, wAntes = raiz.clientWidth; const re = new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { if (!vivo) return; if (raiz.clientWidth !== wAntes) { wAntes = raiz.clientWidth; tareas.forEach((k) => { k.medir(); k.pintar(performance.now()); }); bordes.forEach(pasto); } alBajar(); }, 90); });
    re.observe(raiz); fin.push(() => { re.disconnect(); clearTimeout(tm); });

    function ciclo(ms) {
      if (!vivo) return; raf = requestAnimationFrame(ciclo);
      tareas.forEach((k) => { if (!k.cv._ve || (quieto() && !k.suave) || ms - k.antes < 1000 / k.fps - 3) return; k.antes = ms; k.pintar(ms); });
    }
    raf = requestAnimationFrame(ciclo);
    return () => { vivo = false; cancelAnimationFrame(raf); fin.forEach((f) => f()); };
  }
  window.Cartel = { iniciar };
})();

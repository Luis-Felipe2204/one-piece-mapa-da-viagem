// Ferramentas de desenho: traço de tinta, cor chapada e luz vindo da esquerda.
// Todas as funções devolvem texto SVG. Quadro padrão: 260 x 200, linha da água perto de y = 158.
{
  const TINTA = '#1b2347';
  let seq = 0;

  const n1 = v => Math.round(v * 10) / 10;
  const rgb = c => (c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c).match(/[0-9a-f]{2}/gi).map(h => parseInt(h, 16));
  const mix = (a, b, t) => {
    const A = rgb(a), B = rgb(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const esc = (c, t = .2) => mix(c, '#2a2458', t);
  const cla = (c, t = .3) => mix(c, '#fffbe8', t);

  // Sorteio com semente: o mesmo desenho sai sempre igual.
  const sorte = s => () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Formas básicas
  const c = (d, f, w = 1.6) => `<path d="${d}" fill="${f}" stroke="${TINTA}" stroke-width="${w}"/>`;
  const m = (d, f, o) => `<path d="${d}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
  const l = (d, cor = TINTA, w = 1.6, o) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}"${o ? ` opacity="${o}"` : ''}/>`;
  const e = (x, y, rx, ry, f, w = 1.6) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${w ? ` stroke="${TINTA}" stroke-width="${w}"` : ''}/>`;
  const q = (x, y, w, h, f, t = 1.6, rx = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${f}"${t ? ` stroke="${TINTA}" stroke-width="${t}"` : ''}/>`;
  const em = (x, y, s, conteudo, rot = 0) => `<g transform="translate(${n1(x)} ${n1(y)})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${Array.isArray(s) ? s.join(' ') : s})` : ''}">${conteudo}</g>`;
  const op = (o, conteudo) => `<g opacity="${o}">${conteudo}</g>`;

  // Forma com miolo recortado: cor de base, sombras dentro e contorno por cima.
  const F = (d, cor, dentro = '', w = 1.6) => {
    const id = 'r' + (++seq);
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${cor}"/><g clip-path="url(#${id})">${dentro}</g>` +
      (w ? `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${w}"/>` : '');
  };

  // Curva suave passando pelos pontos
  const suave = (p, fechado = true) => {
    const N = p.length, at = i => fechado ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))];
    let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
    for (let i = 0; i < (fechado ? N : N - 1); i++) {
      const a = at(i - 1), b = at(i), g = at(i + 1), h = at(i + 2);
      d += `C${n1(b[0] + (g[0] - a[0]) / 6)} ${n1(b[1] + (g[1] - a[1]) / 6)} ${n1(g[0] - (h[0] - b[0]) / 6)} ${n1(g[1] - (h[1] - b[1]) / 6)} ${n1(g[0])} ${n1(g[1])}`;
    }
    return d + (fechado ? 'Z' : '');
  };
  // Contorno de ilha: elipse irregular
  const ilha = (cx, cy, rx, ry, seed = 1, k = .07, n = 13) => {
    const r = sorte(seed), p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, f = 1 + (r() - .5) * 2 * k;
      p.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
    }
    return suave(p);
  };
  // Costa com água rasa e espuma em volta
  const costa = (d, cor, dentro = '', w = 1.6) =>
    `<path d="${d}" fill="none" stroke="#fff" stroke-width="26" opacity=".14"/>` +
    `<path d="${d}" fill="none" stroke="#fff" stroke-width="12" opacity=".3"/>` +
    `<path d="${d}" fill="none" stroke="#fff" stroke-width="5.5" opacity=".85"/>` + F(d, cor, dentro, w);

  // ---------------------------------------------------------------- objetos
  function arvore(x, y, s = 1, cor = '#5aae4c') {
    return em(x, y, s,
      c('M-2.4 1L-1.7 -12H1.7L2.4 1Z', '#8a5a34', 1.4) +
      c('M-12 -13C-17 -19 -12 -27 -6.5 -26C-5 -34 6 -34 7.5 -27C14 -27 17 -19 12 -13C8 -8 -8 -8 -12 -13Z', cor, 1.6) +
      m('M11 -13.6C7 -9.4 -7 -9.4 -11 -13.6C-3 -12 6 -14 7.8 -25.6C13 -25.6 15.4 -19 11 -13.6Z', esc(cor, .22)) +
      l('M-9 -20C-8.6 -22.6 -6.6 -23.6 -4.6 -23.4M-2.6 -28.6C-1 -30 1 -30.2 2.6 -29.6', cla(cor, .5), 1.5));
  }
  function palmeira(x, y, s = 1, inc = 5, cor = '#4bb05c') {
    const f = (rot, sx = 1) => em(0, 0, [sx, 1], c('M0 0C4 -7 14 -9 21 -1C15 -2.6 10 -1.6 8 1.6C6 -.4 3 -.6 0 0Z', cor, 1.3), rot);
    return em(x, y, s,
      c(`M-2.4 1C-1.6 -12 ${inc - 3} -22 ${inc - 1} -31H${inc + 2.4}C${inc + 1} -20 2.4 -12 2.6 1Z`, '#bd8449', 1.4) +
      l(`M-1.6 -7h3.6M-.4 -14.4h3.4M${inc * .35} -21.6h3`, esc('#bd8449', .4), 1) +
      em(inc + .6, -31, 1, f(24) + f(24, -1) + em(0, 0, 1, f(-22) + f(-22, -1)) + f(-62) + e(-2, 1.6, 2, 2, '#8a5a34', 1) + e(2.2, 2, 2, 2, '#8a5a34', 1)));
  }
  function pinheiro(x, y, s = 1, neve = true, cor = '#3d8b66') {
    return em(x, y, s,
      c('M-1.8 1V-6H1.8V1Z', '#7a5233', 1.3) +
      c('M0 -36L-6.4 -24H-3.6L-9.4 -14H-5.4L-12.4 -4H12.4L5.4 -14H9.4L3.6 -24H6.4Z', cor, 1.6) +
      m('M0 -34L4.8 -25H2L8 -15H3.6L10 -5H2C5 -12 3 -26 0 -34Z', esc(cor, .24)) +
      (neve ? m('M0 -35L-5.2 -25L-2 -26.4L.4 -24.4L3 -26.6L5.2 -25ZM-8 -15L-4.4 -21L-1 -17.6L3 -20.6L5 -20L8 -15L4 -16.6L0 -14.2L-4 -16.6ZM-11 -5L-6.6 -11.4L-3 -8L2 -11L6.6 -11.4L11 -5L6 -7L1 -4.6L-5 -7.2Z', '#fff') : ''));
  }
  // Casa de duas águas: frente à esquerda e lateral à direita. (x, y) = canto de baixo da frente
  function casa(x, y, w, h, tel = '#e4573d', par = '#fff1d6', o = {}) {
    const d = o.d ?? w * .8, rh = o.rh ?? w * .55, a = x + w / 2, t = y - h, luz = o.luz || '#7fcdec', k = Math.min(1.5, .7 + w / 22);
    return q(x + w, t, d, h, esc(par, .2), k) +
      c(`M${n1(a)} ${n1(t - rh)}h${n1(d)}L${n1(x + w + d + 2)} ${n1(t + 1.5)}h${n1(-d)}Z`, esc(tel, .16), k) +
      c(`M${n1(x)} ${n1(y)}V${n1(t)}L${n1(a)} ${n1(t - rh)}L${n1(x + w)} ${n1(t)}V${n1(y)}Z`, par, k) +
      l(`M${n1(x - 2)} ${n1(t + 1.6)}L${n1(a)} ${n1(t - rh)}L${n1(x + w + 2)} ${n1(t + 1.6)}`, TINTA, k * 3) +
      l(`M${n1(x - 2)} ${n1(t + 1.6)}L${n1(a)} ${n1(t - rh)}L${n1(x + w + 2)} ${n1(t + 1.6)}`, tel, k * 1.35) +
      (o.porta === false ? '' : c(`M${n1(a - w * .14)} ${n1(y)}v${n1(-Math.min(h * .62, w * .5))}h${n1(w * .28)}V${n1(y)}Z`, '#7b4a2c', k * .8)) +
      (d > 6 ? q(x + w + d * .3, t + h * .26, d * .4, h * .36, luz, k * .8) : '');
  }
  // Torre com telhado em cone
  function torre(x, y, w, h, tel = '#e4573d', par = '#fff1d6', o = {}) {
    const t = y - h, rh = o.rh ?? w * 1.1, luz = o.luz || '#7fcdec', k = Math.min(1.5, .8 + w / 26);
    return q(x, t, w, h, par, k) + m(`M${n1(x + w * .62)} ${n1(t)}H${n1(x + w - .6)}V${n1(y - .6)}H${n1(x + w * .62)}Z`, esc(par, .2)) +
      c(`M${n1(x - 2.4)} ${n1(t + 1)}L${n1(x + w / 2)} ${n1(t - rh)}L${n1(x + w + 2.4)} ${n1(t + 1)}Z`, tel, k) +
      m(`M${n1(x + w / 2 + .4)} ${n1(t - rh + 2.6)}L${n1(x + w + .6)} ${n1(t + .2)}H${n1(x + w * .6)}Z`, esc(tel, .24)) +
      (o.janela === false ? '' : q(x + w * .3, t + h * .2, w * .26, Math.min(h * .24, w * .5), luz, k * .75, 1));
  }
  function cupula(x, y, r, cor = '#2fa6a0', o = {}) {
    const a = o.a ?? 1.08;
    return c(`M${n1(x - r)} ${n1(y)}C${n1(x - r * 1.28)} ${n1(y - r * .9 * a)} ${n1(x - r * .42)} ${n1(y - r * 1.24 * a)} ${n1(x)} ${n1(y - r * 1.62 * a)}C${n1(x + r * .42)} ${n1(y - r * 1.24 * a)} ${n1(x + r * 1.28)} ${n1(y - r * .9 * a)} ${n1(x + r)} ${n1(y)}Z`, cor, 1.4) +
      m(`M${n1(x + r * .95)} ${n1(y - .7)}C${n1(x + r * 1.16)} ${n1(y - r * .86 * a)} ${n1(x + r * .4)} ${n1(y - r * 1.16 * a)} ${n1(x + .6)} ${n1(y - r * 1.5 * a)}C${n1(x + r * .5)} ${n1(y - r * .8)} ${n1(x + r * .4)} ${n1(y - r * .3)} ${n1(x + r * .2)} ${n1(y - .7)}Z`, esc(cor, .22)) +
      l(`M${n1(x)} ${n1(y - r * 1.62 * a)}v${n1(-r * .5)}`, TINTA, 1.4) + e(x, y - r * 1.62 * a - r * .5, 1.7, 1.7, '#ffc93c', 1);
  }
  function nuvem(x, y, s = 1, cor = '#ffffff', w = 1.5, sombra) {
    const d = 'M-26 8C-37 8 -38 -4 -28 -5C-28 -15 -14 -19 -9 -11C-4 -21 13 -20 15 -9C25 -13 34 -2 27 6C24 9 -20 9 -26 8Z';
    return em(x, y, s, (w ? c(d, cor, w) : m(d, cor)) + m('M-26 7C-32 7 -34 1 -30 -2C-26 4 -10 2 0 4C12 5 24 2 28 -2C29 2 28 5 26 6C23 8 -20 8 -26 7Z', sombra || esc(cor, .12)));
  }
  function moinho(x, y, s = 1, tel = '#e4573d') {
    const pa = r => em(0, 0, 1, l('M0 0V-23', TINTA, 1.6) + c('M1 -4H6.4V-23H1Z', '#fff7e2', 1.2) + l('M1 -10h5.4M1 -16.4h5.4', TINTA, .8), r);
    return em(x, y, s,
      c('M-9.6 1L-6.4 -34H6.4L9.6 1Z', '#fff1d6', 1.6) + m('M2 -33H5.8L8.8 .2H3.4Z', esc('#fff1d6', .2)) +
      c('M-3 1V-8.6C-3 -12 3 -12 3 -8.6V1Z', '#7b4a2c', 1.2) + q(-2.2, -22, 4.4, 5.4, '#7fcdec', 1.1, 1) +
      c('M-8.4 -33C-8.4 -44 8.4 -44 8.4 -33Z', tel, 1.6) +
      em(0, -37, 1, `<g class="gira">${pa(20) + pa(110) + pa(200) + pa(290)}</g>` + e(0, 0, 2.2, 2.2, '#ffc93c', 1.2)));
  }
  function bandeira(x, y, s = 1, cor = '#e4573d', mastro = 22) {
    return em(x, y, s, l(`M0 0V${-mastro}`, TINTA, 1.7) + c(`M.6 ${-mastro}C5 ${-mastro - 3} 9 ${-mastro + 3} 15 ${-mastro}V${-mastro + 9}C9 ${-mastro + 12} 5 ${-mastro + 6} .6 ${-mastro + 9}Z`, cor, 1.3));
  }
  function farol(x, y, s = 1, cor = '#e4573d') {
    return em(x, y, s,
      F('M-8 1L-5.4 -38H5.4L8 1Z', '#fffaf0', m('M-9 -9L9 -14V-24L-9 -19ZM-9 -30L9 -35V-46L-9 -41Z', cor) + m('M2 -40H9V2H4Z', '#2a2458', .18), 1.6) +
      q(-7, -41, 14, 3.4, '#fffaf0', 1.3) + q(-4.4, -49, 8.8, 8, '#ffe27a', 1.3) + c('M-6.4 -49L0 -57L6.4 -49Z', cor, 1.4));
  }
  function pedra(x, y, s = 1, cor = '#9aa0b5') {
    return em(x, y, s, l('M-14 2C-8 5 8 5 14 2', '#fff', 3, .8) + c('M-11 2L-8 -7L-1 -12L7 -8L11 2Z', cor, 1.5) + m('M-1 -11L6.6 -7.6L10 1.2H2Z', esc(cor, .24)));
  }
  function pier(x, y, s = 1) {
    return em(x, y, s, l('M-6 4V11M6 4V11M-9 12V19M9 12V19', TINTA, 2.4) + c('M-5 -2H5L11 15H-11Z', '#c98d52', 1.4) + l('M-6 3H6M-8 8H8', esc('#c98d52', .35), 1.1));
  }
  function bote(x, y, s = 1, vela = '#ffffff', casco = '#b8713a') {
    return em(x, y, s,
      l('M-14 5C-6 8 8 8 15 5', '#fff', 2.4, .8) + l('M0 0V-23', TINTA, 1.6) +
      c('M1.4 -22C9 -16 11 -8 11 -3H1.4Z', vela, 1.3) + c('M-1.4 -18C-6 -12 -8 -7 -8 -3H-1.4Z', esc(vela, .08), 1.3) +
      c('M-13 -1H13C12 5 8 6 5 6H-6C-9 6 -12 4 -13 -1Z', casco, 1.5));
  }
  function balao(x, y, r, cor = '#c9f0ff') {
    return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${cor}" fill-opacity=".45" stroke="#fff" stroke-width="1.4"/>` +
      l(`M${n1(x - r * .6)} ${n1(y - r * .2)}A${n1(r * .66)} ${n1(r * .66)} 0 0 1 ${n1(x - r * .1)} ${n1(y - r * .62)}`, '#fff', Math.max(1, r * .16));
  }
  // Fileira de prédios encostados
  function predios(x0, x1, y, o = {}) {
    const r = sorte(o.seed || 1), h = o.h || [16, 28], w = o.w || [10, 16], tel = o.tel || ['#e4573d', '#f08a3c', '#3f86c9'],
      par = o.par || ['#fff1d6', '#ffe3b0', '#fbe0cf'], luz = o.luz || '#7fcdec', cume = o.cume ?? .45, pega = a => a[Math.floor(r() * a.length)];
    let x = x0, s = '';
    while (x < x1 - w[0] * .6) {
      const W = Math.min(w[0] + r() * (w[1] - w[0]), x1 - x), H = h[0] + r() * (h[1] - h[0]), p = pega(par), t = pega(tel), topo = y - H;
      s += q(x, topo, W, H, p, 1.2) + m(`M${n1(x + W * .66)} ${n1(topo)}H${n1(x + W - .5)}V${n1(y)}H${n1(x + W * .66)}Z`, esc(p, .16));
      if (cume) s += c(`M${n1(x - 1.4)} ${n1(topo + .6)}L${n1(x + W * .28)} ${n1(topo - W * cume)}H${n1(x + W * .72)}L${n1(x + W + 1.4)} ${n1(topo + .6)}Z`, t, 1.2);
      else s += q(x - 1, topo - 2.4, W + 2, 3, t, 1.1);
      for (let j = topo + 4; j < y - 5; j += 7) for (let i = 0; i < 2; i++) if (r() > .16) s += q(x + W * (i ? .6 : .18), j, W * .22, 3.4, r() > (o.acesas ?? .8) ? '#ffd75a' : luz, .8);
      x += W;
    }
    return s;
  }
  // Telhado oriental em andares
  function pagode(x, y, andares, w0, o = {}) {
    const cT = o.tel || '#3a78b8', cP = o.par || '#ffeecb', dw = o.dw ?? 7, h = o.h ?? 11, ab = o.aba ?? 7;
    let s = '', w = w0, b = y;
    for (let i = 0; i < andares; i++) {
      const t = b - h;
      s += q(x - w / 2, t, w, h, cP, 1.3) + m(`M${n1(x + w * .2)} ${n1(t)}H${n1(x + w / 2 - .6)}V${n1(b)}H${n1(x + w * .2)}Z`, esc(cP, .18));
      const nj = Math.max(1, Math.round(w / 13));
      for (let j = 0; j < nj; j++) s += q(x - w / 2 + (j + .5) * w / nj - 2, t + h * .32, 4, h * .42, o.luz || '#6f4a34', .9);
      const W = w / 2 + ab, up = 3.4;
      s += c(`M${n1(x - W)} ${n1(t - .5)}C${n1(x - W * .7)} ${n1(t - 1)} ${n1(x - w * .36)} ${n1(t - 5)} ${n1(x - w * .32)} ${n1(t - 8.6)}H${n1(x + w * .32)}C${n1(x + w * .36)} ${n1(t - 5)} ${n1(x + W * .7)} ${n1(t - 1)} ${n1(x + W)} ${n1(t - .5)}L${n1(x + W - 3)} ${n1(t + up)}H${n1(x - W + 3)}Z`, cT, 1.4) +
        m(`M${n1(x + w * .1)} ${n1(t - 7.8)}H${n1(x + w * .3)}C${n1(x + w * .34)} ${n1(t - 4)} ${n1(x + W * .7)} ${n1(t - .4)} ${n1(x + W - 2)} ${n1(t)}L${n1(x + W - 4)} ${n1(t + up - .8)}H${n1(x + w * .2)}Z`, esc(cT, .24));
      b = t - 8; w -= dw;
    }
    return s + (o.ponta === false ? '' : l(`M${n1(x)} ${n1(b)}v-11`, TINTA, 1.8) + e(x, b - 11, 2.2, 2.2, '#ffc93c', 1.2));
  }
  function fumaca(x, y, s = 1, cor = '#f1ece6') {
    return em(x, y, s, c('M-5 0C-14 -4 -12 -15 -3 -15C-8 -25 6 -33 12 -25C22 -33 36 -24 30 -14C36 -6 22 2 14 -4C8 4 0 4 -5 0Z', cor, 1.5) +
      m('M-4 -1C2 2 8 2 13 -6C20 0 32 -6 29 -13C33 -8 24 1 14 -5C8 3 0 3 -4 -1Z', esc(cor, .18)));
  }
  function peixe(x, y, s = 1, cor = '#ffb13c') {
    return em(x, y, s, c('M-9 0C-5 -6 4 -6 8 0C4 6 -5 6 -9 0ZM8 0L14 -5V5Z', cor, 1.2) + e(-4.6, -1.2, 1, 1, TINTA, 0));
  }
  const estrela = (x, y, r = 5, cor = '#ffc93c', w = 1.2) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .46 : r; d += (i ? 'L' : 'M') + n1(x + Math.cos(a) * k) + ' ' + n1(y + Math.sin(a) * k); }
    return c(d + 'Z', cor, w);
  };

  const ESTILO = '<style>.gira{animation:gira 9s linear infinite}.sobe{animation:sobe 4.5s ease-in-out infinite alternate}.pisca{animation:pisca 2.6s ease-in-out infinite alternate}' +
    '@keyframes gira{to{transform:rotate(360deg)}}@keyframes sobe{to{transform:translateY(-4px)}}@keyframes pisca{to{opacity:.35}}' +
    '@media (prefers-reduced-motion:reduce){.gira,.sobe,.pisca{animation:none}}</style>';

  window.Arte = {
    TINTA, mix, esc, cla, sorte, c, m, l, e, q, em, op, F, suave, ilha, costa,
    arvore, palmeira, pinheiro, casa, torre, cupula, nuvem, moinho, bandeira, farol, pedra, pier, bote, balao,
    predios, pagode, fumaca, peixe, estrela, ESTILO,
    ilhas: {},     // id -> função que desenha a ilha
    cache: {},
  };
}

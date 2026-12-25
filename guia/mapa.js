// O mapa: uma tira de mar que rola para o lado, com as ilhas na ordem da história e o barco andando na rota.
{
  const { P, porId } = window.Viagem, A = window.Arte;
  const ALT = 520, PASSO = 198, LARG = 236;          // medidas do desenho; a tela só aumenta ou diminui tudo junto
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };

  // ------------------------------------------------------------ onde fica cada coisa
  const lugar = {}, pts = [[40, 300], [200, 262]], regioes = [], decor = [];
  let x = 470, cima = true;
  const regiao = (nome, sub, larg) => { regioes.push({ x: x - 60, nome, sub }); x += larg; };
  regioes.push({ x: 60, nome: 'East Blue', sub: 'o mar mais calmo do mundo' });
  for (const p of P) {
    if (p.ilhota) continue;
    const prox = P[p.i + 1], ilhota = prox && prox.ilhota ? prox : null;
    if (p.id === 'reverse' || p.id === 'tritoes') {
      x += 110;
      const m = p.id === 'reverse';
      lugar[p.id] = { x, y: m ? 128 : 166, w: 300, meio: true };
      pts.push(...(m ? [[x - 112, 330], [x - 62, 306], [x - 26, 214], [x + 2, 166], [x + 28, 214], [x + 60, 300], [x + 112, 316]] : [[x - 130, 250], [x - 66, 312], [x, 336], [x + 66, 312], [x + 130, 262]]));
      x += 268;
      if (ilhota) lugar[ilhota.id] = { x: x + 70, y: 334, w: 150, ilhota: true, cima: false };
      regiao(m ? 'Grand Line' : 'Novo Mundo', m ? 'primeira metade: o Paraíso' : 'a segunda metade', m ? 180 : 350);
      cima = !m;
    } else {
      lugar[p.id] = { x, y: cima ? 6 : 290, w: LARG, cima };
      pts.push([x, cima ? 296 : 234]);
      if (ilhota) { // a ilhota de filler fica no vão da outra fileira, fora da rota
        x += 176;
        lugar[ilhota.id] = { x, y: cima ? 334 : 40, w: 150, ilhota: true, cima: !cima };
        pts.push([x, cima ? 256 : 270]);
        x += 206;
      } else x += PASSO;
      cima = !cima;
    }
  }
  regioes.push({ x: x - 50, nome: 'Continua', sub: 'o anime volta em 2027' });
  const TAM = x + 260;
  pts.push([TAM - 20, 262]);

  // ------------------------------------------------------------ rota em curva, com comprimento medido
  const linha = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], n = Math.max(6, Math.round((c[0] - b[0]) / 8));
    for (let j = 0; j < n; j++) {
      const t = j / n, h = (k, m) => { // Catmull-Rom com tangente proporcional ao passo, para não dar laço
        const v0 = (c[k] - a[k]) / Math.max(1, c[0] - a[0]) * (c[0] - b[0]), v1 = (d[k] - b[k]) / Math.max(1, d[0] - b[0]) * (c[0] - b[0]);
        return (2 * t ** 3 - 3 * t ** 2 + 1) * b[k] + (t ** 3 - 2 * t ** 2 + t) * v0 + (3 * t ** 2 - 2 * t ** 3) * c[k] + (t ** 3 - t ** 2) * v1;
      };
      linha.push([h(0), h(1), 0]);
    }
  }
  for (let i = 1; i < linha.length; i++) linha[i][2] = linha[i - 1][2] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]);
  const TOTAL = linha[linha.length - 1][2];
  const busca = (k, v) => { let a = 0, b = linha.length - 1; while (b - a > 1) { const m = (a + b) >> 1; linha[m][k] <= v ? a = m : b = m; } return a; };
  const noS = s => { const i = busca(2, Math.max(0, Math.min(TOTAL, s))), p = linha[i], q = linha[Math.min(i + 1, linha.length - 1)], t = q[2] > p[2] ? (s - p[2]) / (q[2] - p[2]) : 0; return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, inc: Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI }; };
  const doX = v => { const i = busca(0, v), p = linha[i], q = linha[Math.min(i + 1, linha.length - 1)]; return p[2] + (q[2] - p[2]) * (q[0] > p[0] ? (v - p[0]) / (q[0] - p[0]) : 0); };
  const trecho = (s0, s1) => { let d = ''; const pega = p => (d += (d ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)); pega(noS(s0)); for (const p of linha) if (p[2] > s0 && p[2] < s1) pega({ x: p[0], y: p[1] }); pega(noS(s1)); return d; };
  // onde o barco para: anda em frente à ilha conforme os episódios passam
  const ancora = (id, f) => { const l = lugar[id], a = l.ilhota ? 30 : l.meio ? 118 : 74; return doX(l.x - a + 2 * a * f); };

  // ------------------------------------------------------------ enfeites do mar
  const muro = (cx, l) => { // a muralha vermelha que corta o mundo
    const r = A.sorte(cx | 0), e = [], d = []; for (let y = -10; y <= ALT + 10; y += 26) { e.push([cx - l / 2 + (r() - .5) * 22, y]); d.push([cx + l / 2 + (r() - .5) * 22, y]); }
    const f = 'M' + e.map(p => p.map(v => v.toFixed(0)).join(' ')).join('L') + 'L' + d.reverse().map(p => p.map(v => v.toFixed(0)).join(' ')).join('L') + 'Z';
    let riscos = ''; for (let i = 0; i < 26; i++) { const y = r() * ALT, X = cx - l / 2 + 16 + r() * (l - 60); riscos += `M${X.toFixed(0)} ${y.toFixed(0)}l${(16 + r() * 22).toFixed(0)} ${(r() * 6 - 3).toFixed(0)}`; }
    return `<path d="${f}" fill="none" stroke="#fff" stroke-width="16" opacity=".35"/><path d="${f}" fill="none" stroke="#fff" stroke-width="7" opacity=".8"/>` + A.F(f, '#cf5f4d', A.m(`M${cx + l * .16} -10H${cx + l}V${ALT + 10}H${cx + l * .2}Z`, '#a8453e') + A.m(`M${cx - l} -10H${cx - l * .34}V${ALT + 10}H${cx - l}Z`, '#e58369') + A.l(riscos, '#8a3938', 2.2), 2.4);
  };
  const rosa = (X, Y, r) => { let s = `<circle cx="${X}" cy="${Y}" r="${r}" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><circle cx="${X}" cy="${Y}" r="${r * .74}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>`; for (let i = 0; i < 8; i++) { const g = i % 2 ? .62 : 1.12; s += `<g transform="translate(${X} ${Y}) rotate(${i * 45}) scale(${g})"><path d="M0 ${-r}L${r * .17} ${-r * .17}L0 0Z" fill="${i ? '#fff' : '#e4573d'}" stroke="#1b2347" stroke-width="1.4"/><path d="M0 ${-r}L${-r * .17} ${-r * .17}L0 0Z" fill="${i ? '#bfe9f0' : '#b83f2d'}" stroke="#1b2347" stroke-width="1.4"/></g>`; } return s + `<text x="${X}" y="${Y - r * 1.2}" text-anchor="middle" fill="#fff" font-size="24" font-family="'Lilita One',sans-serif">N</text>`; };
  const barril = (X, Y) => A.em(X, Y, 1, A.l('M-17 9C-8 13 8 13 17 9', '#fff', 3, .8) + A.c('M-11 -12H11C15 -5 15 3 11 10H-11C-15 3 -15 -5 -11 -12Z', '#c98d52', 1.8) + A.l('M-13 -6H13M-13 4H13', '#7a4c2e', 2.6) + A.l('M-4 -12C-6 -4 -6 2 -4 10M4 -12C6 -4 6 2 4 10', '#a06a38', 1.2), 14);
  const monstro = (X, Y, k = '#5b8f6a') => A.em(X, Y, 1, [[0, 26, 24], [46, 22, 19], [84, 17, 14]].map(([a, w, h]) => A.F(`M${a - w} 12C${a - w} ${-h} ${a + w} ${-h} ${a + w} 12Z`, k, A.m(`M${a + 2} ${-h}H${a + w + 4}V14H${a + 8}Z`, A.esc(k, .22)), 1.8) + A.l(`M${a - w - 5} 13c8 5 ${2 * w} 5 ${2 * w + 10} 0`, '#fff', 3, .8)).join('') + A.F('M-40 14C-44 -20 -58 -30 -50 -46C-44 -60 -20 -58 -14 -46L-4 -42C-2 -36 -8 -32 -16 -32C-24 -28 -22 -8 -16 14Z', k, A.m('M-26 -60C-6 -56 0 -30 -18 -26C-26 -14 -20 0 -14 16H-26Z', A.esc(k, .22)), 1.8) + A.e(-28, -45, 3.4, 3.8, '#fff', 1.4) + A.e(-27, -44.4, 1.6, 1.8, A.TINTA, 0) + A.l('M-46 13c8 5 30 5 38 0', '#fff', 3, .8));
  const redemoinho = (X, Y, s = 1) => A.em(X, Y, s, A.l('M-34 0C-34 -14 34 -16 36 0C36 13 -24 14 -24 1C-24 -8 22 -9 23 0C23 8 -12 8 -12 1C-12 -4 10 -4 10 0', '#fff', 3.4, .6));
  const gaivota = (X, Y) => A.l(`M${X} ${Y}q10 -11 18 0q8 -11 18 0`, '#fff', 3, .95);
  const garrafa = (X, Y) => A.em(X, Y, 1, A.l('M-16 8C-8 12 8 12 16 8', '#fff', 3, .8) + A.em(0, 0, 1, A.c('M-13 -5H4C7 -5 8 -3 12 -3H17V3H12C8 3 7 5 4 5H-13C-16 5 -16 -5 -13 -5Z', '#a8e6cf', 1.6) + A.q(-9, -3, 11, 6, '#fff6d6', 1) + A.q(17, -2, 4, 4, '#b9783f', 1.1), -18));

  // ------------------------------------------------------------ monta a tira
  let rolo, caixa, tira, barco, barcoImg, feito, falta, alvo, sAlvo = null, k = 1, sAtual = null, voo = 0, segue = false, ilhas = {}, qualBarco = '', aoAbrir = () => { };

  function montar(el, abrir) {
    rolo = el; aoAbrir = abrir;
    caixa = $('div', 'caixa'); tira = $('div', 'tira'); caixa.append(tira);
    tira.style.width = TAM + 'px';
    const rev = lugar.reverse.x, tri = lugar.tritoes.x, L = TAM;
    const pc = v => (v / L * 100).toFixed(2) + '%';
    tira.style.setProperty('--rev', pc(rev)); tira.style.setProperty('--tri', pc(tri));
    let f = muro(rev, 150) + muro(tri, 170) + [rev, tri].map(v => `<text class="muralha" transform="translate(${v + 9} 76) rotate(-90)" text-anchor="middle">Red Line</text>`).join('') + rosa(230, 150, 62) + barril(392, 412);
    for (const r of regioes) f += `<g class="reg"><text x="${r.x}" y="${r.nome === 'East Blue' ? 420 : 120}">${r.nome}</text><text class="sub" x="${r.x + 2}" y="${r.nome === 'East Blue' ? 450 : 152}">${r.sub}</text></g>`;
    // enfeites nos vãos entre ilhas da mesma fileira
    const vaos = P.filter(p => !p.ilhota && !lugar[p.id].meio).map(p => lugar[p.id]);
    vaos.forEach((v, i) => { // o lado oposto ao da ilha
      const ocupado = Object.values(lugar).some(o => o.ilhota && Math.abs(o.x - v.x) < 150 && o.cima !== v.cima) || i === 0 || (!v.cima && regioes.some(r => v.x > r.x - 80 && v.x < r.x + 330)); if (ocupado) return;
      const X = v.x, Y = v.cima ? 420 : 104, t = i % 7;
      f += t === 0 ? gaivota(X - 40, Y - 30) + gaivota(X + 6, Y - 52) : t === 1 ? A.em(X, Y + 10, 1.1, A.bote(0, 0, 1)) : t === 2 ? monstro(X - 14, Y + 6, v.x > tri ? '#8a6bb0' : '#5b8f6a') : t === 3 ? A.pedra(X - 14, Y, 1.5) + A.pedra(X + 14, Y + 10, 1) : t === 4 ? redemoinho(X, Y, 1.2) : t === 5 ? garrafa(X, Y) : A.peixe(X - 20, Y, 1.4, '#ffcf4a') + A.peixe(X + 14, Y + 18, 1.1, '#ff8a6b') + A.peixe(X + 24, Y - 14, 1, '#ffcf4a');
    });
    // desvios pontilhados até as ilhotas de filler
    for (const p of P) if (p.ilhota) { const o = lugar[p.id], a = noS(doX(o.x)); f += `<path class="desvio" d="M${a.x.toFixed(0)} ${a.y.toFixed(0)}L${o.x} ${o.cima ? 196 : 342}"/>`; }
    f += `<path class="rota-fundo" d="${trecho(0, TOTAL)}"/><path class="rota-falta"/><path class="rota-destino"/><path class="rota-feita"/>`;
    tira.innerHTML = `<div class="mar"></div><svg class="fundo" viewBox="0 0 ${TAM} ${ALT}" width="${TAM}" height="${ALT}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${f}</svg>`;
    feito = tira.querySelector('.rota-feita'); falta = tira.querySelector('.rota-falta'); alvo = tira.querySelector('.rota-destino');
    for (const p of P) {
      const l = lugar[p.id], b = $('button', 'ilha' + (l.ilhota ? ' ilhota' : '') + (l.meio ? ' meio' : '') + (l.cima ? ' cima' : ''));
      b.type = 'button'; b.dataset.id = p.id; b.tabIndex = -1;
      b.style.cssText = `left:${l.x - l.w / 2}px;top:${l.y}px;width:${l.w}px`;
      const im = $('img'); im.alt = ''; im.width = l.w; im.height = Math.round(l.w * 200 / 260); im.decoding = 'async'; im.draggable = false;
      b.append(im, $('span', 'pino'), $('span', 'placa'));
      b.querySelector('.placa').innerHTML = `<b>${p.nome}</b><i>${p.ini}–${p.fim}</i>`;
      tira.append(b); ilhas[p.id] = b;
    }
    barco = $('div', 'barco'); barcoImg = $('img'); barcoImg.alt = ''; barcoImg.draggable = false; barco.append(barcoImg); tira.append(barco);
    rolo.append(caixa);

    tira.addEventListener('click', ev => { const b = ev.target.closest('.ilha'); if (b && !arrastou) aoAbrir(b.dataset.id); });
    rolo.addEventListener('keydown', teclas);
    for (const t of ['wheel', 'touchstart', 'pointerdown']) rolo.addEventListener(t, () => { segue = false; }, { passive: true });
    arrastar(); medir();
    const obs = new ResizeObserver(() => { const c = centro(); if (medir()) rolar(c, false); }); obs.observe(rolo);
  }
  const medir = () => { const n = rolo.clientHeight / ALT; if (!n || Math.abs(n - k) < .002) return false; k = n; tira.style.transform = `scale(${k})`; caixa.style.width = TAM * k + 'px'; return true; };
  const centro = () => (rolo.scrollLeft + rolo.clientWidth / 2) / k;
  const rolar = (X, suave = true) => rolo.scrollTo({ left: X * k - rolo.clientWidth / 2, behavior: suave && !calmo.matches ? 'smooth' : 'auto' });

  // arrastar com o mouse (no toque, a rolagem já é do navegador)
  let arrastou = false;
  function arrastar() {
    let x0 = null, s0 = 0;
    rolo.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse' || ev.button) return; x0 = ev.clientX; s0 = rolo.scrollLeft; arrastou = false; });
    addEventListener('pointermove', ev => { if (x0 === null) return; const d = ev.clientX - x0; if (Math.abs(d) > 5) { arrastou = true; rolo.classList.add('pegou'); } if (arrastou) rolo.scrollLeft = s0 - d; });
    addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; rolo.classList.remove('pegou'); setTimeout(() => { arrastou = false; }, 0); });
  }
  function teclas(ev) {
    const b = ev.target.closest('.ilha'), passo = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (!passo && ev.key !== 'Home' && ev.key !== 'End') return;
    ev.preventDefault(); segue = false;
    const i = ev.key === 'Home' ? 0 : ev.key === 'End' ? P.length - 1 : b ? porId[b.dataset.id].i + passo : -1;
    if (i < 0 && !b) { rolo.scrollBy({ left: passo * rolo.clientWidth * .6, behavior: calmo.matches ? 'auto' : 'smooth' }); return; }
    const p = P[Math.max(0, Math.min(P.length - 1, i))]; focar(p.id);
  }
  const focar = id => { for (const b of Object.values(ilhas)) b.tabIndex = -1; ilhas[id].tabIndex = 0; ilhas[id].focus({ preventScroll: true }); rolar(lugar[id].x); };

  const pinta = s => {
    const p = noS(s), re = sAtual !== null && s < sAtual - .01;
    barco.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
    barcoImg.style.setProperty('--inc', Math.max(-20, Math.min(20, p.inc * .45)).toFixed(1) + 'deg');
    barco.classList.toggle('volta', re && voo > 0);
    sAtual = s; return p;
  };
  const riscar = () => { feito.setAttribute('d', trecho(0, sAtual)); falta.setAttribute('d', trecho(sAtual, TOTAL)); alvo.setAttribute('d', sAlvo > sAtual ? trecho(sAtual, sAlvo) : ''); };

  // leva o barco até s, com a câmera junto
  function navegar(s, animado, pronto) {
    cancelAnimationFrame(voo); voo = 0;
    if (sAtual === null || !animado || calmo.matches || Math.abs(s - sAtual) < 1) { const p = pinta(s); riscar(); if (animado) rolar(p.x); pronto?.(); return; }
    const a = sAtual, d = s - a, dur = Math.min(5200, 900 + Math.abs(d) * 1.5), perto = Math.abs(centro() - noS(a).x) * k < rolo.clientWidth * .5; let t0 = null; segue = true;
    if (!perto) rolar(noS(a).x, false);
    const c0 = centro(); riscar();
    const quadro = t => {
      t0 ??= t; const f = Math.min(1, (t - t0) / dur), g = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      voo = 1; const p = pinta(a + d * g); riscar();
      if (segue) rolo.scrollLeft = (c0 + (p.x - c0) * Math.min(1, f * 5)) * k - rolo.clientWidth / 2;
      if (f < 1) voo = requestAnimationFrame(quadro); else { voo = 0; barco.classList.remove('volta'); pronto?.(); }
    };
    voo = requestAnimationFrame(quadro);
  }

  // atualiza ilhas, rota e barco a partir das contas da viagem
  function atualizar(c, { animado = false, pronto } = {}) {
    const { e, est } = c, iAt = c.atual.p.i;
    for (const s of est) {
      const { p } = s, b = ilhas[p.id], escondida = e.nevoa && p.i > iAt && s.vistos === 0, seg = p.segredoEp && c.V.has(p.segredoEp) || c.ultimo && p.segredoEp && c.ultimo.k >= p.segredoEp;
      const extra = (p.id === 'skypiea' && c.V.has(193)) || (p.id === 'thriller' && c.V.has(340)), src = escondida ? A.imgNevoa() : A.imgIlha(p.id, seg || extra);
      const im = b.querySelector('img'); if (im.src !== src) im.src = src;
      const fora = s.rota === 0 && !s.vistos;
      b.classList.toggle('visto', s.estado === 'visto' && c.comecou); b.classList.toggle('atual', p.i === iAt && !!c.proximo); b.classList.toggle('fora', fora); b.classList.toggle('escondida', escondida);
      b.classList.toggle('destino', e.destino === p.id);
      b.querySelector('b').textContent = escondida ? '?' : p.nome;
      b.querySelector('i').textContent = fora && p.ilhota ? 'filler, ' + p.ini + '–' + p.fim : p.ini + '–' + p.fim;
      b.setAttribute('aria-label', `${escondida ? 'Ilha escondida' : p.nome}, episódios ${p.ini} a ${p.fim}${p.i === iAt ? ', vocês estão aqui' : s.estado === 'visto' ? ', já visitada' : fora ? ', fora da rota' : ''}${e.destino === p.id ? ', destino marcado' : ''}`);
      if (!document.activeElement?.closest?.('.ilha')) b.tabIndex = p.i === iAt ? 0 : -1;
    }
    const qual = window.Viagem.barcoEm(c.ultimo ? c.ultimo.k : 0);
    if (qual !== qualBarco) { qualBarco = qual; barcoImg.src = A.imgBarco(qual); }
    sAlvo = e.destino ? ancora(e.destino, 0) : null;
    const s = c.proximo ? ancora(c.atual.p.id, c.parte) : ancora('elbaf', 1);
    navegar(s, animado, pronto);
  }

  window.Mapa = {
    montar, atualizar, lugar,
    achar: suave => sAtual !== null && rolar(noS(sAtual).x, suave),
    ir: id => rolar(lugar[id].x),
    andar: d => { segue = false; rolo.scrollBy({ left: d * rolo.clientWidth * .7, behavior: calmo.matches ? 'auto' : 'smooth' }); },
    // qual ilha está no meio da tela
    ladoDoBarco: () => { if (sAtual === null) return 0; const X = noS(sAtual).x * k - rolo.scrollLeft; return X < 10 ? -1 : X > rolo.clientWidth - 10 ? 1 : 0; },
    noMeio: () => { const c = centro(); let m = P[0]; for (const p of P) if (!p.ilhota && Math.abs(lugar[p.id].x - c) < Math.abs(lugar[m.id].x - c)) m = p; return m; },
    x: () => rolo.scrollLeft, porX: v => { rolo.scrollLeft = v; },
  };
}

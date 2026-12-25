// Cartões-postais: a ilha no clima dela. Quadro: 480 x 270, horizonte em y = 150.
{
  const A = window.Arte;
  const { TINTA, esc, sorte, c, m, l, e, q, em, nuvem, balao, estrela, peixe } = A;

  const CLIMA = {
    foosha: 'dia', orange: 'dia', syrup: 'dia', baratie: 'dia', arlong: 'tarde', loguetown: 'tempestade', warship: 'dia',
    reverse: 'neblina', whisky: 'noite', garden: 'selva', drum: 'neve', alabasta: 'deserto', cabras: 'dia', jaya: 'sol', skypiea: 'ceu', g8: 'dia',
    longring: 'dia', water7: 'sol', enies: 'sol', posenies: 'festa', gelo: 'neve', thriller: 'assombro', spa: 'dia', sabaody: 'bolhas', amazon: 'selva',
    impel: 'prisao', marineford: 'tarde', rusukaina: 'dia', tritoes: 'fundo', z: 'dia', punk: 'punk', dressrosa: 'sol', prata: 'dia', zou: 'neblina',
    novato: 'dia', cake: 'doce', levely: 'altura', wano: 'petalas', onigashima: 'trovao', egghead: 'futuro', elbaf: 'aurora',
  };

  // céu (alto, baixo), mar (longe, perto), nuvem
  const TOM = {
    dia: ['#8fdcf5', '#e2f8ff', '#3fc0d6', '#2598b8', '#ffffff'],
    sol: ['#5cc8f2', '#d4f5ff', '#35b9d6', '#1f8fb4', '#ffffff'],
    tarde: ['#ffb469', '#ffe6b0', '#4aa9bd', '#2b7f9d', '#fff0d8'],
    festa: ['#ff9f7a', '#ffe2a6', '#4aa0bd', '#2f789c', '#ffeccf'],
    tempestade: ['#59618c', '#a9b4cf', '#4d84a0', '#2f5f80', '#8b90b2'],
    trovao: ['#2c2850', '#6a5f94', '#3f5586', '#2a3a68', '#57527f'],
    noite: ['#1f2a63', '#5a6bb0', '#2c5f95', '#1c4374', '#6f7cb8'],
    assombro: ['#3a3566', '#8d82b4', '#4b5a8c', '#333f6e', '#9a92bf'],
    neblina: ['#9fb9d6', '#e6eff6', '#5fa9c2', '#3c84a4', '#f4f8fb'],
    selva: ['#7fd0c0', '#e4f7d6', '#3fb7ae', '#248a92', '#ffffff'],
    neve: ['#9cc4e6', '#eef7fd', '#5fb0d0', '#3a87b0', '#ffffff'],
    deserto: ['#ffc45c', '#fff0c2', '#4fb8c4', '#2f90a6', '#fff4da'],
    ceu: ['#4fb6f0', '#c9efff', '#f4faff', '#d6e8fa', '#ffffff'],
    bolhas: ['#7fd6ea', '#e6fbf0', '#46bfc6', '#2a96aa', '#ffffff'],
    punk: ['#e88a63', '#d8e8f4', '#4f9fc0', '#33769f', '#efe3ea'],
    doce: ['#ffb7d2', '#fff0f5', '#ff9fc0', '#e67aa4', '#fff7fb'],
    altura: ['#4d9fe6', '#d2ecff', '#3f9fd0', '#2a78b0', '#ffffff'],
    petalas: ['#8fd0f2', '#ffe9f1', '#46b0cc', '#2b86ac', '#ffffff'],
    futuro: ['#6fd0e8', '#e8fff4', '#40b6cc', '#2690b0', '#ffffff'],
    aurora: ['#3f6fb8', '#cfeaf4', '#5aa7cc', '#3a7fae', '#ffffff'],
    fundo: ['#1c86b4', '#0c4a83', '#0c4a83', '#08315f', '#ffffff'],
    prisao: ['#8fb6d6', '#dcebf5', '#1b6a9c', '#0b3560', '#ffffff'],
  };

  const espalha = (sem, n, x0, x1, y0, y1, f) => { const r = sorte(sem); let s = ''; for (let i = 0; i < n; i++) s += f(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r(), i); return s; };
  const ondas = (sem, y0, cor, o) => { const r = sorte(sem); let d = ''; for (let i = 0; i < 26; i++) { const y = y0 + 8 + Math.pow(r(), 1.2) * (262 - y0), k = .5 + (y - y0) / 120, x = r() * 470; d += `M${x.toFixed(0)} ${y.toFixed(0)}q${(6 * k).toFixed(1)} ${(-4 * k).toFixed(1)} ${(12 * k).toFixed(1)} 0t${(12 * k).toFixed(1)} 0`; } return l(d, cor, 2, o); };
  const sol = (x, y, r = 24) => `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="#fff6c4" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#fff6c4" opacity=".4"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe27a"/>`;
  const longe = (cor, o) => m('M0 150C18 138 34 134 52 142C64 132 84 130 98 146L104 150ZM392 150C402 138 418 136 430 143C444 130 468 132 480 140V150Z', cor, o);
  const gaivotas = l('M66 58q6 -6 11 0q5 -6 11 0M100 42q5 -5 9 0q4 -5 9 0M388 74q6 -6 11 0q5 -6 11 0', TINTA, 1.8, .7);

  const EXTRA = {
    dia: () => sol(408, 48) + nuvem(70, 52, 1.1, '#fff', 0, '#cfeaf5') + nuvem(330, 34, .8, '#fff', 0, '#cfeaf5') + nuvem(440, 104, .9, '#fff', 0, '#cfeaf5') + nuvem(22, 112, .7, '#fff', 0, '#cfeaf5'),
    sol: () => sol(64, 50, 30) + nuvem(420, 58, 1.2, '#fff', 0, '#cfeaf5') + nuvem(360, 30, .6, '#fff', 0, '#cfeaf5') + nuvem(36, 118, .7, '#fff', 0, '#cfeaf5'),
    tarde: () => sol(72, 116, 32) + nuvem(410, 48, 1.2, '#fff2da', 0, '#f7c98f') + nuvem(110, 40, .9, '#fff2da', 0, '#f7c98f') + nuvem(452, 110, .8, '#fff2da', 0, '#f7c98f'),
    festa: () => sol(420, 118, 30) + espalha(4, 34, 0, 480, 4, 140, (x, y, r, i) => `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="5" height="8" rx="1" fill="${['#e4573d', '#ffcf4a', '#3f86c9', '#5aae4c', '#fff'][i % 5]}" transform="rotate(${(r * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`),
    tempestade: () => nuvem(60, 34, 1.7, '#6f7599', 0) + nuvem(420, 40, 1.9, '#656b90', 0) + nuvem(250, 14, 2, '#7d83a6', 0) + espalha(9, 46, -10, 490, 30, 250, (x, y) => l(`M${x.toFixed(0)} ${y.toFixed(0)}l-6 18`, '#dbe8f5', 1.6, .65)),
    trovao: () => nuvem(70, 40, 2, '#4a4573', 0) + nuvem(410, 34, 2.1, '#3f3a66', 0) + nuvem(240, 14, 2.2, '#534d7e', 0) + espalha(12, 50, -10, 490, 30, 250, (x, y) => l(`M${x.toFixed(0)} ${y.toFixed(0)}l-7 20`, '#b9c4ea', 1.6, .5)),
    noite: () => `<circle cx="400" cy="54" r="27" fill="#fff6d6"/><circle cx="390" cy="48" r="23" fill="#2a3770"/>` + espalha(5, 44, 0, 480, 4, 140, (x, y, r) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(.8 + r * 1.4).toFixed(1)}" fill="#fff"/>`),
    assombro: () => `<circle cx="396" cy="58" r="34" fill="#f6edc9"/><circle cx="386" cy="50" r="5" fill="#e0d3a4"/><circle cx="406" cy="68" r="7" fill="#e0d3a4"/>` + m('M0 128C60 112 120 134 190 122C260 110 330 134 480 116V160H0Z', '#d9d2ec', .35),
    neblina: () => m('M0 96C70 80 140 106 220 92C300 78 380 104 480 88V130C360 142 260 120 160 134C100 142 40 130 0 136Z', '#fff', .55) + nuvem(70, 60, 1.4, '#fff', 0, '#d5e3ee') + nuvem(420, 50, 1.5, '#fff', 0, '#d5e3ee'),
    selva: () => sol(416, 48) + nuvem(60, 44, 1, '#fff', 0, '#d5efe4') + nuvem(452, 112, .8, '#fff', 0, '#d5efe4'),
    neve: () => nuvem(60, 40, 1.3, '#fff', 0, '#d2e4f2') + nuvem(424, 34, 1.4, '#fff', 0, '#d2e4f2'),
    deserto: () => sol(410, 58, 32) + nuvem(64, 48, .8, '#fff4da', 0, '#f9d99a'),
    ceu: () => sol(62, 46, 28) + nuvem(420, 40, 1.1, '#fff', 0, '#cfe6fb'),
    bolhas: () => sol(420, 44) + nuvem(50, 44, .9, '#fff', 0, '#d5efe4'),
    punk: () => m('M240 0H480V150H240C262 100 224 50 240 0Z', '#bcdcf2', .75) + nuvem(70, 40, 1.3, '#a4584a', 0, '#8a4a44') + nuvem(420, 38, 1.3, '#fff', 0, '#d2e4f2'),
    doce: () => nuvem(70, 48, 1.3, '#fff', 0, '#ffd3e2') + nuvem(416, 40, 1.4, '#fff', 0, '#ffd3e2') + nuvem(454, 112, .8, '#fff', 0, '#ffd3e2'),
    altura: () => sol(60, 46) + nuvem(420, 52, 1.1, '#fff', 0, '#cfe6fb'),
    petalas: () => sol(416, 46) + nuvem(56, 50, 1, '#fff', 0, '#f5d5e2'),
    futuro: () => sol(60, 46) + nuvem(430, 60, .9, '#fff', 0, '#cfeaf5') + l('M330 20h40M390 34h54M20 96h38', '#fff', 3, .7),
    aurora: () => m('M0 30C80 0 140 60 220 34C300 8 380 58 480 22V66C380 98 300 50 220 76C140 100 80 44 0 74Z', '#8ff0c8', .5) + m('M0 66C90 44 150 92 240 70C320 50 400 92 480 62V84C400 112 320 72 240 92C150 112 90 66 0 90Z', '#b9a6f5', .4),
    fundo: () => [60, 170, 300, 410].map((x, i) => m(`M${x} -10L${x - 40 - i * 6} 270H${x + 40 + i * 6}L${x + 26} -10Z`, '#bff4ff', .1)).join('') + espalha(8, 22, 0, 480, 10, 250, (x, y, r) => balao(x, y, 2 + r * 5)),
    prisao: () => nuvem(60, 30, .9, '#fff', 0, '#cfe0ee') + nuvem(426, 34, 1, '#fff', 0, '#cfe0ee'),
  };

  const FRENTE = {
    neve: () => espalha(3, 60, 0, 480, 0, 270, (x, y, r) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.4 + r * 2.4).toFixed(1)}" fill="#fff" opacity=".9"/>`),
    petalas: () => espalha(6, 34, 0, 480, 4, 262, (x, y, r) => em(x, y, .8 + r * .7, m('M0 0C4 -5 9 -3 9 1C6 5 2 4 0 0Z', '#ffa9c4'), Math.round(r * 360))),
    doce: () => espalha(7, 22, 0, 480, 4, 262, (x, y, r, i) => em(x, y, .8 + r * .5, c('M-4 0A4 4 0 1 1 4 0A4 4 0 1 1 -4 0ZM-4 0L-9 -3V3ZM4 0L9 -3V3Z', ['#ff7b9c', '#7fcdec', '#ffcf33', '#7ed0a2'][i % 4], 1.1), Math.round(r * 180))),
    bolhas: () => espalha(15, 14, 0, 480, 10, 240, (x, y, r, i) => balao(x, y, 5 + r * 11, ['#c9f0ff', '#ffe1f0', '#e8ffd9'][i % 3])),
    aurora: () => espalha(13, 40, 0, 480, 100, 270, (x, y, r) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.2 + r * 2).toFixed(1)}" fill="#fff" opacity=".9"/>`),
    punk: () => espalha(17, 26, 250, 480, 20, 250, (x, y, r) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.4 + r * 2).toFixed(1)}" fill="#fff" opacity=".9"/>`) + espalha(18, 18, 0, 220, 20, 200, (x, y, r) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + r * 1.8).toFixed(1)}" fill="#ffd75a"/>`),
    assombro: () => m('M0 214C70 196 150 226 240 210C330 194 400 224 480 206V240C400 252 320 232 240 246C150 258 70 236 0 248Z', '#e9e3f6', .4),
    neblina: () => m('M0 206C80 192 150 216 230 204C320 190 400 214 480 200V226C400 236 330 220 240 230C150 240 80 222 0 232Z', '#fff', .5),
  };

  A.cena = (id, o = {}) => {
    const k = CLIMA[id] || 'dia', [c1, c2, m1, m2] = TOM[k], g = 'g' + id;
    const H = k === 'fundo' ? 270 : k === 'prisao' ? 92 : 150;
    const mar = k === 'fundo' ? '' : k === 'ceu'
      ? m('M0 270V176C30 160 60 158 84 172C110 150 150 154 170 170C200 152 240 154 262 172C290 152 330 154 352 172C380 156 420 156 440 172C456 164 470 166 480 172V270Z', `url(#${g}b)`)
      : `<rect y="${H}" width="480" height="${270 - H}" fill="url(#${g}b)"/>` + (k === 'prisao' ? '' : longe(esc(c2, .22), .55)) + ondas(id.length * 7 + 3, H, '#ffffff', k === 'prisao' ? .16 : .42);
    const [dx, dy, s] = k === 'fundo' ? [84, 10, 1.2] : k === 'prisao' ? [84, 12, 1.2] : [84, 10, 1.2];
    return `<defs><linearGradient id="${g}a" x2="0" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="${g}b" x2="0" y2="1"><stop stop-color="${m1}"/><stop offset="1" stop-color="${m2}"/></linearGradient></defs>` +
      `<rect width="480" height="${H}" fill="url(#${g}a)"/>` + (EXTRA[k] ? EXTRA[k]() : '') + mar + (k === 'dia' || k === 'sol' || k === 'tarde' ? gaivotas : '') +
      em(dx, dy, s, A.ilhas[id]({ ...o, cena: true })) + (FRENTE[k] ? FRENTE[k]() : '') +
      (o.barco ? em(14, 158, .92, A.barcos[o.barco]()) : '');
  };

  // Imagens prontas para usar em <img>, guardadas para não redesenhar
  const poe = (chave, quadro, faz) => A.cache[chave] || (A.cache[chave] = URL.createObjectURL(new Blob(
    [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${quadro}" stroke-linejoin="round" stroke-linecap="round">${A.ESTILO}${faz()}</svg>`], { type: 'image/svg+xml' })));
  A.imgIlha = (id, segredo) => poe(`i-${id}-${segredo ? 1 : 0}`, '0 0 260 200', () => A.ilhas[id]({ segredo }));
  A.imgCena = (id, segredo, barco) => poe(`c-${id}-${segredo ? 1 : 0}-${barco || ''}`, '0 0 480 270', () => A.cena(id, { segredo, barco }));
  A.imgNevoa = () => poe('nevoa', '0 0 260 200', () => nuvem(84, 96, 1.7, '#fff', 1.4, '#cfe0ee') + nuvem(182, 92, 1.6, '#fff', 1.4, '#cfe0ee') + nuvem(130, 74, 1.7, '#fff', 1.4, '#cfe0ee') + nuvem(66, 140, 1.7, '#fff', 1.4, '#cfe0ee') + nuvem(194, 140, 1.7, '#fff', 1.4, '#cfe0ee') + nuvem(130, 134, 2.3, '#fff', 1.4, '#cfe0ee') +
    l('M118 108C118 90 146 90 146 106C146 118 132 118 132 130', TINTA, 7) + e(132, 143, 3.6, 3.6, TINTA, 0));
  A.imgBarco = k => poe('b-' + k, '0 0 130 110', () => A.barcos[k]());
}

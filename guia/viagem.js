// As contas da viagem: rotas, progresso, horas e datas. Sem nada de tela, para dar para testar.
{
  const D = window.VIAGEM;
  const LOG = 2000;                       // chave dos episódios da versão Log: 2001, 2002...
  const CATS = {
    c: { nome: 'Não pode pular', curto: 'essencial' },
    h: { nome: 'Da história', curto: 'história' },
    l: { nome: 'Pode pular', curto: 'opcional' },
    f: { nome: 'Filler', curto: 'filler' },
  };
  const ROTAS = {
    historia: { nome: 'História sem enrolação', desc: 'Tudo que é história. Pula filler e o que não muda nada.' },
    rapida: { nome: 'Rápida até Water 7', desc: 'Só o essencial até Long Ring Long Land. De Water 7 em diante, a história completa.' },
    essencial: { nome: 'Só o que não dá para pular', desc: 'O esqueleto da história. Perde bastante contexto e ritmo.' },
    tudo: { nome: 'Tudo, com filler', desc: 'Todos os episódios, na ordem em que saíram.' },
  };
  const NOVO = { v: '', p: '', ate: 0, rota: 'historia', ilhas: {}, log: false, min: 24, ritmo: 2, destino: '', nevoa: false, diario: [] };

  const P = D.paradas.map((p, i) => ({ ...p, i }));
  const porId = Object.fromEntries(P.map(p => [p.id, p]));
  const paradaDoEp = n => P.find(p => n >= p.ini && n <= p.fim);
  const iWater7 = porId.water7.i;

  // "1-3,8" <-> Set
  const ler = t => {
    const s = new Set();
    for (const x of String(t || '').split(',')) {
      const [a, b] = x.split('-').map(Number);
      if (a > 0) for (let n = a, f = Math.min(b || a, a + 3000); n <= f; n++) s.add(n);
    }
    return s;
  };
  const escrever = s => {
    const o = [...s].sort((a, b) => a - b), r = [];
    for (let i = 0; i < o.length; i++) { let j = i; while (o[j + 1] === o[j] + 1) j++; r.push(j > i ? o[i] + '-' + o[j] : '' + o[i]); i = j; }
    return r.join(',');
  };

  // Aceita um estado salvo por qualquer versão da página e completa o que faltar.
  const limpar = e => {
    const r = { ...NOVO, ...(e && typeof e === 'object' ? e : {}) };
    r.v = escrever(ler(r.v)); r.p = escrever(ler(r.p));
    r.ate = Number(r.ate) || 0;
    if (!ROTAS[r.rota]) r.rota = 'historia';
    r.ilhas = Object.fromEntries(Object.entries(r.ilhas || {}).filter(([k, v]) => porId[k] && ROTAS[v]));
    r.log = !!r.log; r.nevoa = !!r.nevoa;
    r.min = Math.min(30, Math.max(15, Number(r.min) || 24));
    r.ritmo = Math.min(12, Math.max(.5, Number(r.ritmo) || 2));
    if (!porId[r.destino]) r.destino = '';
    r.diario = (Array.isArray(r.diario) ? r.diario : []).filter(x => x && /^\d{4}-\d\d-\d\d$/.test(x.d) && x.n > 0).slice(-60);
    return r;
  };

  // A fila inteira, na ordem de exibição
  const montarFila = log => {
    const f = [];
    for (const p of P) {
      if (log && p.log) for (let i = 1; i <= p.log; i++) f.push({ k: LOG + i, nome: 'Log ' + i, cat: 'c', p });
      else for (let n = p.ini; n <= p.fim; n++) f.push({ k: n, nome: '' + n, cat: D.cat[n - 1], p });
    }
    f.forEach((x, i) => { x.i = i; });
    return f;
  };
  const FILAS = { false: montarFila(false), true: montarFila(true) };
  const INDICE = { false: new Map(FILAS.false.map(x => [x.k, x.i])), true: new Map(FILAS.true.map(x => [x.k, x.i])) };

  // Posição de um episódio na fila, mesmo quando a versão Log troca os números de uma ilha
  const indice = (k, log) => {
    if (!k) return -1;
    const m = INDICE[log];
    if (m.has(k)) return m.get(k);
    const t = P.find(p => p.log), tam = t.fim - t.ini + 1;
    if (log && k >= t.ini && k <= t.fim) return m.get(t.ini - 1) + Math.floor((k - t.ini + 1) / tam * t.log);
    if (!log && k > LOG) return m.get(t.ini - 1) + Math.floor((k - LOG) / t.log * tam);
    return -1;
  };

  const rotaDa = (p, e) => { const r = e.ilhas[p.id] || e.rota; return r === 'rapida' ? (p.i < iWater7 ? 'essencial' : 'historia') : r; };
  const naRota = (x, e) => { const r = rotaDa(x.p, e); return r === 'tudo' || x.cat === 'c' || (r === 'historia' && x.cat === 'h'); };

  const nota = x => {
    if (x.k > LOG) return 'Versão reeditada da Ilha dos Homens-Peixe.';
    for (const t of ['chave', 'leve', 'filler', 'misto']) for (const g of x.p[t]) if (g.faixas.some(([a, b]) => x.k >= a && x.k <= b)) return g.nota;
    return '';
  };

  // Tudo o que a tela precisa saber, a partir do estado salvo
  function calcular(e, hoje = new Date()) {
    const fila = FILAS[e.log], V = ler(e.v), J = ler(e.p), iAte = indice(e.ate, e.log);
    const est = P.map(p => ({ p, rota: 0, feitos: 0, vistos: 0, c: 0, h: 0, l: 0, f: 0, antes: 0, primeiro: null, ultimo: null }));
    let vistos = 0, faltam = 0, proximo = null, total = 0, feitos = 0;
    const deixados = [];
    for (const x of fila) {
      const s = est[x.p.i], rota = naRota(x, e), v = V.has(x.k), j = J.has(x.k);
      s[x.cat]++;
      if (v) { vistos++; s.vistos++; }
      if (!rota) continue;
      total++; s.rota++; s.primeiro ||= x; s.ultimo = x;
      if (v || j) { feitos++; s.feitos++; }
      else if (x.i <= iAte) { feitos++; s.feitos++; if (x.cat === 'c') deixados.push(x); }
      else { if (!proximo) proximo = x; faltam++; }
    }
    // quantos episódios da rota faltam antes de chegar em cada parada
    let ac = 0;
    for (const s of est) { s.antes = ac; ac += s.rota - s.feitos; }
    const atual = proximo ? est[proximo.p.i] : est[P.length - 1];
    const seguinte = proximo ? est.slice(atual.p.i + 1).find(s => s.rota > 0) || null : null;
    const porDia = e.ritmo * 60 / e.min;
    const data = n => { const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()); d.setDate(d.getDate() + Math.floor(n / porDia)); return d; };
    for (const s of est) {
      s.estado = s.rota === 0 ? (s.vistos ? 'visto' : 'fora') : s.feitos >= s.rota ? 'visto' : proximo && proximo.p.i === s.p.i ? 'atual' : 'futuro';
      s.chegada = data(s.antes); s.falta = s.rota - s.feitos;
    }
    return {
      e, fila, V, J, iAte, est, vistos, faltam, total, feitos, proximo, atual, seguinte, deixados, data, porDia,
      comecou: e.ate > 0 || V.size > 0, fim: faltam ? data(Math.max(0, faltam - 1)) : null,
      ultimo: iAte >= 0 ? fila[iAte] : null,
      parte: atual.rota ? atual.feitos / atual.rota : 0,
      destino: e.destino ? est[porId[e.destino].i] : null,
    };
  }

  // ------------------------------------------------------------------ ações: recebem o estado e devolvem outro
  const dia = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const anotar = (e, itens, agora) => {
    if (!itens.length) return e.diario;
    const d = dia(agora), u = e.diario[e.diario.length - 1], a = itens[0].k, b = itens[itens.length - 1].k;
    if (u && u.d === d) return [...e.diario.slice(0, -1), { d, a: Math.min(u.a, a), b: Math.max(u.b, b), n: u.n + itens.length }];
    return [...e.diario, { d, a, b, n: itens.length }].slice(-60);
  };

  // Vimos até o episódio k. Voltar para trás também vale: desmarca o que vem depois.
  function verAte(e, k, { tudo = false, diario = true, agora = new Date() } = {}) {
    const c = calcular(e), i = indice(k, e.log), V = new Set(c.V), J = new Set(c.J), novos = [];
    if (i < c.iAte) {
      for (const x of c.fila) if (x.i > i && x.i <= c.iAte) { V.delete(x.k); J.delete(x.k); }
    } else {
      for (const x of c.fila) if (x.i > c.iAte && x.i <= i && !V.has(x.k) && (tudo || naRota(x, e) || x.i === i)) { V.add(x.k); J.delete(x.k); novos.push(x); }
    }
    return { ...e, v: escrever(V), p: escrever(J), ate: i < 0 ? 0 : c.fila[i].k, diario: diario ? anotar(e, novos, agora) : e.diario };
  }
  const verProximo = (e, agora) => { const c = calcular(e); return c.proximo ? verAte(e, c.proximo.k, { agora }) : e; };
  const pularProximo = e => { const c = calcular(e); if (!c.proximo) return e; const J = new Set(c.J).add(c.proximo.k); return { ...e, p: escrever(J), ate: c.proximo.k }; };
  const marcar = (e, k, sim) => { const V = ler(e.v), J = ler(e.p); J.delete(k); sim ? V.add(k) : V.delete(k); return { ...e, v: escrever(V), p: escrever(J) }; };
  const deixarPraLa = (e, ks) => { const J = ler(e.p); ks.forEach(k => J.add(k)); return { ...e, p: escrever(J) }; };
  // Já chegamos na ilha: tudo da rota antes dela fica visto
  const chegar = (e, id, op) => { const c = calcular(e), x = c.fila.find(y => y.p.id === id); return x.i ? verAte(e, c.fila[x.i - 1].k, op) : verAte(e, 0, op); };
  const terminar = (e, id, op) => { const s = calcular(e).est[porId[id].i], x = s.ultimo || FILAS[e.log].filter(y => y.p.id === id).pop(); return verAte(e, x.k, op); };

  // Sessão: os próximos episódios que cabem em tantos minutos (ou até acabar a ilha)
  function sessao(c, minutos) {
    const lista = [], pulos = [];
    if (!c.proximo) return { lista, pulos };
    const max = minutos ? Math.max(1, Math.floor(minutos / c.e.min)) : Infinity;
    for (let i = c.iAte + 1; i < c.fila.length && lista.length < max; i++) {
      const x = c.fila[i];
      if (c.V.has(x.k) || c.J.has(x.k)) continue;
      if (naRota(x, c.e)) { if (!minutos && x.p !== c.proximo.p) break; lista.push(x); } else if (lista.length || x.i > c.iAte) pulos.push(x);
    }
    const ult = lista[lista.length - 1];
    return { lista, pulos: pulos.filter(x => ult && x.i < ult.i) };
  }

  // ------------------------------------------------------------------ textos
  const mil = n => n.toLocaleString('pt-BR');
  // com espaço que não quebra, para a hora não se partir em duas linhas
  const tempo = min => { const h = Math.floor(min / 60), m = Math.round(min % 60); return (h >= 100 ? mil(Math.round(min / 60)) + ' h' : h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min').replace(/ /g, '\u00a0'); };
  const quando = (d, hoje = new Date()) => {
    const h0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()), dif = Math.round((d - h0) / 864e5);
    if (dif <= 0) return 'hoje';
    if (dif === 1) return 'amanhã';
    return d.toLocaleDateString('pt-BR', d.getFullYear() === h0.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
  };
  // [37,38,39,41,42] -> "37 a 39, 41 e 42"
  const lista = xs => {
    const r = [];
    for (let i = 0; i < xs.length; i++) { let j = i; while (xs[j + 1] && xs[j + 1].i === xs[j].i + 1) j++; if (j > i + 1) { r.push(`${xs[i].nome} a ${xs[j].nome.replace('Log ', '')}`); i = j; } else r.push(xs[i].nome); }
    return r.length < 2 ? r.join('') : r.slice(0, -1).join(', ') + ' e ' + r[r.length - 1];
  };
  const plural = (n, um, varios) => `${mil(n)} ${n === 1 ? um : varios}`;

  // O barco muda com a história
  const barcoEm = k => { const n = k > LOG ? 520 : k; return n < 17 ? 'bote' : n < 312 ? 'caravela' : n < 321 ? 'bote' : 'navio'; };

  window.Viagem = { D, P, porId, CATS, ROTAS, NOVO, LOG, ler, escrever, limpar, indice, rotaDa, naRota, nota, calcular, verAte, verProximo, pularProximo, marcar, deixarPraLa, chegar, terminar, sessao, mil, tempo, quando, lista, plural, dia, barcoEm, paradaDoEp, filaDe: log => FILAS[!!log] };
}

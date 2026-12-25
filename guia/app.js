// A tela: junta as contas (viagem.js), o mapa (mapa.js) e o que fica salvo (guarda.js).
{
  const W = window.Viagem, G = window.Guarda, A = window.Arte, M = window.Mapa, P = W.P;
  const $ = id => document.getElementById(id);
  const H = s => String(s ?? '').replace(/[&<>"']/g, x => `&#${x.charCodeAt(0)};`);
  const eps = n => W.plural(n, 'episódio', 'episódios');
  const horas = n => W.tempo(n * e.min);

  let e = W.limpar(null), c = W.calcular(e), lido = false, provisorio = false, aberta = '', sel = 0, verDesenho = false, tempo = 120;

  // ------------------------------------------------------------------ selos
  const IC = {
    c: '<path d="M10 1.7l2.6 5.3 5.8.800-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.8l5.8-.8Z" fill="#fff"/>',
    h: '<circle cx="10" cy="10" r="7" fill="#fff"/><path d="M8 6.6l5 3.4-5 3.4Z" fill="#1b2347" stroke-width="1"/>',
    l: '<path d="M3 5l6 5-6 5ZM10 5l6 5-6 5Z" fill="#fff"/>',
    f: '<circle cx="10" cy="10" r="7.4" fill="#fff"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" stroke-width="2.6"/>',
  };
  const icone = k => `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true" stroke="#1b2347" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${IC[k]}</svg>`;
  const selo = k => `<span class="selo cat-${k}">${icone(k)}${W.CATS[k].nome}</span>`;

  // ------------------------------------------------------------------ nomes, com as ilhas escondidas ou não
  const escondida = p => e.nevoa && c.comecou && p.i > c.atual.p.i && !c.est[p.i].vistos && e.destino !== p.id;
  const nome = p => escondida(p) ? 'Ilha escondida' : p.nome;
  const segredo = p => !!c.ultimo && ((p.segredoEp && c.ultimo.k >= p.segredoEp) || (p.id === 'skypiea' && c.V.has(193)) || (p.id === 'thriller' && c.V.has(340)));
  const cena = p => escondida(p) ? A.imgNevoa() : A.imgCena(p.id, segredo(p), '');
  const intervalo = p => p.ini + ' a ' + p.fim;
  const doArco = p => c.fila.filter(x => x.p === p);

  // Por que dá para pular esta lista
  const motivo = xs => xs.every(x => x.cat === 'f') ? 'filler' : xs.every(x => x.cat === 'l') ? 'não muda a história' : xs.some(x => x.cat === 'h') ? 'fora da rota de vocês' : 'filler ou sem peso na história';
  const pule = xs => xs.length ? `Pulem ${W.lista(xs)}: ${motivo(xs)}.` : '';

  // ------------------------------------------------------------------ mudar o estado
  function mudar(novo, txt, { local = false, foto = '' } = {}) {
    if (!G.pode() && !local) { recado(G.porque()); return false; }
    const antes = e, estavaEm = c.atual.p.id;
    e = W.limpar(novo); if (G.pode()) G.salvar(e);
    pintar(true);
    const chegou = !local && c.atual.p.id !== estavaEm && c.atual.p.i > W.porId[estavaEm].i && c.proximo ? c.atual.p : null;
    if (chegou) { txt += ` Terra à vista: ${chegou.nome}.`; foto = cena(chegou); }
    if (txt) recado(txt, { foto, botao: 'Desfazer', faz: () => { e = antes; if (G.pode()) G.salvar(e); pintar(true); recado('Desfeito.'); } });
    return true;
  }

  let relogio = 0;
  function recado(txt, { foto = '', botao = '', faz } = {}) {
    const r = $('recado'), casa = $('ficha').open ? $('ficha') : document.body;
    if (r.parentNode !== casa) casa.append(r);              // o diálogo aberto fica por cima da página
    r.replaceChildren();
    if (foto) { const i = new Image(); i.alt = ''; i.src = foto; r.append(i); }
    const s = document.createElement('span'); s.textContent = txt; r.append(s);
    if (botao) { const b = document.createElement('button'); b.type = 'button'; b.textContent = botao; b.onclick = () => { r.hidden = true; faz(); }; r.append(b); }
    r.hidden = true; void r.offsetWidth; r.hidden = false;
    clearTimeout(relogio); relogio = setTimeout(() => { r.hidden = true; }, botao ? 9000 : 5000);
  }

  // ------------------------------------------------------------------ painel de bordo
  function pintarBordo() {
    const andando = c.comecou || e.inicio;
    $('abrindo').hidden = lido; $('inicio').hidden = !lido || andando; $('agora').hidden = !lido || !andando;
    if (!lido || !andando) return;
    const x = c.proximo, a = c.atual;
    $('aqui-fio').textContent = !x ? 'Vocês viram tudo o que já saiu. Última parada:' : c.comecou ? 'Vocês estão em' : 'A viagem começa em';
    $('aqui-nome').textContent = a.p.nome;
    $('vi').hidden = !x; $('pula-este').hidden = !x || x.cat === 'c'; $('ate-abrir').hidden = !$('ate').hidden;
    if (x) {
      const antes = c.fila.slice(c.iAte + 1, x.i).filter(y => !c.V.has(y.k) && !c.J.has(y.k));
      $('prox-titulo').innerHTML = `<span>Próximo: episódio ${x.nome}</span>${selo(x.cat)}`;
      $('prox-nota').innerHTML = (antes.length ? `<b class="pule">${pule(antes)}</b> ` : '') + H(W.nota(x) || a.p.teaser);
      $('vi').textContent = `Vimos o ${x.nome}`;
    } else {
      $('prox-titulo').textContent = 'O anime volta em 2027.';
      $('prox-nota').textContent = 'Quando saírem episódios novos, é só pedir para o Claude atualizar este guia.';
    }
    const conta = (id, n) => { $(id).innerHTML = `<b>${W.mil(n)}</b> ${n === 1 ? 'episódio' : 'episódios'}`; $(id + '-h').textContent = horas(n); };
    conta('c-vistos', c.vistos); conta('c-faltam', c.faltam);
    // os próximos na fila, com os que dá para pular riscados
    const prox = c.fila.filter(y => y.i > c.iAte && !c.V.has(y.k) && !c.J.has(y.k)).slice(0, 14);
    $('seguir').hidden = !prox.length;
    $('seguir').innerHTML = '<p>A seguir, com o que dá para pular riscado</p>' + prox.map(y => { const r = W.naRota(y, e); return `<button type="button" data-ficha="${y.p.id}" data-n="${y.k}" class="cat-${y.cat}${r ? '' : ' nao'}" aria-label="Episódio ${y.nome}, ${W.CATS[y.cat].nome.toLowerCase()}${r ? '' : ', fora da rota'}">${y.nome}</button>`; }).join('');
    const pc = c.total ? c.feitos / c.total * 100 : 0, ptxt = (pc > 0 && pc < 1 ? 'Menos de 1' : Math.floor(pc)) + '%';
    $('barra-c').style.width = pc + '%'; $('barra').setAttribute('aria-label', ptxt + ' da rota');
    $('marcha').textContent = c.faltam ? `${ptxt} da rota. Com ${W.tempo(e.ritmo * 60)} por dia, chegam ao fim do que já saiu em ${W.quando(c.fim)}.` : 'A rota inteira está feita.';

    // cartão da próxima parada, ou do destino marcado
    const d = c.destino && c.destino.p.i > a.p.i ? c.destino : null, alvo = d || c.seguinte, b = $('proxilha');
    b.hidden = !alvo || !x;
    if (alvo && x) {
      if (!b.firstChild) b.innerHTML = '<img alt=""><span><span></span><b></b><span></span></span>';
      const [i, t] = b.children, [s1, s2, s3] = t.children, src = cena(alvo.p);
      if (i.src !== src) i.src = src;
      s1.textContent = d ? 'Destino marcado' : 'Próxima ilha'; s2.textContent = nome(alvo.p);
      s3.textContent = `em ${eps(alvo.antes)}, ${horas(alvo.antes)}`; b.dataset.id = alvo.p.id;
    }

    // essenciais que ficaram para trás
    const dx = c.deixados; $('pendencia').hidden = !dx.length;
    if (dx.length) $('pendencia-txt').textContent = dx.length === 1 ? `Ficou para trás um episódio que não pode pular: o ${dx[0].nome}.` : `Ficaram para trás ${dx.length} episódios que não podem pular: ${W.lista(dx)}.`;
  }

  // ------------------------------------------------------------------ sagas
  const SAGAS = []; for (const p of P) { const u = SAGAS[SAGAS.length - 1]; if (u && u.nome === p.saga) u.ps.push(p); else SAGAS.push({ nome: p.saga, ps: [p] }); }
  function pintarSagas() {
    const g = $('sagas');
    if (!g.children.length) g.innerHTML = SAGAS.map((s, i) => `<button type="button" data-s="${i}">${H(s.nome)}</button>`).join('');
    SAGAS.forEach((s, i) => {
      const b = g.children[i], aqui = s.ps.includes(c.atual.p) && !!c.proximo, xs = s.ps.map(p => c.est[p.i]), tot = xs.reduce((a, z) => a + z.rota, 0), foi = xs.reduce((a, z) => a + z.feitos, 0);
      b.style.setProperty('--f', (tot ? foi / tot * 100 : 0).toFixed(1) + '%'); if (aqui) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.textContent = s.ps.every(escondida) ? '?' : s.nome;
    });
  }

  // ------------------------------------------------------------------ rota até uma ilha
  const linhaIlha = (p, corpo, extra = '') => `<li class="${extra}"><img src="${escondida(p) ? A.imgNevoa() : A.imgIlha(p.id, segredo(p))}" alt="" width="260" height="200"><div><b>${H(nome(p))}</b>${corpo}</div></li>`;
  function pintarRota() {
    const s = $('rota-para'), frente = P.filter(p => p.i > c.atual.p.i), d = c.destino && c.destino.p.i > c.atual.p.i && c.proximo ? c.destino : null;
    const opcoes = '<option value="">Escolham uma ilha</option>' + SAGAS.map(g => { const ps = g.ps.filter(p => frente.includes(p)); return ps.length ? `<optgroup label="${H(ps.every(escondida) ? '?' : g.nome)}">${ps.map(p => `<option value="${p.id}">${H(nome(p))}${p.ilhota ? ' (filler)' : ''}, ep. ${p.ini}</option>`).join('')}</optgroup>` : ''; }).join('');
    if (s.dataset.o !== opcoes) { s.innerHTML = opcoes; s.dataset.o = opcoes; }
    s.value = d ? d.p.id : '';
    const alvo = $('rota-plano');
    if (!d) {
      const perto = frente.filter(p => !p.ilhota).slice(0, 3);
      alvo.innerHTML = c.proximo ? `<p>Digam onde querem chegar e a rota sai pronta: o que ver, o que pular e quantas horas dá até lá.</p>${perto.length ? `<div class="perto">${perto.map(p => `<button type="button" data-destino="${p.id}"><img src="${escondida(p) ? A.imgNevoa() : A.imgIlha(p.id, segredo(p))}" alt="" width="260" height="200">${H(nome(p))}<small>${horas(c.est[p.i].antes)}</small></button>`).join('')}</div>` : ''}` : '<p>Não tem mais ilha pela frente por enquanto.</p>';
      return;
    }
    const passos = [];
    for (const st of c.est.slice(c.atual.p.i, d.p.i)) {
      const resto = doArco(st.p).filter(x => x.i > c.iAte && !c.V.has(x.k) && !c.J.has(x.k)), ver = resto.filter(x => W.naRota(x, e)), pula = resto.filter(x => !W.naRota(x, e));
      if (resto.length) passos.push(linhaIlha(st.p, (ver.length ? `<p>Vejam ${W.lista(ver)}: ${horas(ver.length)}</p>` : '') + (pula.length ? `<p class="pule">${pule(pula)}</p>` : '')));
    }
    alvo.innerHTML = `<p class="soma">${eps(d.antes)} até ${H(d.p.nome)}, ${horas(d.antes)} de viagem. Com ${W.tempo(e.ritmo * 60)} por dia, a chegada é ${/^(hoje|amanhã)$/.test(W.quando(d.chegada)) ? '' : 'em '}${W.quando(d.chegada)}.</p>
      <ol>${passos.join('')}${linhaIlha(d.p, `<p>Chegada, no episódio ${d.primeiro ? d.primeiro.nome : d.p.ini}</p>`, 'fimrota')}</ol>
      <div class="botoes"><button type="button" class="forte" id="rota-mapa">Ver no mapa</button><button type="button" id="rota-tira">Tirar destino</button></div>`;
  }
  const irPara = id => mudar({ ...e, destino: id }, id ? `Rota traçada até ${W.porId[id].nome}.` : '', { local: true });
  const mostrarMapa = id => { $('mapa').scrollIntoView({ block: 'start' }); if (id) M.ir(id); else M.achar(); };

  // ------------------------------------------------------------------ sessão de hoje
  function pintarSessao() {
    const { lista: ls, pulos } = W.sessao(c, tempo), alvo = $('sessao'); $('sessao-vi').hidden = !ls.length;
    if (!ls.length) { alvo.innerHTML = '<p>Não falta nenhum episódio na rota de vocês.</p>'; return; }
    const grupos = []; for (const x of ls) { const n = W.nota(x), u = grupos[grupos.length - 1]; if (u && u.n === n && u.cat === x.cat && u.xs[0].p === x.p) u.xs.push(x); else grupos.push({ n, cat: x.cat, xs: [x] }); }
    const fim = ls[ls.length - 1], acaba = c.est[fim.p.i].ultimo === fim, prox = acaba && c.est.slice(fim.p.i + 1).find(s => s.rota);
    alvo.innerHTML = `<p class="soma">Vejam ${W.lista(ls)}: ${eps(ls.length)}, ${horas(ls.length)}.</p>${pulos.length ? `<p class="pule"><b>${pule(pulos)}</b></p>` : ''}
      <ul class="linhas sess">${grupos.map(g => `<li><span><b>${W.lista(g.xs)}</b> ${selo(g.cat)}</span><span>${H(g.n || g.xs[0].p.teaser)}</span></li>`).join('')}</ul>
      ${acaba ? `<p>Com isso vocês terminam ${H(fim.p.nome)}${prox ? ` e o barco sai para ${H(nome(prox.p))}` : ''}.</p>` : ''}`;
  }

  // ------------------------------------------------------------------ posso pular?
  const VER = { c: 'Não pulem', h: 'Vale ver', l: 'Podem pular', f: 'Podem pular' };
  const EXPLICA = { c: 'Sem ele a história perde uma peça.', h: 'Faz parte da história, mas não é dos indispensáveis.', l: 'É da obra, só que não muda nada do que vem depois.', f: 'Filler: foi criado para o anime e não existe no mangá.' };
  function pintarPular() {
    const n = Math.max(1, Math.min(W.D.total, Math.round(+$('pular-ep').value) || 1)), x = W.filaDe(false)[n - 1], r = $('pular-resposta'), p = x.p, nt = W.nota(x);
    const st = c.V.has(n) ? 'Vocês já viram este.' : c.J.has(n) ? 'Vocês já pularam este.' : W.indice(n, e.log) <= c.iAte ? 'Vocês já passaram dele.' : '';
    r.className = 'resposta cat-' + x.cat;
    r.innerHTML = `<b>${VER[x.cat]}</b><p>${/criado para o anime|criada para o anime|criados para o anime/i.test(nt) ? '' : EXPLICA[x.cat]} ${H(nt)}</p><p>${st}</p><button type="button" class="ver" data-ficha="${p.id}">Episódio ${n}, em ${H(nome(p))}. Abrir a ilha</button>`;
  }

  // ------------------------------------------------------------------ roteiro
  const faixa = p => { // cada pedacinho é um episódio, na cor da classificação
    const cs = W.D.cat.slice(p.ini - 1, p.fim), n = cs.length, cor = { c: '#ffcf4a', h: '#6cbfee', l: '#c3bbe8', f: '#ff9a84' }; let g = [], i = 0;
    while (i < n) { let j = i; while (cs[j + 1] === cs[i]) j++; g.push(`${cor[cs[i]]} ${(i / n * 100).toFixed(2)}% ${((j + 1) / n * 100).toFixed(2)}%`); i = j + 1; }
    return `linear-gradient(90deg,${g.join(',')})`;
  };
  const cartoes = {};
  const preguica = new IntersectionObserver(xs => { for (const x of xs) if (x.isIntersecting) { const k = x.target.dataset.id; cartoes[k].perto = true; fotoDo(W.porId[k]); preguica.unobserve(x.target); } }, { rootMargin: '500px' });
  const fotoDo = p => { const k = cartoes[p.id]; if (!k.perto) return; const esc = escondida(p), foto = !esc && G.fotos.url(p.id), src = foto || (larga.matches ? cena(p) : esc ? A.imgNevoa() : A.imgIlha(p.id, segredo(p))); k.img.classList.toggle('solta', !foto && !larga.matches); if (k.img.getAttribute('src') !== src) k.img.src = src; };
  const larga = matchMedia('(min-width: 640px)'); larga.addEventListener('change', () => { for (const p of P) fotoDo(p); });

  function montarRoteiro() {
    const cont = { c: 0, h: 0, l: 0, f: 0 }; for (const k of W.D.cat) cont[k]++;
    const diz = { c: 'Viradas, chegadas, despedidas e o que é lembrado depois.', h: 'O resto da história. Vale ver, mas a rota do essencial passa sem eles.', l: 'Recapitulações e desvios que não mudam nada.', f: 'Criado para o anime, não existe no mangá.' };
    $('legenda').innerHTML = 'chlf'.split('').map(k => `<p>${selo(k)}<span><b>${W.mil(cont[k])} episódios.</b> ${diz[k]}</span></p>`).join('');
    $('rotas').insertAdjacentHTML('beforeend', Object.entries(W.ROTAS).map(([k, r]) => `<label><input type="radio" name="rota" value="${k}"><span class="opcao"><b>${r.nome}</b><small>${r.desc}</small><strong data-r="${k}"></strong></span></label>`).join(''));
    const cartao = p => `<li class="cartao" data-id="${p.id}"><div class="foto"><img alt=""><span class="carimbo" hidden></span></div><div class="txt"><h4><button type="button" data-ficha="${p.id}"></button></h4><p class="eps"></p><div class="faixa" role="img" aria-label="${H(['c', 'h', 'l', 'f'].map(k => [W.D.cat.slice(p.ini - 1, p.fim).split(k).length - 1, W.CATS[k].nome.toLowerCase()]).filter(z => z[0]).map(z => z.join(' ')).join(', '))}" style="background:${faixa(p)}"></div><p class="ver"></p><p class="pule"></p>${W.D.marcos.filter(m => m.ep >= p.ini && m.ep <= p.fim).map(m => `<p class="marco">No ${m.ep}: ${H(m.txt.charAt(0).toLowerCase() + m.txt.slice(1))}.</p>`).join('')}<p class="quando"></p></div></li>`;
    const regiao = p => p.i < W.porId.reverse.i ? 0 : p.i < W.porId.tritoes.i ? 1 : 2, tit = ['', 'Grand Line, a primeira metade', 'Novo Mundo, a segunda metade'];
    $('lista').innerHTML = [0, 1, 2].map(r => `<div class="banda r${r + 1}"><div class="dentro">${tit[r] ? `<p class="regiao" style="font-family:var(--titulo);line-height:1.1">${tit[r]}</p>` : ''}${SAGAS.map((s, i) => regiao(s.ps[0]) === r ? `<section class="saga" data-s="${i}"><header><h3></h3><p></p><button type="button" data-saga="${i}" id="saga-${i}" hidden></button></header><ol class="cartoes">${s.ps.map(cartao).join('')}</ol></section>` : '').join('')}</div></div>`).join('');
    for (const li of $('lista').querySelectorAll('.cartao')) { const q = s => li.querySelector(s); cartoes[li.dataset.id] = { li, img: q('img'), nome: q('h4 button'), eps: q('.eps'), ver: q('.ver'), pule: q('.pule'), quando: q('.quando'), carimbo: q('.carimbo'), marcos: li.querySelectorAll('.marco') }; preguica.observe(li); }
  }
  function pintarRoteiro() {
    for (const k of Object.keys(W.ROTAS)) { const z = k === e.rota ? c : W.calcular({ ...e, rota: k }); $('rotas').querySelector(`[data-r=${k}]`).textContent = z.faltam ? `Faltam ${eps(z.faltam)}, ${horas(z.faltam)}` : 'Tudo visto'; }
    $('rotas').querySelector(`[value=${e.rota}]`).checked = true;
    $('ritmo').value = String(e.ritmo); $('minutos').value = String(e.min); $('nevoa').checked = e.nevoa;
    $('chegada').innerHTML = c.fim ? `Nesse ritmo, vocês alcançam o episódio ${W.D.total} em <b>${W.quando(c.fim)}</b>` : 'Vocês alcançaram o último episódio.';
    for (const s of $('lista').querySelectorAll('.saga')) {
      const g = SAGAS[s.dataset.s], xs = g.ps.map(p => c.est[p.i]), tot = xs.reduce((a, z) => a + z.rota, 0), [h, t, b] = s.firstElementChild.children;
      b.hidden = !lido || !c.proximo || !g.ps.includes(c.atual.p); b.textContent = `Terminamos a saga ${g.nome}`;
      h.textContent = g.ps.every(escondida) ? 'Saga escondida' : g.nome;
      t.textContent = `Episódios ${g.ps[0].ini} a ${g.ps[g.ps.length - 1].fim}. Na rota de vocês: ${eps(tot)}, ${horas(tot)}.`;
    }
    for (const s of c.est) {
      const p = s.p, k = cartoes[p.id], xs = doArco(p), fora = xs.filter(x => !W.naRota(x, e) && !c.V.has(x.k)), esc = escondida(p);
      k.li.className = 'cartao' + (s.estado === 'atual' ? ' estamos' : '') + (s.rota ? '' : ' naoe');
      k.nome.textContent = nome(p); k.eps.textContent = `Episódios ${intervalo(p)}${p.arco !== p.nome && !esc ? ', arco ' + p.arco : ''}`;
      k.ver.textContent = s.rota ? `${eps(s.rota)} na rota, ${horas(s.rota)}` : '';
      k.pule.textContent = s.rota ? pule(fora) : s.vistos ? '' : p.ilhota ? 'Filler: pulem a ilha inteira.' : 'Fora da rota de vocês.';
      k.quando.textContent = s.estado === 'atual' ? `Vocês estão aqui: ${s.feitos} de ${s.rota}` : s.estado === 'futuro' ? `Chegada: ${W.quando(s.chegada)}` : '';
      k.carimbo.hidden = s.estado !== 'visto'; k.carimbo.textContent = 'Visitada';
      for (const el of [k.ver, k.pule, k.quando]) el.hidden = !el.textContent;
      for (const m of k.marcos) m.hidden = esc;
      fotoDo(p);
    }
  }

  // ------------------------------------------------------------------ diário de bordo
  function pintarDiario() {
    const n = k => k > W.LOG ? 'Log ' + (k - W.LOG) : k, d = [...e.diario].reverse(), hoje = new Date(), lim = W.dia(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 6));
    const semana = d.filter(x => x.d >= lim).reduce((a, x) => a + x.n, 0);
    const data = t => { const [a, m, q] = t.split('-').map(Number), dt = new Date(a, m - 1, q); return t === W.dia(hoje) ? 'Hoje' : dt.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'long' }).replace('.', ''); };
    $('diario-lista').innerHTML = d.length ? `<p class="soma" style="font-weight:800;margin-bottom:12px">Nos últimos 7 dias: ${eps(semana)}, ${horas(semana)}.</p><ul class="linhas">${d.slice(0, 10).map(x => `<li><b>${data(x.d)}</b><span>${x.a === x.b ? `Episódio ${n(+x.a)}` : `Do ${n(+x.a)} ao ${n(+x.b)}`}: ${eps(+x.n)}, ${horas(+x.n)}</span></li>`).join('')}</ul>` : '<p>Cada marcação de vocês entra aqui com a data. Ainda não tem nenhuma.</p>';
  }

  // ------------------------------------------------------------------ ficha da ilha
  const ficha = $('ficha');
  function abrir(id, ep = 0) {
    if (escondida(W.porId[id])) { recado('Esta ilha está escondida. Dá para mostrar no roteiro, em “Esconder as ilhas que ainda não vimos”.'); return; }
    aberta = id; sel = ep; verDesenho = false; pintarFicha(); if (!ficha.open) ficha.showModal(); ficha.scrollTop = 0; if (ep) document.getElementById('ep-' + ep)?.scrollIntoView({ block: 'center' });
  }
  const grupo = (k, xs) => xs.length ? `<div>${k === 'misto' ? '<b>Têm um pedaço de filler no meio</b>' : `<span>${selo(k)}</span>`}<ul>${xs.map(g => `<li><b>${H(g.eps)}</b><span>${H(g.nota)}</span></li>`).join('')}</ul></div>` : '';
  function pintarFicha() {
    const p = W.porId[aberta], s = c.est[p.i], xs = doArco(p), foto = G.fotos.url(p.id), foco = document.activeElement?.id, rol = ficha.scrollTop, a = c.atual.p.i;
    const estado = s.estado === 'atual' ? `Vocês estão aqui: ${s.feitos} de ${eps(s.rota)} da rota.` : s.estado === 'visto' ? 'Vocês já passaram por aqui.' : s.estado === 'fora' ? 'Fora da rota de vocês: dá para pular inteira.' : s.antes ? `Em ${eps(s.antes)}, ${horas(s.antes)}. Com ${W.tempo(e.ritmo * 60)} por dia, a chegada é ${/^(hoje|amanhã)$/.test(W.quando(s.chegada)) ? '' : 'em '}${W.quando(s.chegada)}.` : 'É a próxima parada.';
    const bt = s.estado === 'atual' ? '<button type="button" class="forte" data-f="terminar">Terminamos este arco</button>'
      : s.estado === 'fora' ? (p.i >= a ? '<button type="button" data-f="incluir">Pôr na nossa rota</button>' : '')
        : s.estado === 'visto' ? '<button type="button" data-f="voltar">Voltar o barco para cá</button>'
          : (e.destino === p.id ? '<button type="button" data-f="tirar">Tirar destino</button>' : '<button type="button" class="forte" data-f="rota">Traçar rota até aqui</button>') + '<button type="button" data-f="chegar">Já chegamos aqui</button>';
    const nh = xs.filter(x => x.cat === 'h').length, x = xs.find(y => y.k === sel), pr = e.ilhas[p.id] || '';
    $('ficha-dentro').innerHTML = `<header class="fita"><h2 id="ficha-nome">${H(p.nome)}</h2><button type="button" class="fechar" id="f-fechar" aria-label="Fechar a ficha"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>
    <div class="miolo"><div class="lateral"><div class="cena"><img id="f-foto" src="${foto && !verDesenho ? H(foto) : cena(p)}" alt="${foto && !verDesenho ? 'Print de vocês em ' : 'Desenho de '}${H(p.nome)}">${foto ? `<div class="botoes" style="padding:12px"><button type="button" id="f-troca" data-f="desenho">${verDesenho ? 'Ver o nosso print' : 'Ver o desenho'}</button></div>` : ''}</div>
    <div class="print" id="f-print"><h3>O print de vocês</h3>${G.fotos.pode() ? `<p>Colem, arrastem ou escolham uma imagem do episódio. Ela vira a capa desta ilha aqui e no roteiro.</p><div class="botoes"><input type="file" id="f-arq" accept="image/*"><label class="pega" for="f-arq">${foto ? 'Trocar o print' : 'Escolher imagem'}</label>${foto ? '<button type="button" id="f-tira" data-f="tirafoto">Tirar o print</button>' : ''}</div>` : '<p>Aqui entra a imagem que vocês guardarem desta ilha. Só quem edita o painel pode colocar.</p>'}<p>Quer ver como ela é no anime? <a href="https://www.google.com/search?udm=2&amp;q=${encodeURIComponent('One Piece anime ' + p.busca)}" target="_blank" rel="noopener">Abrir as imagens no Google</a>. ${s.estado === 'futuro' ? 'Cuidado: a busca pode ter spoiler.' : ''}</p></div></div>
    <div class="corpo">
      <div class="cab"><p>Episódios ${intervalo(p)}${p.arco !== p.nome ? ', arco ' + H(p.arco) : ''}. Clima: ${H(p.clima.toLowerCase())}. Tom: ${H(p.tom.toLowerCase())}.</p><p class="estado">${estado}</p></div>
      ${bt ? `<div class="botoes">${bt}</div>` : ''}
      <div><h3>Como é a ilha</h3><p>${H(p.como)}</p>${p.segredo && segredo(p) ? `<p style="margin-top:8px"><b>Agora dá para contar:</b> ${H(p.segredo)}</p>` : ''}</div>
      <div><h3>O que esperar</h3><p>${H(p.teaser)}</p></div>
      ${p.aviso ? `<p class="dica">${H(p.aviso)}</p>` : ''}${W.D.atalhos[p.saga] && !p.ilhota ? `<p class="dica">${H(W.D.atalhos[p.saga])}</p>` : ''}${p.atalho ? `<div class="dica"><p>${H(p.atalho)}</p>${p.log ? `<label class="chave"><input type="checkbox" id="f-log"${e.log ? ' checked' : ''}> <span>Vamos ver a versão Log nesta ilha</span></label>` : ''}</div>` : ''}
      <div class="grupos"><h3>O que ver e o que pular</h3>${e.log && p.log ? `<div><span>${selo('c')}</span><p>Os ${p.log} episódios da versão Log. Ela já corta o filler.</p></div>` : `${grupo('c', p.chave)}${nh ? `<div><span>${selo('h')}</span><p>${nh === 1 ? 'O outro episódio' : `Os outros ${nh} episódios`} da ilha${p.chave.length ? '' : ', todos da história'}.</p></div>` : ''}${grupo('l', p.leve)}${grupo('f', p.filler)}${grupo('misto', p.misto)}`}</div>
      <div><h3>Episódio por episódio</h3><p style="margin-bottom:10px">Toquem num número para saber mais dele ou marcar.</p><div class="grade">${xs.map(y => `<button type="button" id="ep-${y.k}" data-ep="${y.k}" class="${c.V.has(y.k) ? 'viu' : 'cat-' + y.cat}${c.J.has(y.k) ? ' pulou' : ''}${y.k === sel ? ' sel' : ''}${c.proximo === y ? ' agora-ep' : ''}" aria-label="Episódio ${y.nome}, ${W.CATS[y.cat].nome.toLowerCase()}${c.V.has(y.k) ? ', visto' : c.J.has(y.k) ? ', pulado' : c.proximo === y ? ', é o próximo' : ''}">${y.nome.replace('Log ', '')}</button>`).join('')}</div></div>
      ${x ? `<div class="acao"><p class="prox-titulo"><span>Episódio ${x.nome}</span>${selo(x.cat)}</p>${W.nota(x) ? `<p>${H(W.nota(x))}</p>` : ''}<div class="botoes">${x.i > c.iAte ? '<button type="button" class="forte" id="f-ate" data-f="ate">Vimos até aqui</button>' + (c.V.has(x.k) ? '<button type="button" id="f-des" data-f="des">Desmarcar</button>' : '<button type="button" id="f-so" data-f="so">Vimos só este</button>') : (c.V.has(x.k) ? '<button type="button" id="f-des" data-f="des">Desmarcar só este</button>' : '<button type="button" class="forte" id="f-so" data-f="so">Vimos este também</button>') + (x.i < c.iAte ? '<button type="button" id="f-ate" data-f="ate">Paramos aqui</button>' : '')}</div></div>` : ''}
      <label class="campo">Rota só nesta ilha <select id="f-rota"><option value="">Igual ao resto: ${W.ROTAS[e.rota].nome.toLowerCase()}</option><option value="tudo"${pr === 'tudo' ? ' selected' : ''}>Tudo, com filler</option><option value="historia"${pr === 'historia' ? ' selected' : ''}>História sem enrolação</option><option value="essencial"${pr === 'essencial' ? ' selected' : ''}>Só o que não dá para pular</option></select></label>
    </div></div>`;
    ficha.scrollTop = rol; if (foco && ficha.open) document.getElementById(foco)?.focus({ preventScroll: true });
  }

  async function guardarPrint(arq) {
    if (!aberta || !arq) return;
    if (!G.fotos.pode()) { recado('Só quem edita o painel pode colocar prints.'); return; }
    const id = aberta; recado('Guardando o print…');
    try {
      const im = await createImageBitmap(arq), k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      const b = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', .87));
      if (!b) throw new Error();
      await G.fotos.enviar(id, b, cv.width, cv.height); verDesenho = false; recado('Print guardado. Ele já é a capa da ilha.');
    } catch (er) { recado(typeof er?.code === 'string' ? 'O print não foi guardado: ' + (er.message || er.code) : 'Não consegui abrir essa imagem. Tentem um print em JPG ou PNG.'); }
  }

  const acoes = {
    terminar: p => { ficha.close(); mostrarMapa(); mudar(W.terminar(e, p.id), `${p.nome}: arco terminado.`); },
    chegar: p => { ficha.close(); mostrarMapa(); mudar({ ...W.chegar(e, p.id, { diario: false }), inicio: true, destino: e.destino === p.id ? '' : e.destino }, `Barco em ${p.nome}. O que é da rota antes daqui ficou como visto.`); },
    voltar: p => { ficha.close(); mostrarMapa(); mudar({ ...W.chegar(e, p.id, { diario: false }), inicio: true }, `Barco de volta em ${p.nome}. O que vem depois ficou desmarcado.`); },
    rota: p => { ficha.close(); if (irPara(p.id)) mostrarMapa(p.id); },
    tirar: () => irPara(''),
    incluir: p => mudar({ ...e, ilhas: { ...e.ilhas, [p.id]: 'tudo' } }, `${p.nome} entrou na rota de vocês.`, { local: true }),
    desenho: () => { verDesenho = !verDesenho; pintarFicha(); },
    ate: () => { const x = c.fila[W.indice(sel, e.log)]; mudar(W.verAte(e, sel), x.i > c.iAte ? `Marcado até o ${x.nome}.` : `Vocês pararam no ${x.nome}. O que vem depois ficou desmarcado.`); },
    so: () => mudar(W.marcar(e, sel, true), `Episódio ${c.fila[W.indice(sel, e.log)].nome} marcado como visto.`),
    des: () => mudar(W.marcar(e, sel, false), `Episódio ${c.fila[W.indice(sel, e.log)].nome} desmarcado.`),
    tirafoto: async p => { try { await G.fotos.apagar(p.id); recado('Print tirado. Voltou o desenho.'); } catch { recado('Não consegui tirar o print agora.'); } },
  };

  // ------------------------------------------------------------------ pintar tudo
  function pintar(animado) {
    c = W.calcular(e);
    pintarBordo(); pintarSagas(); pintarRota(); pintarSessao(); pintarPular(); pintarRoteiro(); pintarDiario();
    M.atualizar(c, { animado: animado && lido });
    const img = A.imgBarco(W.barcoEm(c.ultimo ? c.ultimo.k : 0)); for (const i of ['volta-img', 'nosso-img']) if ($(i).src !== img) $(i).src = img;
    if (aberta && ficha.open) pintarFicha();
  }

  const AVISOS = {
    aparelho: 'O progresso fica salvo só neste navegador.', claude: '', salvando: '', abrindo: '',
    demora: 'O diário está demorando para abrir. Assim que ele responder, o barco aparece no lugar certo.',
    leitura: 'Vocês estão vendo o painel como visitantes: só quem edita marca episódios.',
    'nao-salvou': 'A última marcação ainda não foi salva. Vou tentar de novo sozinho.',
    caiu: 'O painel perdeu a ligação com o diário. Recarreguem a página antes de marcar mais episódios.',
    'sem-memoria': 'Este navegador não deixou salvar o progresso.',
  };
  function situacao(s) { const t = $('situacao'), txt = AVISOS[s] ?? ''; if (t.textContent !== txt) t.textContent = txt; t.classList.toggle('ruim', /nao-salvou|caiu|sem-memoria|demora/.test(s)); if (s === 'demora') $('abrindo').hidden = true; }

  // ------------------------------------------------------------------ botões e campos
  const numero = (campo, erro) => { const n = Math.round(+campo.value); if (campo.value.trim() && n >= 1 && n <= W.D.total) { erro.textContent = ''; return n; } erro.textContent = `Digitem um número de 1 a ${W.mil(W.D.total)}.`; campo.focus(); return 0; };
  const marcado = n => document.querySelector(`[name="${n}"]:checked`)?.value;
  const abrirAte = sim => { $('ate').hidden = !sim; $('ate-abrir').hidden = sim; $('ate-abrir').setAttribute('aria-expanded', sim); if (sim) { $('ate-ep').value = c.proximo && c.proximo.k < W.LOG ? c.proximo.k : ''; $('ate-ep').focus(); $('ate-ep').select(); } };

  function ligar() {
    $('inicio').addEventListener('submit', ev => { ev.preventDefault(); const n = numero($('inicio-ep'), $('inicio-erro')); if (n && mudar({ ...W.verAte(e, n, { tudo: marcado('inicio-modo') === 'tudo', diario: false }), inicio: true }, `Barco no lugar: vocês pararam no ${n}.`)) mostrarMapa(); });
    $('inicio-zero').onclick = () => { if (mudar({ ...e, inicio: true }, 'Boa viagem! O primeiro episódio é o 1.')) $('vi').focus(); };
    $('vi').onclick = () => { const x = c.proximo; if (x) mudar(W.verProximo(e), `Episódio ${x.nome} marcado.`); };
    $('pula-este').onclick = () => { const x = c.proximo; if (x) mudar(W.pularProximo(e), `Episódio ${x.nome} pulado.`); };
    $('ate-abrir').onclick = () => abrirAte(true); $('ate-fechar').onclick = () => { abrirAte(false); $('ate-abrir').focus(); };
    $('ate').addEventListener('submit', ev => {
      ev.preventDefault(); const n = numero($('ate-ep'), $('ate-erro')); if (!n) return;
      const volta = W.indice(n, e.log) < c.iAte;
      if (mudar(W.verAte(e, n, { tudo: marcado('ate-modo') === 'tudo' }), volta ? `Barco de volta no ${n}. O que vem depois ficou desmarcado.` : `Marcado até o ${n}.`)) { abrirAte(false); $('vi').focus({ preventScroll: true }); }
    });
    $('pend-vimos').onclick = () => { let n = e; for (const x of c.deixados) n = W.marcar(n, x.k, true); mudar(n, 'Marcados como vistos.'); };
    $('pend-deixa').onclick = () => mudar(W.deixarPraLa(e, c.deixados.map(x => x.k)), 'Certo, não aviso mais desses.');
    $('proxilha').onclick = () => abrir($('proxilha').dataset.id);

    $('mapa-antes').onclick = () => M.andar(-1); $('mapa-depois').onclick = () => M.andar(1); $('mapa-achar').onclick = () => M.achar();
    $('sagas').onclick = ev => { const b = ev.target.closest('button'); if (b) M.ir((SAGAS[b.dataset.s].ps.find(p => p === c.atual.p) || SAGAS[b.dataset.s].ps[0]).id); };

    $('rota-para').onchange = ev => irPara(ev.target.value);
    $('rota-plano').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.destino) irPara(b.dataset.destino); else if (b.id === 'rota-mapa') mostrarMapa(e.destino); else irPara(''); };
    $('tempos').onchange = ev => { tempo = +ev.target.value; pintarSessao(); };
    $('sessao-vi').onclick = () => { const { lista: ls } = W.sessao(c, tempo), u = ls[ls.length - 1]; if (u) mudar(W.verAte(e, u.k), `Marcado: ${eps(ls.length)}, ${horas(ls.length)}.`); };

    const pe = $('pular-ep'), anda = d => { pe.value = Math.max(1, Math.min(W.D.total, (Math.round(+pe.value) || 1) + d)); pintarPular(); };
    pe.oninput = () => { if (pe.value) pintarPular(); }; pe.onchange = () => anda(0); $('pular-menos').onclick = () => anda(-1); $('pular-mais').onclick = () => anda(1);

    $('rotas').onchange = ev => mudar({ ...e, rota: ev.target.value }, `Rota trocada para “${W.ROTAS[ev.target.value].nome}”.`, { local: true });
    $('ritmo').onchange = ev => mudar({ ...e, ritmo: +ev.target.value }, '', { local: true });
    $('minutos').onchange = ev => mudar({ ...e, min: +ev.target.value }, '', { local: true });
    $('nevoa').onchange = ev => mudar({ ...e, nevoa: ev.target.checked }, '', { local: true });

    $('lista').addEventListener('click', ev => {
      const b = ev.target.closest('[data-saga]'); if (!b) return;
      const g = SAGAS[b.dataset.saga], fim = g.ps.map(p => c.est[p.i].ultimo).filter(Boolean).pop();
      if (fim) { mostrarMapa(); mudar({ ...W.verAte(e, fim.k), inicio: true }, `Saga ${g.nome} terminada.`); }
    });
    document.addEventListener('click', ev => { const b = ev.target.closest('[data-ficha]'); if (b) abrir(b.dataset.ficha, +b.dataset.n || 0); });
    ficha.addEventListener('click', ev => {
      if (ev.target === ficha) { const r = ficha.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) ficha.close(); return; }
      const b = ev.target.closest('button'); if (!b) return;
      if (b.id === 'f-fechar') ficha.close();
      else if (b.dataset.ep) { sel = sel === +b.dataset.ep ? 0 : +b.dataset.ep; pintarFicha(); }
      else if (b.dataset.f) acoes[b.dataset.f](W.porId[aberta]);
    });
    ficha.addEventListener('change', ev => {
      const p = W.porId[aberta];
      if (ev.target.id === 'f-arq') guardarPrint(ev.target.files[0]);
      else if (ev.target.id === 'f-log') mudar({ ...e, log: ev.target.checked }, ev.target.checked ? 'Trocado pela versão Log: 21 episódios no lugar de 58.' : 'De volta à versão normal.', { local: true });
      else if (ev.target.id === 'f-rota') { const ilhas = { ...e.ilhas }; if (ev.target.value) ilhas[p.id] = ev.target.value; else delete ilhas[p.id]; mudar({ ...e, ilhas }, `Rota de ${p.nome} ajustada.`, { local: true }); }
    });
    ficha.addEventListener('close', () => { aberta = ''; sel = 0; if ($('recado').parentNode === ficha) document.body.append($('recado')); });
    ficha.addEventListener('dragover', ev => { if (ev.dataTransfer?.types?.includes('Files')) { ev.preventDefault(); $('f-print')?.classList.add('sobre'); } });
    ficha.addEventListener('dragleave', () => $('f-print')?.classList.remove('sobre'));
    ficha.addEventListener('drop', ev => { const f = [...(ev.dataTransfer?.files || [])].find(z => z.type.startsWith('image/')); if (f) { ev.preventDefault(); $('f-print')?.classList.remove('sobre'); guardarPrint(f); } });
    addEventListener('paste', ev => { if (!aberta) return; const f = [...(ev.clipboardData?.files || [])].find(z => z.type.startsWith('image/')); if (f) { ev.preventDefault(); guardarPrint(f); } });

    const lado = () => { const d = M.ladoDoBarco(), b = $('mapa-achar'); b.hidden = !d; b.classList.toggle('antes', d < 0); }; $('rolo').addEventListener('scroll', lado, { passive: true }); addEventListener('resize', lado); lado();
    const olho = new IntersectionObserver(([x]) => { $('volta').hidden = x.isIntersecting; }, { threshold: 0 }); olho.observe($('mapa'));
    $('volta').onclick = () => M.achar(false);
  }

  // ------------------------------------------------------------------ começo
  function comecar(antes) {
    antes ||= {};
    M.montar($('rolo'), abrir); montarRoteiro(); ligar();
    tempo = +(antes.tempo ?? 120); const t = document.querySelector(`[name=tempo][value="${tempo}"]`); if (t) t.checked = true;
    if (antes.pular) $('pular-ep').value = antes.pular;
    if (antes.inicioEp) $('inicio-ep').value = antes.inicioEp;
    pintar(false); M.achar(false);
    let primeira = true;
    G.iniciar({
      estado(d, cache) {
        const novo = W.limpar(d), igual = JSON.stringify(novo) === JSON.stringify(e);
        provisorio = !!cache; if (lido && igual) return;
        e = novo; lido = true; pintar(!primeira);
        if (primeira) {
          primeira = false; M.achar(false); if (typeof antes.mapa === 'number') M.porX(antes.mapa);
          if (!antes.pular && c.proximo && c.proximo.k < W.LOG) { $('pular-ep').value = c.proximo.k; pintarPular(); }
          if (antes.aberta && W.porId[antes.aberta]) { abrir(antes.aberta); ficha.scrollTop = antes.rolagem || 0; }
        }
      },
      situacao, album() { for (const p of P) fotoDo(p); if (aberta && ficha.open) pintarFicha(); },
    });
    window.claude?.hot?.snapshot?.(() => ({ tempo, pular: $('pular-ep').value, inicioEp: $('inicio-ep').value, mapa: M.x(), aberta, rolagem: ficha.scrollTop }));
  }
  if (window.claude?.hot?.ready) window.claude.hot.ready(comecar); else comecar(window.claude?.hot?.data ?? {});
}

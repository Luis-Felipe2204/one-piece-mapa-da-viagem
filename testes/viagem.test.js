// Testes das contas da viagem. Uso: node testes/viagem.test.js
const assert = require('assert');
global.window = {};
require('../guia/dados.js'); require('../guia/viagem.js');
const W = window.Viagem, N = W.limpar({});
const c0 = W.calcular(N);
assert.equal(c0.total, 1048); assert.equal(c0.faltam, 1048); assert.equal(c0.proximo.k, 1); assert.equal(c0.comecou, false);
assert.equal(W.calcular({ ...N, rota: 'tudo' }).total, 1180);
assert.equal(W.calcular({ ...N, rota: 'essencial' }).total, 554);
assert.equal(W.calcular({ ...N, log: true }).total, 1048 - 57 + 21); // 517–574 sem o 542 vira 21
// ler / escrever
assert.equal(W.escrever(W.ler('1-3,5,7-9')), '1-3,5,7-9'); assert.equal(W.escrever(W.ler('')), '');
// ver o próximo
let e = W.verProximo(N); assert.equal(e.v, '1'); assert.equal(e.ate, 1); assert.equal(W.calcular(e).proximo.k, 2); assert.equal(e.diario[0].n, 1);
// estão no 60: o arco 54–60 é filler, então a rota só marca até o 53 e o 60 informado
e = W.verAte(N, 60); let c = W.calcular(e);
assert.equal(c.proximo.k, 61); assert.equal(c.atual.p.id, 'reverse'); assert.equal(c.V.has(54), false); assert.equal(c.V.has(60), true); assert.equal(c.V.has(18), false); assert.equal(c.V.has(17), true);
// com tudo marcado
e = W.verAte(N, 60, { tudo: true }); c = W.calcular(e); assert.equal(c.vistos, 60); assert.equal(c.proximo.k, 61);
// termina Loguetown e o próximo já é a Grand Line (pula a Ilha Warship)
e = W.terminar(N, 'loguetown'); c = W.calcular(e); assert.equal(e.ate, 53); assert.equal(c.proximo.k, 61); assert.equal(c.est[W.porId.warship.i].estado, 'fora');
// quero ir para Drum: faltam os episódios da rota de 61 a 77 menos 68–69
const drum = c.est[W.porId.drum.i]; assert.equal(drum.antes, 15);
// chegamos em Drum
e = W.chegar(e, 'drum'); c = W.calcular(e); assert.equal(c.proximo.k, 78); assert.equal(c.atual.p.id, 'drum');
// voltar para o 37 desmarca o resto
e = W.verAte(e, 37); c = W.calcular(e); assert.equal(c.proximo.k, 38); assert.equal(c.V.has(38), false); assert.equal(c.V.has(37), true);
// pular o próximo não conta como visto e não vira pendência
e = W.pularProximo(e); c = W.calcular(e); assert.equal(c.proximo.k, 39); assert.equal(c.deixados.length, 0); assert.equal(c.V.has(38), false);
// trocar de rota no meio não puxa o barco para trás
e = W.verAte({ ...N, rota: 'essencial' }, 60); assert.equal(W.calcular({ ...e, rota: 'historia' }).proximo.k, 61);
// versão Log: posição convertida nos dois sentidos
e = W.verAte({ ...N, log: true }, 2010); c = W.calcular(e); assert.equal(c.proximo.k, 2011);
c = W.calcular({ ...e, log: false }); assert.ok(c.proximo.k > 517 && c.proximo.k < 560); assert.equal(c.atual.p.id, 'tritoes');
e = W.verAte(N, 545); c = W.calcular({ ...e, log: true }); assert.ok(c.proximo.k > 2005 && c.proximo.k < 2015);
// a soma das paradas bate com o total em toda rota
for (const rota of Object.keys(W.ROTAS)) for (const log of [false, true]) { const k = W.calcular(W.verAte({ ...N, rota, log }, 400)); assert.equal(k.est.reduce((a, s) => a + s.rota, 0), k.total); assert.equal(k.feitos + k.faltam, k.total); }
// sessão
c = W.calcular(W.verAte(N, 44)); let s = W.sessao(c, 120); assert.deepEqual(s.lista.map(x => x.k), [45, 48, 49, 52, 53]); assert.deepEqual(s.pulos.map(x => x.k), [46, 47, 50, 51]);
s = W.sessao(c, 0); assert.deepEqual(s.lista.map(x => x.k), [45, 48, 49, 52, 53]);
assert.equal(W.lista(s.pulos), '46, 47, 50 e 51'); assert.equal(W.lista(W.filaDe(false).slice(36, 41)), '37 a 41');
// fim da viagem
e = W.verAte(N, 1180); c = W.calcular(e); assert.equal(c.proximo, null); assert.equal(c.faltam, 0); assert.equal(c.vistos, 1048); assert.equal(c.fim, null);
// textos
const t = m => W.tempo(m).replace(/\u00a0/g, ' ');
assert.equal(t(864), '14 h 24 min'); assert.equal(t(24), '24 min'); assert.equal(t(60), '1 h'); assert.equal(t(24 * 1012), '405 h');
assert.equal(W.barcoEm(16), 'bote'); assert.equal(W.barcoEm(17), 'caravela'); assert.equal(W.barcoEm(312), 'bote'); assert.equal(W.barcoEm(321), 'navio');
// estado estranho não quebra
W.calcular(W.limpar({ v: 'abc', p: null, rota: 'x', ilhas: { nada: 'x' }, min: 'z', diario: 'oi', destino: 'xx' }));
W.calcular(W.limpar(null));
console.log('viagem.js: tudo certo');

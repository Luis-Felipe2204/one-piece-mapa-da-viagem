// Testes de quem guarda o progresso, com um banco de mentira. Uso: node testes/guarda.test.js
const assert = require('assert'), fs = require('fs'), path = require('path');
const codigo = fs.readFileSync(path.join(__dirname, '../guia/guarda.js'), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));

// Banco parecido com o do Claude: snapshots congelados, a própria gravação volta com hasPendingWrites
function banco({ inicial = {}, demora = 5, falhas = [] } = {}) {
  const docs = structuredClone(inicial), ouvintes = {}, gravadas = []; let ativas = 0, maxAtivas = 0, doAlbum = null;
  const foto = (id, m = {}) => ({ id: id.split('/').pop(), exists: id in docs, data: () => id in docs ? Object.freeze(structuredClone(docs[id])) : undefined, metadata: { fromCache: false, hasPendingWrites: false, ...m } });
  const avisa = (id, m) => (ouvintes[id] || []).forEach(f => f(foto(id, m)));
  const doc = id => ({
    onSnapshot: (f, erro) => { (ouvintes[id] ||= []).push(f); doc.erro = erro; setTimeout(() => f(foto(id)), demora); return () => { }; },
    set: async v => { ativas++; maxAtivas = Math.max(maxAtivas, ativas); await espera(8); ativas--; const er = falhas.shift(); if (er) throw { code: er, message: er }; docs[id] = structuredClone(v); gravadas.push(v); avisa(id, { hasPendingWrites: true }); avisa(id); },
    delete: async () => { delete docs[id]; avisa(id); },
  });
  return { docs, gravadas, max: () => maxAtivas, remoto: (id, v) => { docs[id] = v; avisa(id); }, album: x => doAlbum({ docs: Object.entries(x).map(([id, v]) => ({ id, data: () => v })), empty: false, metadata: { fromCache: false } }), db: { doc, collection: () => ({ onSnapshot: f => { doAlbum = f; setTimeout(() => f({ docs: [], empty: true, metadata: { fromCache: false } }), demora); } }) } };
}
function abrir(claude) {
  const w = { claude }, ls = {}, log = { estados: [], situacoes: [] };
  const localStorage = { getItem: k => ls[k] ?? null, setItem: (k, v) => { ls[k] = v; } };
  new Function('window', 'localStorage', 'addEventListener', 'indexedDB', 'URL', codigo)(w, localStorage, () => { }, undefined, URL);
  const pronto = w.Guarda.iniciar({ estado: (d, cache) => log.estados.push([d && structuredClone(d), !!cache]), situacao: s => log.situacoes.push(s), album: () => { } });
  return { G: w.Guarda, log, ls, pronto };
}
(async () => {
  // banco vazio: a página recebe null e não grava nada sozinha
  let b = banco(), p = abrir({ use: async n => n === 'db' ? b.db : null }); assert.equal(p.G.pode(), false); await p.pronto; await espera(20);
  assert.deepEqual(p.log.estados, [[null, false]]); assert.equal(b.gravadas.length, 0); assert.equal(p.G.pode(), true);
  // várias marcações seguidas: uma gravação por vez e a última vence; o eco da própria gravação não volta para a tela no meio
  p.G.salvar({ ate: 1 }); p.G.salvar({ ate: 2 }); p.G.salvar({ ate: 3 }); await espera(60);
  assert.equal(b.docs['viagem/progresso'].ate, 3); assert.equal(b.max(), 1); assert.equal(b.gravadas.length, 2); assert.equal(p.log.estados.at(-1)[0]?.ate ?? 3, 3);
  // outra pessoa marcou no celular dela: chega aqui
  b.remoto('viagem/progresso', { ate: 9 }); assert.equal(p.log.estados.at(-1)[0].ate, 9);
  // já existe progresso salvo
  b = banco({ inicial: { 'viagem/progresso': { ate: 36 } } }); p = abrir({ use: async n => n === 'db' ? b.db : null }); await p.pronto; await espera(20); assert.equal(p.log.estados[0][0].ate, 36);
  // falha passageira: tenta de novo e salva
  b = banco({ falhas: ['unavailable'] }); p = abrir({ use: async n => n === 'db' ? b.db : null }); await p.pronto; await espera(20); p.G.salvar({ ate: 5 }); await espera(40); assert.ok(p.log.situacoes.includes('nao-salvou')); await espera(2100); assert.equal(b.docs['viagem/progresso'].ate, 5); assert.equal(p.log.situacoes.at(-1), 'claude');
  // visitante sem permissão: volta para o que está salvo e para de aceitar
  b = banco({ inicial: { 'viagem/progresso': { ate: 36 } }, falhas: ['invalid_argument'] }); p = abrir({ use: async n => n === 'db' ? b.db : null }); await p.pronto; await espera(20); p.G.salvar({ ate: 40 }); await espera(40); assert.equal(p.G.pode(), false); assert.equal(p.log.estados.at(-1)[0].ate, 36); assert.ok(/pode editar/.test(p.G.porque()));
  // print: sobe o arquivo, guarda o id na ilha; trocar apaga o velho; tirar apaga tudo
  b = banco(); const fotos = new Set(); let n = 0;
  const assets = { upload: async blob => { assert.equal(blob.type, 'image/webp'); const id = 'foto' + ++n; fotos.add(id); return { id, url: '/_blob/' + id, sizeBytes: blob.size, contentType: blob.type }; }, delete: async id => { fotos.delete(id); } };
  p = abrir({ use: async x => x === 'db' ? b.db : x === 'assets' ? assets : null }); await p.pronto; await espera(20);
  assert.equal(p.G.fotos.pode(), true); const img = new Blob(['x'], { type: 'image/webp' });
  await p.G.fotos.enviar('drum', img, 1600, 900); assert.equal(b.docs['album/drum'].foto, 'foto1'); assert.equal(b.docs['album/drum'].w, 1600);
  b.album({ drum: b.docs['album/drum'] }); assert.equal(p.G.fotos.url('drum'), '/_blob/foto1');
  await p.G.fotos.enviar('drum', img, 1600, 900); await espera(5); assert.equal(b.docs['album/drum'].foto, 'foto2'); assert.deepEqual([...fotos], ['foto2']);
  b.album({ drum: b.docs['album/drum'] }); await p.G.fotos.apagar('drum'); await espera(5); assert.equal(b.docs['album/drum'], undefined); assert.equal(fotos.size, 0);
  // quem só pode ver não recebe o envio de prints
  p = abrir({ use: async x => x === 'db' ? banco().db : null }); await p.pronto; await espera(20); assert.equal(p.G.fotos.pode(), false);
  // sem banco e fora do Claude: guarda no aparelho
  p = abrir({ use: async () => null }); await p.pronto; assert.equal(p.log.situacoes.at(-1), 'aparelho'); p.G.salvar({ ate: 7 }); assert.equal(JSON.parse(Object.values(p.ls)[0]).ate, 7);
  p = abrir(undefined); await p.pronto; assert.equal(p.G.pode(), true);
  console.log('guarda.js: tudo certo'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });

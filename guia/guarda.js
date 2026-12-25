// Onde o progresso fica guardado.
// No Claude: banco de dados do próprio painel (vale em qualquer aparelho). Aberto do computador: só neste navegador.
{
  const CHAVE = 'viagem-one-piece-v1';
  let ouve = {}, modo = 'abrindo', db = null, assets = null, doc = null, confirmado = false, leitura = false, fila = null, gravando = false, falhas = 0, certo = null, album = {}, banco = null;

  const usar = async n => { try { return (await window.claude?.use?.(n)) ?? null; } catch { return null; } };
  const diz = s => ouve.situacao?.(s);

  // ---------------------------------------------------------------- neste aparelho
  const lerLocal = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };
  function noAparelho() {
    modo = 'aparelho'; confirmado = true; diz('aparelho'); ouve.estado(lerLocal());
    addEventListener('storage', ev => { if (ev.key === CHAVE) ouve.estado(lerLocal()); });
    try {
      const p = indexedDB.open(CHAVE, 1);
      p.onupgradeneeded = () => p.result.createObjectStore('fotos');
      p.onsuccess = () => {
        banco = p.result;
        const c = banco.transaction('fotos').objectStore('fotos').openCursor();
        c.onsuccess = () => { const k = c.result; if (k) { album[k.key] = { url: URL.createObjectURL(k.value) }; k.continue(); } else ouve.album?.(album); };
      };
    } catch { /* sem IndexedDB: a página funciona, só não guarda prints */ }
  }
  const noBanco = f => new Promise((ok, erro) => { const t = banco.transaction('fotos', 'readwrite'); f(t.objectStore('fotos')); t.oncomplete = ok; t.onerror = () => erro(t.error); });

  // ---------------------------------------------------------------- no Claude
  async function iniciar(o) {
    ouve = o;
    if (!window.claude?.use) return noAparelho();
    const relogio = setTimeout(() => { if (!confirmado) diz('demora'); }, 10000);
    db = await usar('db');
    if (!db) { clearTimeout(relogio); return noAparelho(); }
    modo = 'claude';
    doc = db.doc('viagem/progresso');
    doc.onSnapshot(s => {
      if (s.metadata?.hasPendingWrites) return;                     // é a nossa própria marcação voltando
      if (s.metadata?.fromCache) { if (!confirmado && s.exists) ouve.estado(s.data(), true); return; }
      const antes = confirmado; confirmado = true; clearTimeout(relogio);
      certo = s.exists ? s.data() : null;
      if (!antes) diz(leitura ? 'leitura' : 'claude');
      if (!gravando && !fila) ouve.estado(certo);
    }, () => { clearTimeout(relogio); confirmado = false; diz('caiu'); });
    db.collection('album').onSnapshot(q => {
      if (q.metadata?.fromCache && q.empty) return;
      album = {}; for (const d of q.docs) { const x = d.data(); if (/^[\w-]+$/.test(x?.foto || '')) album[d.id] = { url: '/_blob/' + x.foto, foto: x.foto }; }
      ouve.album?.(album);
    }, () => { });
    assets = await usar('assets');
    ouve.album?.(album);
  }

  async function bombear() {
    if (gravando || !fila) return;
    gravando = true; const v = fila; fila = null; diz('salvando');
    try { await doc.set({ ...v, t: Date.now() }); falhas = 0; certo = v; diz('claude'); }
    catch (er) {
      if (er?.code === 'invalid_argument') { leitura = true; diz('leitura'); ouve.estado(certo); }
      else { if (!fila) fila = v; falhas++; diz('nao-salvou'); }
    }
    gravando = false;
    if (fila && falhas < 5) setTimeout(bombear, falhas ? 1200 * falhas + Math.random() * 600 : 0);
  }

  window.Guarda = {
    iniciar,
    pode: () => confirmado && !leitura,
    porque: () => leitura ? 'Só quem pode editar este painel marca episódios.' : modo === 'abrindo' || !confirmado ? 'Ainda estou abrindo o diário. Tentem de novo em instantes.' : '',
    salvar(e) {
      if (modo === 'aparelho') { try { localStorage.setItem(CHAVE, JSON.stringify(e)); } catch { diz('sem-memoria'); } return; }
      fila = e; falhas = 0; bombear();
    },
    fotos: {
      pode: () => modo === 'aparelho' ? !!banco : !!assets && !leitura,
      url: id => album[id]?.url || '',
      async enviar(id, blob, w, h) {
        if (modo === 'aparelho') { await noBanco(s => s.put(blob, id)); if (album[id]) URL.revokeObjectURL(album[id].url); album[id] = { url: URL.createObjectURL(blob) }; ouve.album?.(album); return; }
        const velha = album[id]?.foto, r = await assets.upload(blob);
        await db.doc('album/' + id).set({ foto: r.id, w, h, t: Date.now() });
        if (velha) assets.delete(velha).catch(() => { });
      },
      async apagar(id) {
        if (modo === 'aparelho') { await noBanco(s => s.delete(id)); if (album[id]) URL.revokeObjectURL(album[id].url); delete album[id]; ouve.album?.(album); return; }
        const velha = album[id]?.foto; await db.doc('album/' + id).delete();
        if (velha) assets.delete(velha).catch(() => { });
      },
    },
  };
}

// Teste de uso da página inteira: primeira tela, marcar, desfazer, voltar, pular, rota até uma ilha, ficha, versão Log, fim.
// Como usar: abrir a prévia (http://localhost:8765), rodar localStorage.clear(), recarregar e colar este arquivo no console.
// Devolve { erros: [] } quando está tudo certo. Ele marca episódios: rode só na prévia, nunca no painel de vocês.
(async () => {
  const $ = id => document.getElementById(id), espera = ms => new Promise(r => setTimeout(r, ms)), erros = [], ok = (c, m) => { if (!c) erros.push(m); };
  const W = Viagem, salvo = () => JSON.parse(localStorage.getItem('viagem-one-piece-v1') || 'null');
  const muda = (id, v) => { const n = $(id); if (n.type === 'checkbox') { n.click(); return; } n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); };
  const recado = () => $('recado').querySelector('span')?.textContent || '';
  // número errado na primeira tela
  ok(!$('inicio').hidden, 'começo escondido'); ok(salvo() === null, 'salvou antes de alguém mexer');
  $('inicio-ep').value = '5000'; $('inicio').requestSubmit(); ok($('inicio-erro').textContent.includes('1 a 1.180'), 'erro de número: ' + $('inicio-erro').textContent); ok(salvo() === null, 'salvou número errado');
  $('inicio-ep').value = '53'; document.querySelector('[name=inicio-modo][value=rota]').click(); $('inicio').requestSubmit(); await espera(60);
  ok(salvo()?.ate === 53, 'não salvou o 53'); ok($('aqui-nome').textContent === 'Reverse Mountain', 'ilha: ' + $('aqui-nome').textContent);
  ok($('prox-nota').textContent.includes('Pulem 54 a 60: filler.'), 'aviso de filler: ' + $('prox-nota').textContent); ok($('vi').textContent === 'Vimos o 61', $('vi').textContent);
  ok($('c-vistos').textContent.startsWith('48'), 'vistos: ' + $('c-vistos').textContent);
  // marcar e desfazer
  $('vi').click(); ok(salvo().ate === 61, 'vi 61'); $('recado').querySelector('button').click(); ok(salvo().ate === 53, 'desfazer'); $('vi').click(); $('vi').click(); $('vi').click(); await espera(30);
  ok($('aqui-nome').textContent === 'Whisky Peak', 'chegou em whisky: ' + $('aqui-nome').textContent); ok(recado().includes('Terra à vista: Whisky Peak'), 'recado: ' + recado());
  // vimos até o 77, só da rota (pula 68 e 69)
  $('ate-abrir').click(); $('ate-ep').value = '77'; $('ate').requestSubmit(); let v = W.ler(salvo().v); ok(v.has(77) && !v.has(68), 'até o 77'); ok($('aqui-nome').textContent === 'Ilha de Drum', 'drum: ' + $('aqui-nome').textContent);
  // volta para o 70
  $('ate-abrir').click(); $('ate-ep').value = '70'; $('ate').requestSubmit(); ok(salvo().ate === 70 && !W.ler(salvo().v).has(71), 'voltar para o 70'); ok(recado().includes('Barco de volta'), recado());
  // pular
  while (W.calcular(salvo()).proximo.cat === 'c') $('vi').click(); const k = W.calcular(salvo()).proximo.k; ok(!$('pula-este').hidden, 'botão pular'); $('pula-este').click(); ok(W.ler(salvo().p).has(k), 'pulou o ' + k);
  // rota até uma ilha
  muda('rota-para', 'jaya'); ok(salvo().destino === 'jaya', 'destino'); ok($('rota-plano').textContent.includes('Pulem 131 a 143: filler'), 'rota sem filler: ' + $('rota-plano').textContent.slice(0, 200)); ok(document.querySelector('.ilha[data-id=jaya]').classList.contains('destino'), 'x no mapa'); ok(document.querySelector('.rota-destino').getAttribute('d').length > 50, 'linha do destino');
  // troca de rota e ajustes
  document.querySelector('[name=rota][value=essencial]').click(); ok(salvo().rota === 'essencial', 'rota essencial'); document.querySelector('[name=rota][value=historia]').click();
  const f1 = $('chegada').textContent; muda('ritmo', '4'); ok(salvo().ritmo === 4 && $('chegada').textContent !== f1, 'ritmo'); muda('minutos', '20'); ok(salvo().min === 20, 'minutos'); muda('minutos', '24'); muda('ritmo', '2');
  // sessão
  document.querySelector('[name=tempo][value="0"]').click(); ok(/terminam/.test($('sessao').textContent), 'sessão até acabar: ' + $('sessao').textContent.slice(0, 160)); const antes = salvo().ate; $('sessao-vi').click(); ok(salvo().ate > antes, 'vimos tudo isso');
  // esconder ilhas
  muda('nevoa'); await espera(30); ok(salvo().nevoa, 'névoa'); ok(document.querySelector('.ilha[data-id=wano] b').textContent === '?', 'wano escondida'); ok(!document.body.innerText.includes('Onigashima'), 'nome escondido ainda aparece na página'); ok(!$('sagas').textContent.includes('Wano'), 'saga escondida');
  document.querySelector('.ilha[data-id=wano]').click(); ok(!$('ficha').open, 'abriu ilha escondida'); muda('nevoa');
  // ficha
  document.querySelector('.ilha[data-id=alabasta]').click(); ok($('ficha').open, 'abriu a ficha'); $('ep-100').click(); ok($('ficha').textContent.includes('Episódio 100'), 'ep 100'); $('f-so').click(); ok(W.ler(salvo().v).has(100), 'só o 100'); $('f-des').click(); ok(!W.ler(salvo().v).has(100), 'desmarcou o 100');
  $('ep-96').click(); $('f-ate').click(); ok(salvo().ate === 96, 'até o 96'); ok($('ficha').open, 'ficha continua aberta'); muda('f-rota', 'tudo'); ok(salvo().ilhas.alabasta === 'tudo', 'rota da ilha'); muda('f-rota', ''); ok(!salvo().ilhas.alabasta, 'rota da ilha volta');
  document.querySelector('[data-f=terminar]').click(); ok(salvo().ate === 130 && !$('ficha').open, 'terminou alabasta: ' + salvo().ate); ok($('aqui-nome').textContent === 'Jaya', 'jaya: ' + $('aqui-nome').textContent);
  // versão log
  document.querySelector('.ilha[data-id=tritoes]').click(); muda('f-log'); ok(salvo().log === true, 'log'); ok(document.querySelectorAll('.grade button').length === 21, 'grade log'); document.querySelector('[data-f=chegar]').click(); await espera(50); ok(salvo().ate === 516, 'chegou nos homens-peixe: ' + salvo().ate); ok($('prox-titulo').textContent.includes('Log 1'), $('prox-titulo').textContent); $('vi').click(); ok(salvo().ate === 2001, 'log 1 visto');
  // para trás e pendência
  document.querySelector('.ilha[data-id=foosha]').click(); $('ep-2').click(); $('f-des').click(); $('f-fechar').click(); ok(!$('pendencia').hidden && $('pendencia-txt').textContent.includes('o 2'), 'pendência: ' + $('pendencia-txt').textContent); $('pend-vimos').click(); ok($('pendencia').hidden && W.ler(salvo().v).has(2), 'pendência resolvida');
  // fim
  document.querySelector('.ilha[data-id=elbaf]').click(); document.querySelector('[data-f=chegar]').click(); document.querySelector('.ilha[data-id=elbaf]').click(); document.querySelector('[data-f=terminar]').click(); ok($('vi').hidden && $('prox-titulo').textContent.includes('2027'), 'fim: ' + $('prox-titulo').textContent); ok(document.querySelector('#barra-c').style.width === '100%', 'barra ' + document.querySelector('#barra-c').style.width);
  ok(salvo().diario.length >= 1 && $('diario-lista').textContent.includes('Hoje'), 'diário');
  // posso pular
  for (const [n, t] of [[54, 'Podem pular'], [45, 'Não pulem'], [207, 'Podem pular'], [66, 'Vale ver']]) { muda('pular-ep', n); ok($('pular-resposta').querySelector('b').textContent === t, n + ': ' + $('pular-resposta').textContent.slice(0, 60)); }
  return { erros, diario: $('diario-lista').textContent.slice(0, 200) };
})()

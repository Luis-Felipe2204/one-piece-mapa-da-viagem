# One Piece: mapa da viagem

Guia para assistir One Piece: mapa com as ilhas, barco que anda, o que ver, o que pular e as horas.
Leia também o `CONTEXTO.md` (o que já foi decidido). Ele tem anotações pessoais e fica só no computador, fora do Git.

## Pastas
- `dados/arcos.py`: fonte da verdade. Ilhas, episódios, classificação e notas. As contas são conferidas quando roda.
- `montar.py`: gera `guia/dados.js` a partir de `dados/arcos.py`. Uso: `py montar.py`.
- `guia/`: a página pronta. É esta pasta que vai para o Claude. Abre com dois cliques em `index.html`.
  - `viagem.js`: contas de rota, progresso, horas e datas (sem tela)
  - `guarda.js`: salva o progresso (banco do painel no Claude; navegador quando aberto do computador)
  - `mapa.js`: posição das ilhas, rota e barco · `app.js`: a tela · `estilo.css`: o visual
  - `arte/`: desenhos em SVG feitos em código (`base.js` ferramentas, `ilhas-1..3.js`, `barcos.js`, `cenas.js` cartões-postais)
- `testes/`: `node testes/viagem.test.js` e `node testes/guarda.test.js`. `testes/tela.js` testa a página inteira: é para colar no console da prévia (as instruções estão no topo dele).

## Regras
- Texto em português do Brasil, direto.
- Sem spoilers: nada de mortes, de quem entra no bando, de reviravoltas ou de personagens revelados mais tarde.
- Desenhos próprios. Não usar arte oficial: personagens, logo, bandeira, navios da série, cartazes ou o mapa-múndi. Imagem do anime só entra pelo print que eles mesmos guardam na ficha da ilha.
- Conferir no celular (uns 390 px) e no computador, claro e escuro.
- 24 minutos por episódio. One Piece Log (Ilha dos Homens-Peixe): 21 episódios. Especial de East Blue: 106 min.
- “Não pode pular”, “da história” e “pode pular” são avaliação deste guia, não dado oficial. Filler segue o Anime Filler List.
- Antes de instalar ou baixar qualquer coisa: dizer o que é, o tamanho e o motivo, e esperar o aval de quem pediu. Dizer também se dá para fazer sem baixar.

## Mudar alguma coisa
1. Episódio, nota ou ilha: editar `dados/arcos.py`, rodar `py montar.py` e os testes. Ilha nova precisa de um desenho em `guia/arte/ilhas-3.js` e de um clima em `cenas.js`.
2. Ver no navegador: com esta pasta aberta como projeto, prévia `mapa-one-piece` do `.claude/launch.json`. De outra pasta, `py -m http.server 8765 --directory guia`. Os dois abrem em http://localhost:8765.
3. Publicar: mandar os arquivos de `guia/` para o painel do Claude (endereço no `CONTEXTO.md`). Ele não atualiza sozinho. O progresso e os prints ficam no banco do painel e não se perdem ao publicar.
4. GitHub: o repositório é público. Depois do `git push` na `main`, o site (https://luis-felipe2204.github.io/one-piece-mapa-da-viagem/) atualiza sozinho em um ou dois minutos. O `index.html` da raiz só leva para `guia/`. Não enviar nada pessoal: isso fica no `CONTEXTO.md`, que o Git ignora.

## Progresso salvo
- `viagem/progresso`: `v` episódios vistos em faixas, `p` pulados de propósito, `ate` último marcado, `rota`, `ilhas` (rota só de uma ilha), `log`, `min`, `ritmo`, `destino`, `nevoa`, `diario`. Episódios da versão Log usam os números 2001 a 2021.
- `album/{ilha}`: qual print é a capa da ilha. Não mudar os ids das ilhas, senão o que está salvo se perde.

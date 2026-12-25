# One Piece: mapa da viagem

Guia de fã, em português e sem spoilers, para assistir One Piece sem se perder nos mais de mil episódios.

Site: https://luis-felipe2204.github.io/one-piece-mapa-da-viagem/

![Mapa com as ilhas de East Blue, a Reverse Mountain e o barco no caminho](imagens/mapa.jpg)

- **Mapa navegável:** 33 ilhas na ordem da história e 8 ilhotas só de filler. O barco anda conforme os episódios vistos.
- **O que ver e o que pular:** cada um dos 1.180 episódios lançados até 27/09/2026 está marcado.
- **Rota até uma ilha:** o que ver, o que pular e quantas horas dá até lá.
- **Progresso:** episódios e horas vistos, o que falta e a data prevista para terminar.
- **O que ver hoje:** a lista certa para 1, 2, 3 ou 5 horas livres.

| Classificação | Episódios |
| --- | ---: |
| Não pode pular | 554 |
| Da história | 494 |
| Pode pular | 38 |
| Filler | 94 |

## Como usar

Abra o [site](https://luis-felipe2204.github.io/one-piece-mapa-da-viagem/), ou baixe o repositório e abra `index.html`. Não precisa instalar nada, e o progresso fica salvo no próprio navegador.

## Como mudar

1. Edite `dados/arcos.py`, onde ficam as ilhas, os episódios e as notas.
2. Rode `py montar.py` (ou `python3 montar.py`), que confere as contas e gera `guia/dados.js`.
3. Rode os testes: `node testes/viagem.test.js` e `node testes/guarda.test.js`.

## Fontes e créditos

- O que é filler segue a [Anime Filler List](https://www.animefillerlist.com/shows/one-piece).
- “Não pode pular”, “da história” e “pode pular” são avaliação deste guia. Não existe lista oficial.
- As ilhas e os barcos são desenhos próprios, feitos em código. O repositório não tem imagens do anime.
- One Piece é uma obra de Eiichiro Oda, publicada pela Shueisha e animada pela Toei Animation. Este guia não é oficial e não tem ligação com eles.

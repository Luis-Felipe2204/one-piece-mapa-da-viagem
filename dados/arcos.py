"""Roteiro de One Piece, ilha por ilha: fonte da verdade dos dados do guia.

Cada parada do mapa diz quais episódios cobre e separa os que merecem destaque:

  chave   não pode pular
  leve    pode pular: é do mangá ou do anime, mas não muda a história
  filler  criado só para o anime, fora da história

O que não aparece em nenhuma lista é episódio comum da história.
gerar() valida tudo. Rode `py montar.py` na raiz para gerar guia/dados.js.

Regra dos textos: sem spoiler. Nada de mortes, de quem entra no bando, de
reviravoltas nem de personagens revelados mais tarde.
"""

TOTAL = 1180  # último episódio exibido (27/09/2026)

# Referência externa: Anime Filler List (até o 1168, junho de 2026), conferida com o Beebom.
FILLER_REF = [
    (54, 60), (98, 99), (102, 102), (131, 143), (196, 206), (220, 225), (279, 283), (291, 292),
    (303, 303), (317, 319), (326, 336), (382, 384), (406, 407), (426, 429), (457, 458), (492, 492),
    (542, 542), (575, 578), (590, 590), (626, 627), (747, 750), (780, 782), (895, 896), (907, 907),
    (1029, 1030),
]
# Episódios que misturam filler e história (mesma fonte). Ficam na rota, salvo os que são histórias paralelas.
MISTOS_REF = [
    (45, 47), (61, 61), (68, 69), (101, 101), (226, 226), (354, 354), (421, 421), (489, 489), (520, 520),
    (574, 574), (625, 625), (628, 628), (633, 633), (653, 653), (657, 657), (679, 679), (690, 690),
    (731, 731), (738, 738), (751, 751), (777, 778), (789, 789), (803, 803), (807, 807), (878, 879),
    (881, 885), (887, 890), (924, 924), (988, 989), (991, 991),
]


def R(a, b=None):
    return (a, a if b is None else b)


A = [
    # ------------------------------------------------------------------ East Blue
    dict(
        id="foosha", nome="Vila Foosha", arco="Romance Dawn", saga="East Blue", ini=1, fim=3,
        clima="Brisa e sol", tom="Começo de aventura",
        como="Vila de pescadores com moinhos de vento, no mar mais calmo do mundo.",
        teaser="Luffy sai ao mar com um sonho enorme e nenhuma tripulação.",
        chave=[([R(1, 3)], "O começo de tudo: quem é o Luffy, o que ele quer e o primeiro aliado.")],
    ),
    dict(
        id="orange", nome="Orange Town", arco="Orange Town", saga="East Blue", ini=4, fim=8,
        clima="Porto ensolarado", tom="Comédia e ação",
        como="Cidade portuária de casas coloridas, vazia: os moradores fugiram de um pirata.",
        teaser="Uma cidade abandonada, um pirata de circo e um cachorro que não larga o posto.",
        chave=[([R(4, 5)], "O 4 conta a história do chapéu de palha. O 5 apresenta um pirata difícil de esquecer."),
               ([R(8)], "O duelo que fecha a ilha.")],
    ),
    dict(
        id="syrup", nome="Vila Syrup", arco="Syrup Village", saga="East Blue", ini=9, fim=18,
        clima="Campo e penhasco", tom="Mistério e coragem",
        como="Vila no alto de um penhasco, com uma mansão na colina e uma ladeira que desce até a praia.",
        teaser="Um garoto que mente todo dia precisa que acreditem nele uma única vez.",
        chave=[([R(9, 11)], "Quem é o garoto das mentiras e qual é o plano contra a vila."),
               ([R(14, 17)], "O confronto na ladeira e a despedida. O 17 muda a viagem.")],
        leve=[([R(18)], "Parada numa ilha de bichos esquisitos. Simpático, mas não muda nada.")],
    ),
    dict(
        id="baratie", nome="Baratie", arco="Baratie", saga="East Blue", ini=19, fim=30,
        clima="Mar aberto", tom="Brigas e honra",
        como="Um restaurante flutuante em forma de peixe, no meio do mar, com cozinheiros que brigam melhor do que muito pirata.",
        teaser="Comida boa, clientes perigosos e um duelo que ninguém esquece.",
        chave=[([R(19)], "A promessa que move o Zoro."),
               ([R(20, 21)], "A chegada e a regra da casa: quem tem fome, come."),
               ([R(24)], "O duelo de espadas que vocês vão lembrar até o fim da série."),
               ([R(26)], "O passado por trás da cozinha."),
               ([R(29, 30)], "O fim da briga e a partida.")],
    ),
    dict(
        id="arlong", nome="Arlong Park", arco="Arlong Park", saga="East Blue", ini=31, fim=44,
        clima="Pomares à beira-mar", tom="Emoção",
        como="Ilhas de plantações de tangerina, dominadas por uma fortaleza à beira-mar com cara de parque.",
        teaser="Uma vila inteira paga para continuar viva, e o bando quer saber por quê.",
        chave=[([R(31, 32)], "Quem manda nas ilhas e por que a vila obedece."),
               ([R(34, 37)], "Um passado contado aos poucos. O 37 tem a cena mais lembrada do East Blue."),
               ([R(43, 44)], "O fim da briga e a partida.")],
    ),
    dict(
        id="loguetown", nome="Loguetown", arco="Loguetown", saga="East Blue", ini=45, fim=53,
        clima="Tempestade chegando", tom="Véspera de viagem",
        como="A maior cidade do East Blue, de pedra clara, em volta da praça onde a era dos piratas começou.",
        teaser="Última parada antes do mar mais perigoso do mundo.",
        chave=[([R(45)], "O mundo fica sabendo quem é o Luffy."),
               ([R(52, 53)], "A praça, a tempestade e a saída para a Grand Line.")],
        leve=[([R(46, 47)], "Aventura paralela de um pirata que vocês já conhecem."),
              ([R(50, 51)], "Um duelo de tiro e um de cozinha, criados para o anime.")],
    ),
    dict(
        id="warship", nome="Ilha Warship", arco="Ilha Warship", saga="East Blue", ini=54, fim=60, ilhota=True,
        clima="Costa rochosa", tom="Filler",
        como="Ilha em forma de navio de guerra, com uma menina e uma lenda de dragões.",
        teaser="Arco inteiro criado para o anime. A rota passa direto.",
        filler=[([R(54, 60)], "Arco inteiro criado para o anime.")],
    ),
    # ------------------------------------------------------------------ Alabasta
    dict(
        id="reverse", nome="Reverse Mountain", arco="Reverse Mountain", saga="Alabasta", ini=61, fim=63,
        clima="Correnteza e neblina", tom="Aventura",
        como="Uma muralha de pedra vermelha que corta o mundo, com rios que sobem a montanha. Do outro lado, um farol.",
        teaser="A entrada da Grand Line: só existe um caminho, e ele sobe.",
        chave=[([R(61)], "Ainda tem um resto do filler anterior, mas é aqui que o bando entra na Grand Line."),
               ([R(62, 63)], "Um encontro ao pé do farol. Guardem esta história: ela volta muito tempo depois.")],
    ),
    dict(
        id="whisky", nome="Whisky Peak", arco="Whisky Peak", saga="Alabasta", ini=64, fim=69,
        clima="Noite de festa", tom="Mistério",
        como="Montanhas em forma de cacto gigante e uma cidade que recebe piratas com festa.",
        teaser="Uma cidade simpática demais com piratas.",
        chave=[([R(64, 65)], "A festa e o que ela esconde."),
               ([R(67)], "Quem é o inimigo de verdade e para onde a viagem vai agora.")],
        leve=[([R(68, 69)], "O que aconteceu com dois conhecidos do começo da viagem. "
                            "Se tiverem tempo, ajuda a reconhecer gente mais tarde.")],
    ),
    dict(
        id="garden", nome="Little Garden", arco="Little Garden", saga="Alabasta", ini=70, fim=77,
        clima="Selva quente", tom="Aventura",
        como="Selva que parou na pré-história, com vulcão, dinossauros e moradores enormes.",
        teaser="Um duelo de honra que dura cem anos.",
        chave=[([R(71)], "Os dois gigantes e a regra do duelo."),
               ([R(73)], "Como o duelo termina."),
               ([R(77)], "A partida. Guardem esta ilha: ela é lembrada até nos arcos mais novos.")],
    ),
    dict(
        id="drum", nome="Ilha de Drum", arco="Drum Island", saga="Alabasta", ini=78, fim=91,
        clima="Inverno o ano todo", tom="Emoção",
        como="Reino de inverno com montanhas em forma de tambor, altas como torres, e um castelo no topo da maior.",
        teaser="Uma emergência a bordo, num reino onde quase não há médicos.",
        chave=[([R(78)], "A emergência que muda o rumo da viagem."),
               ([R(83, 86)], "A subida da montanha e, do 84 ao 86, um dos passados mais tristes da série."),
               ([R(89, 91)], "A bandeira, o céu e a despedida. Um dos finais de ilha mais bonitos.")],
    ),
    dict(
        id="alabasta", nome="Alabasta", arco="Alabasta", saga="Alabasta", ini=92, fim=130,
        clima="Deserto", tom="Guerra e emoção",
        como="Reino do deserto, com um rio no meio da areia, cidades de pedra e um palácio de cúpulas no alto de um platô.",
        teaser="Um país à beira da guerra civil e um inimigo que ninguém vê.",
        chave=[([R(94, 95)], "Um encontro inesperado na cidade do porto."),
               ([R(103, 104)], "O plano do inimigo e a discussão que resume o arco."),
               ([R(106, 110)], "A armadilha no cassino e o primeiro duelo."),
               ([R(118, 119)], "Um segredo antigo da família real e um golpe de espada histórico."),
               ([R(122, 130)], "A corrida contra o relógio, o duelo final e a despedida. "
                               "O 126 e o 129 estão entre os mais lembrados.")],
        leve=[([R(93)], "Episódio de viagem criado para o anime.")],
        misto=[([R(101)], "Mistura filler com uma despedida que conta.")],
        filler=[([R(98, 99), R(102)], "Desvios no deserto que só existem no anime.")],
    ),
    dict(
        id="cabras", nome="Cabras e Ruluka", arco="Ilha das Cabras e Ruluka", saga="Alabasta", ini=131, fim=143, ilhota=True,
        clima="Morro e arco-íris", tom="Filler",
        como="Duas ilhas pequenas: uma cheia de cabras, outra com uma torre e um arco-íris estranho.",
        teaser="Três histórias soltas criadas para o anime. A rota passa direto.",
        filler=[([R(131, 135)], "Um episódio de rotina para cada tripulante."),
                ([R(136, 138)], "Ilha das Cabras."),
                ([R(139, 143)], "Ilha Ruluka.")],
    ),
    # ------------------------------------------------------------------ Skypiea
    dict(
        id="jaya", nome="Jaya", arco="Jaya", saga="Skypiea", ini=144, fim=152,
        clima="Tropical", tom="Sonho e provocação",
        como="Ilha tropical cortada ao meio, com uma cidade de piratas de um lado e meia casa na beira do mar do outro.",
        teaser="Todo mundo ri de quem ainda acredita em sonhos.",
        chave=[([R(146, 148)], "A cidade que ri de quem sonha, uma conversa que vocês vão lembrar muito depois "
                               "e a lenda que explica a próxima ilha."),
               ([R(151, 152)], "A resposta do Luffy e a viagem mais maluca até aqui.")],
    ),
    dict(
        id="skypiea", nome="Skypiea", arco="Skypiea", saga="Skypiea", ini=153, fim=195,
        clima="Sol acima das nuvens", tom="Aventura e lenda",
        como="Um país em cima das nuvens: praias brancas, uma floresta gigante e ruínas de uma cidade antiga.",
        teaser="Um povo em guerra pela própria terra e um governante que se diz deus.",
        chave=[([R(153, 155)], "A subida e as regras das ilhas do céu."),
               ([R(164, 165)], "Quem briga por essa terra e por quê."),
               ([R(167)], "O homem que se diz deus aparece."),
               ([R(173, 174)], "O poder dele e a cidade antiga."),
               ([R(180, 182)], "O plano dele e o começo do duelo."),
               ([R(187, 189)], "Uma história de 400 anos atrás que dá sentido ao arco inteiro."),
               ([R(190, 195)], "O fim do duelo, o sino e a descida.")],
        atalho="O especial Episode of Skypiea (2018, 1h45) reconta esta saga. É bem corrido: "
               "só compensa se a prioridade for ganhar tempo.",
    ),
    dict(
        id="g8", nome="Fortaleza G-8", arco="G-8", saga="Skypiea", ini=196, fim=206, ilhota=True,
        clima="Paredão de pedra", tom="Filler",
        como="Base da Marinha escondida dentro de um anel de pedra.",
        teaser="Filler, mas é o mais elogiado da série. Se quiserem ver um só, que seja este.",
        filler=[([R(196, 206)], "Criado para o anime, mas é o filler mais elogiado da série.")],
    ),
    # ------------------------------------------------------------------ Water 7
    dict(
        id="longring", nome="Long Ring Long Land", arco="Long Ring Long Land", saga="Water 7", ini=207, fim=228,
        clima="Planície aberta", tom="Comédia, e depois tensão",
        como="Uma planície sem fim, onde árvores e bichos cresceram compridos demais.",
        teaser="Jogos piratas bobos e, logo depois, um encontro nada bobo.",
        chave=[([R(226, 228)], "O 226 começa filler e termina história. Depois vem um dos encontros mais importantes até aqui.")],
        leve=[([R(207, 219)], "Jogos valendo tripulantes. Está no mangá e é divertido, mas não muda a história.")],
        filler=[([R(220, 225)], "Um arco de sonho e a volta do rival dos jogos.")],
    ),
    dict(
        id="water7", nome="Water 7", arco="Water 7", saga="Water 7", ini=229, fim=263,
        clima="Canais e maré alta", tom="Mistério e drama",
        como="Cidade em andares cortada por canais, com uma fonte gigante no topo, estaleiros em volta e um trem que anda sobre o mar.",
        teaser="A cidade dos construtores de navios e o momento mais difícil do bando até aqui.",
        chave=[([R(229)], "A chegada e o trem do mar."),
               ([R(233)], "A notícia ruim no estaleiro."),
               ([R(235, 237)], "A conversa que ninguém queria ter e um crime na cidade."),
               ([R(239, 243)], "A acusação e as máscaras."),
               ([R(245, 251)], "A noite mais longa da cidade, o passado dela e a verdade por trás de uma decisão."),
               ([R(254, 255)], "A partida no meio da tempestade."),
               ([R(263)], "A próxima ilha aparece.")],
    ),
    dict(
        id="enies", nome="Enies Lobby", arco="Enies Lobby", saga="Water 7", ini=264, fim=312,
        clima="Sol que nunca se põe", tom="Batalha",
        como="Ilha do governo suspensa sobre um buraco no mar, cercada de cachoeiras, onde nunca anoitece.",
        teaser="O bando inteiro contra o governo do mundo.",
        chave=[([R(264)], "O desembarque."),
               ([R(270, 278)], "Uma força nova, um grito no alto da torre e um passado contado do 275 ao 277. "
                               "É um dos pontos altos da série."),
               ([R(284, 285)], "Cinco chaves, cinco lutas."),
               ([R(300)], "O duelo de espadas da ilha."),
               ([R(302), R(304, 305)], "O duelo principal."),
               ([R(307, 312)], "O fim do duelo, a fuga e uma despedida. Separem lenços.")],
        filler=[([R(279, 283)], "Recapitulação do passado do bando."),
                ([R(291, 292), R(303)], "Especial de época, com o elenco fantasiado.")],
    ),
    dict(
        id="posenies", nome="Pós-Enies Lobby", arco="Pós-Enies Lobby", saga="Water 7", ini=313, fim=325,
        clima="Cidade em festa", tom="Descanso e revelações",
        como="De volta aos canais de Water 7: estaleiro a todo vapor, festa na rua e obra para todo lado.",
        teaser="O bando descansa, recebe visitas e descobre o tamanho do que fez.",
        chave=[([R(313, 316)], "Uma visita da Marinha, um segredo de família e como o mundo está dividido."),
               ([R(320, 321)], "As recompensas novas e um presente."),
               ([R(323)], "A partida."),
               ([R(325)], "Um duelo longe dali que muda o rumo da série.")],
        filler=[([R(317, 319)], "Rotina na cidade.")],
    ),
    dict(
        id="gelo", nome="Mar de Gelo", arco="Caçadores no gelo", saga="Water 7", ini=326, fim=336, ilhota=True,
        clima="Icebergs", tom="Filler",
        como="Um mar congelado onde uma família caça bandeiras de piratas.",
        teaser="Arco criado para o anime, mais um especial de super-herói. A rota passa direto.",
        filler=[([R(326, 335)], "Arco dos caçadores no gelo."),
                ([R(336)], "Especial de super-herói.")],
    ),
    # ------------------------------------------------------------------ Thriller Bark
    dict(
        id="thriller", nome="Thriller Bark", arco="Thriller Bark", saga="Thriller Bark", ini=337, fim=381,
        clima="Neblina eterna", tom="Terror e comédia",
        como="Um lugar gigantesco perdido na neblina, com mansão, cemitério e muita coisa que não devia estar andando.",
        teaser="Terror e comédia num lugar onde as pessoas perdem a sombra.",
        chave=[([R(337, 339)], "O encontro na neblina e a chegada."),
               ([R(343)], "Quem manda no lugar e o que ele rouba."),
               ([R(349)], "O plano dele em marcha."),
               ([R(352, 354)], "Uma promessa de cinquenta anos."),
               ([R(368)], "Uma visita perigosa."),
               ([R(372, 377)], "O fim da luta e o que vem logo depois. O 377 é um dos momentos mais comentados da série."),
               ([R(378, 381)], "Um passado e uma música.")],
    ),
    dict(
        id="spa", nome="Ilha Spa", arco="Ilha Spa", saga="Thriller Bark", ini=382, fim=384, ilhota=True,
        clima="Águas quentes", tom="Filler",
        como="Um parque de piscinas e fontes de água quente.",
        teaser="Três episódios criados para o anime. A rota passa direto.",
        filler=[([R(382, 384)], "Criados para o anime.")],
    ),
    # ------------------------------------------------------------------ Grande Guerra
    dict(
        id="sabaody", nome="Sabaody", arco="Arquipélago Sabaody", saga="Grande Guerra", ini=385, fim=407,
        clima="Bolhas no ar", tom="Tensão",
        como="Não é bem uma ilha: são árvores gigantes com as raízes para fora da água, que soltam bolhas. Tem até parque de diversões.",
        teaser="Os piratas mais famosos da geração no mesmo lugar que os nobres que mandam no mundo.",
        chave=[([R(385)], "Metade da volta ao mundo: a muralha vermelha de novo."),
               ([R(387)], "Um reencontro."),
               ([R(390, 392)], "A chegada, os nobres e os rivais."),
               ([R(394, 400)], "O leilão e o que ele provoca. O 396 é de levantar do sofá."),
               ([R(402, 405)], "Do 403 ao 405, a história vira de cabeça para baixo.")],
        leve=[([R(386), R(388, 389)], "Briga em tom de comédia antes da chegada.")],
        filler=[([R(406, 407)], "Especial de época, com o elenco fantasiado.")],
    ),
    dict(
        id="amazon", nome="Amazon Lily", arco="Amazon Lily", saga="Grande Guerra", ini=408, fim=421,
        clima="Mata fechada", tom="Comédia e revelação",
        como="Mata fechada e uma cidade escondida dentro da montanha, onde homem não entra.",
        teaser="Luffy vai parar no único lugar do mundo onde não podia estar.",
        chave=[([R(408)], "A chegada."),
               ([R(411)], "O segredo das três irmãs."),
               ([R(415, 417)], "O passado delas e a decisão de para onde ir.")],
        leve=[([R(418, 420)], "Histórias paralelas. Não fazem falta para entender o resto.")],
        misto=[([R(421)], "Quase todo de história paralela, mas tem um pouco da principal.")],
    ),
    dict(
        id="impel", nome="Impel Down", arco="Impel Down", saga="Grande Guerra", ini=422, fim=456,
        clima="Fundo do mar", tom="Fuga contra o tempo",
        como="Uma prisão construída debaixo do mar, em andares: quanto mais fundo, pior.",
        teaser="A prisão de onde ninguém foge e uma corrida contra o tempo.",
        chave=[([R(422, 423)], "A entrada escondida e um reencontro."),
               ([R(430), R(432)], "Quem está preso lá embaixo e quem aparece para ajudar."),
               ([R(435, 440)], "O confronto com o diretor e o que vem depois."),
               ([R(442, 444)], "A confusão geral e uma visita que ninguém esperava."),
               ([R(447)], "Frente a frente."),
               ([R(450, 452)], "O fim da corrida.")],
        leve=[([R(453, 456)], "Histórias paralelas. Dá para voltar nelas outro dia.")],
        filler=[([R(426, 429)], "Especiais de divulgação de um filme.")],
    ),
    dict(
        id="marineford", nome="Marineford", arco="Marineford", saga="Grande Guerra", ini=457, fim=489,
        clima="Baía fortificada", tom="Guerra",
        como="Ilha em forma de lua crescente, com a fortaleza da Marinha no fundo da baía.",
        teaser="A maior batalha da série até então, que muda o mundo para sempre.",
        chave=[([R(459, 489)], "A guerra inteira. Aqui não se pula nada.")],
        filler=[([R(457, 458)], "Recapitulação antes da guerra.")],
    ),
    dict(
        id="rusukaina", nome="Pós-guerra", arco="Pós-guerra", saga="Grande Guerra", ini=490, fim=516,
        clima="Uma estação por semana", tom="Emoção e recomeço",
        como="Rusukaina: uma ilha de bichos gigantes onde a estação do ano muda toda semana.",
        teaser="Depois da guerra, cada um precisa decidir o que fazer.",
        chave=[([R(490, 491)], "O mundo depois da guerra."),
               ([R(493, 496), R(500, 505)], "A infância do Luffy. Muda o jeito de ver tudo o que veio antes."),
               ([R(507)], "Uma proposta."),
               ([R(511, 512)], "O recado."),
               ([R(515, 516)], "A promessa.")],
        leve=[([R(497, 499)], "Episódios de infância criados para o anime."),
              ([R(514)], "Comédia com um dos tripulantes.")],
        filler=[([R(492)], "Encontro com outro anime.")],
    ),
    # ------------------------------------------------------------------ Homens-Peixe
    dict(
        id="tritoes", nome="Ilha dos Homens-Peixe", arco="Ilha dos Homens-Peixe", saga="Homens-Peixe", ini=517, fim=574,
        clima="Dez mil metros de fundo", tom="Aventura e história antiga",
        como="Uma cidade dentro de uma bolha, no fundo do mar, com corais, sereias e luz do sol que desce pelas raízes de uma árvore.",
        teaser="Uma ilha linda, marcada por um conflito antigo entre povos.",
        chave=[([R(517)], "O reencontro."),
               ([R(522)], "A partida."),
               ([R(526, 527)], "A descida e a chegada."),
               ([R(540, 541), R(543, 546)], "O passado dos homens-peixe. É o que dá peso ao arco."),
               ([R(552, 553)], "A verdade sobre um crime antigo."),
               ([R(565, 571)], "O fim da luta, segredos antigos e quem vem pela frente."),
               ([R(574)], "A entrada na segunda metade da Grand Line.")],
        filler=[([R(542)], "Encontro com outro anime.")],
        log=21,
        atalho="One Piece Log: Fish-Man Island Saga é a versão oficial reeditada, com visual melhorado: "
               "21 episódios no lugar de 58. Está na Crunchyroll.",
    ),
    dict(
        id="z", nome="Ambição de Z", arco="Ambição de Z", saga="Homens-Peixe", ini=575, fim=578, ilhota=True,
        clima="Mar aberto", tom="Filler",
        como="Uma base improvisada no meio do mar.",
        teaser="Quatro episódios ligados ao filme Z. A rota passa direto.",
        filler=[([R(575, 578)], "Ligados ao filme Z.")],
    ),
    # ------------------------------------------------------------------ Dressrosa
    dict(
        id="punk", nome="Punk Hazard", arco="Punk Hazard", saga="Dressrosa", ini=579, fim=628,
        clima="Fogo de um lado, gelo do outro", tom="Suspense",
        como="Metade em chamas, metade congelada, com um lago no meio e um laboratório que devia estar abandonado.",
        teaser="Um pedido de socorro, um cientista sem limites e uma proposta.",
        chave=[([R(579)], "A chegada."),
               ([R(585)], "Um rosto conhecido."),
               ([R(588, 589)], "Uma conversa pendente e quem é o cientista."),
               ([R(594)], "A aliança que move os próximos anos da série."),
               ([R(598), R(611)], "Um samurai e quem ele procura. Os dois importam muito mais à frente."),
               ([R(601, 602)], "O que o laboratório faz."),
               ([R(608)], "Quem está por trás de tudo."),
               ([R(617, 618)], "O fim da luta."),
               ([R(622, 625)], "A partida e um recado. O 625 mistura filler, mas o confronto dele conta.")],
        misto=[([R(628)], "Começa filler; o final já é história.")],
        filler=[([R(590)], "Encontro com outros animes."),
                ([R(626, 627)], "Desvio criado para o anime.")],
    ),
    dict(
        id="dressrosa", nome="Dressrosa", arco="Dressrosa", saga="Dressrosa", ini=629, fim=746,
        clima="Sol e flores", tom="Batalha longa",
        como="Reino ensolarado de flores, touradas e dança, onde brinquedos andam pela rua. No centro, um palácio no alto de um paredão.",
        teaser="Festa na rua, gladiadores na arena e um rei que todo mundo adora.",
        aviso="É o arco de ritmo mais lento do anime. Se cansar, troquem só esta ilha para a rota do essencial.",
        chave=[([R(629, 631)], "A notícia, a chegada e a arena."),
               ([R(633)], "O disfarce."),
               ([R(642)], "O plano do rei."),
               ([R(647)], "O que a cidade esconde."),
               ([R(658, 663)], "O passado do reino, no 659 e no 660, e um reencontro no 663."),
               ([R(674, 680)], "A virada."),
               ([R(686)], "O motivo da aliança."),
               ([R(696, 697)], "Um abraço e um tiro."),
               ([R(699, 706)], "Dois passados que explicam o arco inteiro."),
               ([R(719)], "O duelo de espadas."),
               ([R(721, 727)], "O duelo principal e uma forma nova."),
               ([R(731, 735)], "A contagem regressiva e o fim."),
               ([R(737, 739)], "O outro lado do reencontro e o próximo inimigo."),
               ([R(745, 746)], "O bando ganha companhia e o mundo se mexe.")],
    ),
    dict(
        id="prata", nome="Mina de Prata", arco="Mina de Prata", saga="Dressrosa", ini=747, fim=750, ilhota=True,
        clima="Mina", tom="Filler",
        como="Uma montanha de prata cheia de túneis.",
        teaser="Quatro episódios ligados ao filme Gold. A rota passa direto.",
        filler=[([R(747, 750)], "Ligados ao filme Gold.")],
    ),
    # ------------------------------------------------------------------ Whole Cake
    dict(
        id="zou", nome="Zou", arco="Zou", saga="Whole Cake", ini=751, fim=779,
        clima="Neblina e chuva", tom="Reencontro e revelações",
        como="Uma cidade no meio de uma floresta, escondida na neblina, num lugar que não aparece em mapa nenhum.",
        segredo_ep=753,
        segredo="Uma cidade e uma floresta nas costas de um elefante vivo, que anda pelo mar há mil anos.",
        teaser="Um reencontro, uma cidade em ruínas e a lista do que falta para chegar ao fim da viagem.",
        chave=[([R(751, 753)], "A chegada mais estranha da série."),
               ([R(755)], "O reencontro."),
               ([R(760, 764)], "O que aconteceu ali e uma carta."),
               ([R(766, 772)], "Samurais, pedras antigas e o plano para o resto da série."),
               ([R(774)], "Uma ordem."),
               ([R(776)], "O bando se divide."),
               ([R(779)], "O próximo inimigo.")],
        leve=[([R(775)], "Episódio criado para o anime."),
              ([R(777, 778)], "Rostos de ilhas antigas se preparando para uma viagem. Gostoso de ver, mas não faz falta.")],
    ),
    dict(
        id="novato", nome="Base da Marinha", arco="Novatos da Marinha", saga="Whole Cake", ini=780, fim=782, ilhota=True,
        clima="Posto naval", tom="Filler",
        como="Uma base pequena da Marinha com um armazém cheio de comida.",
        teaser="Três episódios criados para o anime. A rota passa direto.",
        filler=[([R(780, 782)], "Criados para o anime.")],
    ),
    dict(
        id="cake", nome="Whole Cake", arco="Whole Cake Island", saga="Whole Cake", ini=783, fim=877,
        clima="Chuva de doce", tom="Drama e fuga",
        como="Um arquipélago de doces, com um castelo que é um bolo do tamanho de uma montanha.",
        teaser="Uma missão arriscada na casa de uma das piratas mais poderosas do mundo.",
        chave=[([R(783, 784)], "A chegada e a família."),
               ([R(786, 787)], "Quem manda no arquipélago."),
               ([R(793, 794)], "Pai e filho."),
               ([R(796)], "O poder da dona da ilha."),
               ([R(801, 804)], "O passado que ninguém conhecia."),
               ([R(807, 808)], "Dois amigos. É de partir o coração."),
               ([R(812, 815)], "A invasão do castelo e uma conversa atrás da porta."),
               ([R(818, 819)], "Uma alma teimosa e um pedido de mãe."),
               ([R(822), R(825)], "Uma marmita e a verdade."),
               ([R(830, 834)], "A festa."),
               ([R(836, 837)], "O passado da dona da ilha."),
               ([R(840)], "O acerto de contas em família."),
               ([R(849, 852)], "A promessa e o começo do duelo."),
               ([R(855, 857)], "O segredo do rival."),
               ([R(868, 871)], "O fim de um dos melhores duelos da série."),
               ([R(874, 877)], "A fuga e a despedida.")],
    ),
    dict(
        id="levely", nome="Mary Geoise", arco="Levely", saga="Whole Cake", ini=878, fim=889,
        clima="Acima das nuvens", tom="Política e segredos",
        como="A terra santa no alto da muralha vermelha, onde os reis do mundo se encontram.",
        teaser="Enquanto isso, o mundo todo se mexe.",
        chave=[([R(878)], "O tamanho do que aconteceu."),
               ([R(880, 882)], "Revolucionários, Marinha e os grandes piratas."),
               ([R(885, 889)], "O que existe dentro do castelo. Pistas para o fim da série.")],
    ),
    # ------------------------------------------------------------------ Wano
    dict(
        id="wano", nome="Wano", arco="Wano, atos 1 e 2", saga="Wano", ini=890, fim=958,
        clima="Primavera de cerejeiras", tom="Samurais e drama",
        como="Um país fechado no alto de cachoeiras, com cerejeiras, castelos e um monte coberto de neve.",
        teaser="O país dos samurais, com fome e com medo, esperando por um sinal.",
        chave=[([R(892, 894)], "A chegada ao país."),
               ([R(909, 917)], "Fantasmas do passado e o primeiro choque com o pirata que domina o país."),
               ([R(927, 928)], "Uma noite no palácio."),
               ([R(934, 935)], "Um duelo na ponte."),
               ([R(937), R(940, 942)], "O dia mais triste da capital."),
               ([R(949, 950)], "A virada na pedreira."),
               ([R(953, 954)], "Uma espada lendária."),
               ([R(957, 958)], "O mundo lá fora muda, e uma lenda é contada.")],
        filler=[([R(895, 896)], "Desvio criado para o anime."),
                ([R(907)], "Especial de 20 anos, fora da história.")],
    ),
    dict(
        id="onigashima", nome="Onigashima", arco="Wano, ato 3", saga="Wano", ini=959, fim=1085,
        clima="Mar de tempestade", tom="A maior batalha",
        como="Uma ilha com um crânio de chifres do tamanho de um castelo, cercada por um mar de tempestade.",
        teaser="A história do maior samurai do país e a batalha mais longa da série.",
        chave=[([R(959, 976)], "Do 960 ao 975, a história do maior samurai do país. Para muita gente, o melhor trecho do anime."),
               ([R(977, 978)], "A partida para a batalha."),
               ([R(990)], "Alguém novo na briga."),
               ([R(995)], "Uma vontade herdada."),
               ([R(999, 1000)], "Todo mundo no mesmo lugar."),
               ([R(1003, 1004)], "Os samurais contra o dono da ilha."),
               ([R(1015)], "Um dos episódios mais celebrados da série."),
               ([R(1017, 1018)], "A nova geração contra a velha."),
               ([R(1026, 1028)], "O telhado."),
               ([R(1033, 1034)], "Uma força nova e uma queda."),
               ([R(1044)], "Uma das lutas mais bonitas do arco."),
               ([R(1051)], "A volta."),
               ([R(1060, 1062)], "Os dois braços direitos em ação."),
               ([R(1066, 1067)], "O fim de uma das grandes lutas."),
               ([R(1069, 1077)], "O duelo final. O 1071 virou assunto no mundo inteiro."),
               ([R(1078, 1083)], "A manhã seguinte e o mundo reagindo."),
               ([R(1085)], "A despedida.")],
        misto=[([R(1084)], "Criado para o anime, mas vale ver antes da despedida.")],
        filler=[([R(1029, 1030)], "Ligados ao filme Red.")],
    ),
    # ------------------------------------------------------------------ Final
    dict(
        id="egghead", nome="Egghead", arco="Egghead", saga="Saga Final", ini=1086, fim=1155,
        clima="Verão artificial", tom="Ficção científica e revelações",
        como="Ilha do futuro: embaixo, uma cidade de máquinas; em cima, um laboratório em forma de ovo sobre as nuvens.",
        teaser="O maior cientista do mundo e as perguntas que a série guardou por vinte anos.",
        chave=[([R(1086, 1090)], "O mundo depois de Wano e a chegada à ilha."),
               ([R(1094, 1097)], "O cientista e a história proibida."),
               ([R(1100)], "Um duelo antigo, de novo."),
               ([R(1105)], "Um truque bem guardado."),
               ([R(1111, 1122)], "O que acontece fora da ilha enquanto isso. Tudo aqui importa."),
               ([R(1125, 1138)], "O cerco e, do 1129 ao 1138, um passado que pede lenços."),
               ([R(1140)], "A chegada de quem faltava."),
               ([R(1142, 1144)], "Uma transmissão para o mundo."),
               ([R(1147, 1149)], "O que a mensagem diz."),
               ([R(1152, 1155)], "A fuga.")],
    ),
    dict(
        id="elbaf", nome="Elbaf", arco="Elbaf", saga="Saga Final", ini=1156, fim=1180,
        clima="Neve embaixo, verão em cima", tom="Lendas",
        como="A terra dos gigantes, em volta de uma árvore do tamanho de uma cordilheira: neve no chão, vilas e florestas nos galhos.",
        teaser="Um destino prometido há muito tempo.",
        aviso="O anime parou no 1180, no meio da ação. A volta é em 2027, ainda sem dia marcado.",
        chave=[([R(1156)], "A chegada."),
               ([R(1160, 1164)], "Um prisioneiro na neve, a paisagem e um reencontro de vinte anos."),
               ([R(1166, 1171)], "Os visitantes, a lenda mais antiga do mundo e uma chave."),
               ([R(1173)], "O plano dos visitantes."),
               ([R(1178, 1180)], "Onde o anime parou.")],
    ),
]

# Como procurar imagens de cada ilha (os nomes em inglês acham mais cenas).
BUSCA = dict(
    foosha="Foosha Village", orange="Orange Town", syrup="Syrup Village", baratie="Baratie restaurant", arlong="Arlong Park",
    loguetown="Loguetown", warship="Warship Island", reverse="Reverse Mountain", whisky="Whisky Peak", garden="Little Garden",
    drum="Drum Island", alabasta="Alabasta Alubarna", cabras="Goat Island", jaya="Jaya Mock Town", skypiea="Skypiea",
    g8="Navarone G-8", longring="Long Ring Long Land", water7="Water 7", enies="Enies Lobby", posenies="Water 7 dock",
    gelo="Lovely Land", thriller="Thriller Bark", spa="Spa Island", sabaody="Sabaody Archipelago", amazon="Amazon Lily",
    impel="Impel Down", marineford="Marineford", rusukaina="Rusukaina", tritoes="Fish-Man Island", z="Secon Island",
    punk="Punk Hazard", dressrosa="Dressrosa", prata="Silver Mine Island", zou="Zou island", novato="Marine Rookie arc", cake="Whole Cake Island",
    levely="Mary Geoise", wano="Wano Country", onigashima="Onigashima", egghead="Egghead Island", elbaf="Elbaf",
)

# Momentos em que a imagem do anime dá um salto (fontes divergem em poucos episódios).
MARCOS = [
    dict(ep=207, txt="A imagem passa a encher a tela (16:9) e fica em alta definição"),
    dict(ep=229, txt="A animação melhora bem a partir de Water 7"),
    dict(ep=264, txt="A animação dá outro salto em Enies Lobby"),
    dict(ep=600, txt="Para muita gente, é por volta daqui que a animação fica boa de vez"),
    dict(ep=892, txt="O maior salto de animação da série, com a chegada a Wano"),
]


# Atalhos que valem para a saga inteira
ATALHOS = {
    "East Blue": "O especial Episode of East Blue (2017, 106 minutos) reconta esta saga de uma vez, com animação bem mais nova. "
                 "Em troca, perde personagens secundários, lutas menores e o tempo de criar vínculo com o bando. "
                 "Para quem já começou pelos episódios, serve melhor como revisão.",
}


def txt(rs):
    partes = [f"{a}" if a == b else (f"{a} e {b}" if b == a + 1 and len(rs) == 1 else f"{a}\u2013{b}") for a, b in rs]
    return partes[0] if len(partes) == 1 else ", ".join(partes[:-1]) + " e " + partes[-1]


def eps(rs):
    s = set()
    for a, b in rs:
        assert a <= b, ("faixa invertida", a, b)
        s.update(range(a, b + 1))
    return s


def gerar():
    """Valida o roteiro e devolve o dicionário usado pela página."""
    cat = {}
    nota = {}
    paradas = []
    anterior = 0
    ids = set()
    for a in A:
        assert a["id"] not in ids, ("id repetido", a["id"])
        ids.add(a["id"])
        assert a["ini"] == anterior + 1, ("parada fora de sequência", a["id"], a["ini"], anterior)
        anterior = a["fim"]
        faixa = set(range(a["ini"], a["fim"] + 1))
        listas = {}
        usados = set()
        for tipo, letra in (("chave", "c"), ("leve", "l"), ("filler", "f")):
            itens = []
            for rs, texto in a.get(tipo, []):
                e = eps(rs)
                assert e <= faixa, ("episódio fora da parada", a["id"], tipo, sorted(e - faixa))
                assert not (e & usados), ("episódio em duas listas", a["id"], tipo, sorted(e & usados))
                usados |= e
                for n in e:
                    cat[n] = letra
                    nota[n] = texto
                itens.append(dict(eps=txt(rs), n=len(e), faixas=rs, nota=texto))
            itens.sort(key=lambda i: i["faixas"][0][0])
            listas[tipo] = itens
        mistos = []
        for rs, texto in a.get("misto", []):
            e = eps(rs)
            assert e <= faixa and not (e & usados), ("misto em outra lista", a["id"], sorted(e))
            for n in e:
                nota[n] = texto
            mistos.append(dict(eps=txt(rs), n=len(e), faixas=rs, nota=texto))
        for n in faixa:
            cat.setdefault(n, "h")
        if a.get("ilhota"):
            assert all(cat[n] == "f" for n in faixa), ("ilhota com episódio que não é filler", a["id"])
        paradas.append(dict(
            id=a["id"], nome=a["nome"], arco=a["arco"], saga=a["saga"], ini=a["ini"], fim=a["fim"],
            ilhota=bool(a.get("ilhota")), clima=a["clima"], tom=a["tom"], como=a["como"], teaser=a["teaser"],
            aviso=a.get("aviso", ""), atalho=a.get("atalho", ""), log=a.get("log", 0),
            segredoEp=a.get("segredo_ep", 0), segredo=a.get("segredo", ""), busca=BUSCA[a["id"]],
            chave=listas["chave"], leve=listas["leve"], filler=listas["filler"], misto=mistos,
        ))
    assert anterior == TOTAL, ("último episódio não bate", anterior, TOTAL)
    assert set(cat) == set(range(1, TOTAL + 1)), "há episódio sem classificação"

    # A nossa lista de fillers tem de ser idêntica à referência externa.
    meus = {n for n, c in cat.items() if c == "f"}
    ref = eps(FILLER_REF)
    assert meus == ref, ("fillers diferentes da referência", sorted(meus - ref), sorted(ref - meus))
    # Nenhum episódio misto pode ter sido marcado como filler.
    assert not (eps(MISTOS_REF) & meus), "episódio misto marcado como filler"
    for m in MARCOS:
        assert 1 <= m["ep"] <= TOTAL

    return dict(
        total=TOTAL,
        cat="".join(cat[n] for n in range(1, TOTAL + 1)),
        mistos=sorted(eps(MISTOS_REF)),
        paradas=paradas,
        marcos=MARCOS,
        atalhos=ATALHOS,
    )


def resumo(d):
    c = d["cat"]
    n = {k: c.count(k) for k in "chlf"}
    assert sum(n.values()) == TOTAL
    h = lambda e: e * 24 / 60
    print(f"{len([p for p in d['paradas'] if not p['ilhota']])} ilhas e {len([p for p in d['paradas'] if p['ilhota']])} ilhotas de filler")
    print(f"não pode pular {n['c']} · da história {n['h']} · pode pular {n['l']} · filler {n['f']} · total {TOTAL}")
    print(f"rota da história {n['c'] + n['h']} eps ({h(n['c'] + n['h']):.0f} h) · só o essencial {n['c']} eps ({h(n['c']):.0f} h) · tudo {TOTAL} eps ({h(TOTAL):.0f} h)")


if __name__ == "__main__":
    resumo(gerar())

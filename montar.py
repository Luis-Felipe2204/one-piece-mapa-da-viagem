"""Gera guia/dados.js a partir de dados/arcos.py. Uso: py montar.py

guia/ é a página pronta: dá para abrir guia/index.html com dois cliques e é a
mesma pasta que vai para o Claude quando o painel é publicado.
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ / "dados"))
import arcos  # noqa: E402

d = arcos.gerar()
saida = RAIZ / "guia" / "dados.js"
saida.write_text(
    "// Gerado por montar.py a partir de dados/arcos.py. Não edite à mão.\n"
    "window.VIAGEM = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)
arcos.resumo(d)
print(f"guia/dados.js gerado ({saida.stat().st_size / 1024:.0f} KB)")

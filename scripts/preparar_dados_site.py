"""Publica no site os campos do explorador a partir dos dois CSVs tratados."""
import csv
import json
from pathlib import Path

raiz = Path(__file__).resolve().parents[1]
dados = raiz / "dados" / "tratados"


def ler_csv(nome):
    with (dados / nome).open(encoding="utf-8-sig", newline="") as arquivo:
        return list(csv.DictReader(arquivo))


municipios = [
    {
        "codigo": linha["cod_ibge"],
        "nome": linha["municipio"],
        "populacao": int(linha["censo2022"]),
        "total": int(linha["quantidade_museus"]),
        "taxa": float(linha["museus_por_100mil_hab"]),
    }
    for linha in ler_csv("base_municipal_dashboard.csv")
]
museus = [
    {
        "codigo": linha["cod_ibge"],
        "nome": linha["titulo"],
        "status": linha["status_de_funcionamento"],
        "tipo": linha["tipo"],
    }
    for linha in ler_csv("base_museus_dashboard.csv")
]

conteudo = json.dumps({"municipios": municipios, "museus": museus}, ensure_ascii=False)
(raiz / "docs" / "dados-explorador.js").write_text(
    "// Gerado por scripts/preparar_dados_site.py.\nconst dadosExplorador = "
    + conteudo + ";\n",
    encoding="utf-8",
)

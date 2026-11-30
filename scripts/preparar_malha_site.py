"""Gera os contornos do mapa usando o ZIP SP_Municipios_2022 do IBGE."""
import json
import math
import sys
from pathlib import Path

import shapefile
from shapely.geometry import shape

with shapefile.Reader(sys.argv[1]) as arquivo:
    limites = [(
        registro.record["CD_MUN"],
        shape(registro.shape.__geo_interface__).simplify(0.002, preserve_topology=True),
    ) for registro in arquivo.iterShapeRecords()]

oeste = min(geometria.bounds[0] for _, geometria in limites)
norte = max(geometria.bounds[3] for _, geometria in limites)
leste = max(geometria.bounds[2] for _, geometria in limites)
sul = min(geometria.bounds[1] for _, geometria in limites)
ajuste_longitude = math.cos(math.radians((norte + sul) / 2))
escala = 780 / ((leste - oeste) * ajuste_longitude)
altura = math.ceil((norte - sul) * escala) + 20


def desenhar_anel(anel):
    pontos = (
        f"{(x - oeste) * ajuste_longitude * escala + 10:.1f},{(norte - y) * escala + 10:.1f}"
        for x, y in list(anel.coords)[:-1]
    )
    return "M" + " ".join(pontos) + "Z"


contornos = {}
for codigo, geometria in limites:
    poligonos = geometria.geoms if geometria.geom_type == "MultiPolygon" else [geometria]
    contornos[codigo] = "".join(
        desenhar_anel(anel)
        for poligono in poligonos
        for anel in [poligono.exterior, *poligono.interiors]
    )

saida = Path(__file__).resolve().parents[1] / "docs" / "malha-municipal.js"
dados = {"altura": altura, "contornos": contornos}
saida.write_text(
    "// Malha Municipal do IBGE, SP, 2022. Contornos simplificados para o site.\n"
    + "const malhaMunicipal = " + json.dumps(dados, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)

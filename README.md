# Panorama dos Museus Paulistas

Como os museus cadastrados se distribuem pelos municípios do estado de São Paulo? Este projeto usa R para cruzar o cadastro de museus com a população do Censo 2022 e comparar a quantidade de registros entre municípios de diferentes portes.

[Relatório da análise em PDF](docs/museus_projeto.pdf) · [Código em R Markdown](museus_projeto.Rmd) · [Arquivos do site](docs/)

## Principais resultados

- A análise contabilizou **703 museus cadastrados** nos **645 municípios** paulistas.
- **235 municípios (36,4%)** tinham pelo menos um museu cadastrado e **410 (63,6%)** ficaram sem registros na base analisada.
- Entre os municípios com pelo menos 10 mil habitantes, **São Bento do Sapucaí** teve a maior taxa, com **42,8 museus por 100 mil habitantes** (5 museus e 11.674 habitantes).
- **Carapicuíba** foi o município mais populoso sem registro de museu na base, com **386.984 habitantes** no Censo 2022.

A contagem depende da cobertura do cadastro. Um município sem registros pode ter museus fora da base. A taxa considera a população e ajuda a comparar municípios, mas o acesso envolve fatores como distância e condições de visitação.

## Dados e metodologia

O estudo usa o [Cadastro Nacional de Museus (Ibram)](https://cadastro.museus.gov.br/) e dados municipais do [Censo Demográfico 2022 (IBGE)](https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/37758-ibge-divulga-relacao-da-populacao-dos-municipios). Os links levam às fontes institucionais. A reprodução usa as versões dos CSVs utilizadas no relatório.

1. Importar os CSVs no R, verificar valores ausentes e duplicidades e filtrar os registros de museus de São Paulo.
2. Limpar a base populacional, remover o total estadual e padronizar os nomes dos municípios para cruzar as tabelas.
3. Contar os museus por município e manter os 645 municípios no cruzamento, preenchendo com zero os casos sem registro no cadastro.
4. Calcular a taxa dividindo o número de museus pela população de 2022 e multiplicando por 100 mil. O mínimo de 10 mil habitantes vale para o ranking por taxa.

## Bases para o dashboard no Power BI

A análise exporta duas tabelas com código IBGE para uso no Power BI.

| Arquivo gerado | Conteúdo |
| --- | --- |
| [base_municipal_dashboard.csv](dados/tratados/base_municipal_dashboard.csv) | Uma linha por município, com população, quantidade de museus, taxa por 100 mil habitantes e classificação de presença no cadastro. |
| [base_museus_dashboard.csv](dados/tratados/base_museus_dashboard.csv) | Uma linha por museu, com dados como tipo, situação de funcionamento e esfera administrativa. |

A [página do projeto](docs/index.html#dashboard) reúne três imagens do painel no Power BI. A seção [Explore os municípios](docs/explore.html) usa as duas tabelas tratadas para consulta por município e instituição.

## Como reproduzir a análise

1. Coloque os arquivos originais `museus_2026.csv` e `censo2022_populacao.csv` na mesma pasta de `museus_projeto.Rmd`. Esses CSVs são necessários para reproduzir os números do relatório.
2. No R, instale as dependências com `install.packages(c("tidyverse", "janitor", "stringi", "rmarkdown"))`. Para gerar o PDF, use também uma instalação LaTeX, como TinyTeX.
3. Abra o R Markdown no RStudio e use **Knit**. Os dois CSVs tratados serão gravados em `dados/tratados/`.

O PDF disponível no repositório é o relatório original. Os caminhos exibidos nele correspondem ao computador usado naquela execução. O arquivo R Markdown usa caminhos relativos.

## GitHub Pages

O site do projeto fica em `docs/` e o [portfólio de Luana Ortiz Silva](docs/portfolio/index.html) em `docs/portfolio/`. As duas páginas usam HTML e CSS. Com os arquivos na branch `main`, configure **Settings → Pages → Deploy from a branch**, selecione **main** e **/docs** e salve. [Guia do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Ao atualizar os CSVs tratados, execute `python3 scripts/preparar_dados_site.py` para atualizar os dados usados pelo explorador.

O mapa usa a [Malha Municipal do IBGE de 2022](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html?edicao=36516&t=acesso-ao-produto). Os contornos simplificados estão em `docs/malha-municipal.js`. Para regenerá-los, use `python3 scripts/preparar_malha_site.py SP_Municipios_2022.zip` com os pacotes Python `pyshp` e `shapely`.

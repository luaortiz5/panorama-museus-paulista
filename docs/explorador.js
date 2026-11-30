const explorador = document.querySelector("#explorador");
const busca = document.querySelector("#busca");
const presenca = document.querySelector("#presenca");
const ordem = document.querySelector("#ordem");
const resultados = document.querySelector("#municipios");
const contagem = document.querySelector("#contagem");
const paginacao = document.querySelector("#paginacao");
const paginaAtual = document.querySelector("#pagina");
const anterior = document.querySelector("#anterior");
const proxima = document.querySelector("#proxima");

const mapa = document.querySelector("#mapa");
const ranking = document.querySelector("#ranking");
const rankingVazio = document.querySelector("#ranking-vazio");
const selecao = document.querySelector("#selecao");
const limparSelecao = document.querySelector("#limpar-selecao");
const caminhos = new Map();

const porPagina = 10;
const inteiro = new Intl.NumberFormat("pt-BR");
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const alfabeto = new Intl.Collator("pt-BR");
let pagina = 1;
let selecionado = null;

function normalizar(texto) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function criarMunicipio(municipio) {
  const item = document.createElement("details");
  const titulo = document.createElement("summary");
  const nome = document.createElement("strong");
  const indicadores = document.createElement("span");

  nome.textContent = municipio.nome;
  indicadores.textContent = [
    inteiro.format(municipio.populacao) + " habitantes",
    inteiro.format(municipio.total) + (municipio.total === 1 ? " museu" : " museus"),
    decimal.format(municipio.taxa) + " por 100 mil hab.",
  ].join(" · ");
  titulo.append(nome, indicadores);
  item.append(titulo);

  const museus = dadosExplorador.museus.filter(museu => museu.codigo === municipio.codigo);
  if (museus.length === 0) {
    const vazio = document.createElement("p");
    vazio.textContent = "Nenhum museu registrado neste município na base analisada.";
    item.append(vazio);
    return item;
  }

  const lista = document.createElement("ul");
  museus.sort((a, b) => alfabeto.compare(a.nome, b.nome));
  for (const museu of museus) {
    const linha = document.createElement("li");
    linha.textContent = [museu.nome, museu.status, museu.tipo].join(" · ");
    lista.append(linha);
  }
  item.append(lista);
  return item;
}

function selecionar(municipio) {
  selecionado = selecionado?.codigo === municipio.codigo ? null : municipio;
  pagina = 1;
  atualizar();
}

function montarMapa() {
  const namespace = "http://www.w3.org/2000/svg";
  mapa.setAttribute("viewBox", `0 0 800 ${malhaMunicipal.altura}`);
  mapa.addEventListener("click", evento => {
    const caminho = evento.target.closest("path");
    if (caminho?.classList.contains("disponivel")) {
      selecionar(dadosExplorador.municipios.find(m => m.codigo === caminho.dataset.codigo));
    }
  });

  for (const municipio of dadosExplorador.municipios) {
    const caminho = document.createElementNS(namespace, "path");
    const dica = document.createElementNS(namespace, "title");
    let faixa = [0, 1, 5, 10, 20].findIndex(limite => municipio.total <= limite);
    if (faixa === -1) faixa = 5;
    dica.textContent = `${municipio.nome} · ${municipio.total} ${municipio.total === 1 ? "museu" : "museus"}`;
    caminho.dataset.codigo = municipio.codigo;
    caminho.setAttribute("d", malhaMunicipal.contornos[municipio.codigo]);
    caminho.classList.add(`faixa-${faixa}`);
    caminho.append(dica);
    mapa.append(caminho);
    caminhos.set(municipio.codigo, caminho);
  }
}

function atualizarVisuais(municipios) {
  const ativos = new Set(municipios.map(municipio => municipio.codigo));
  for (const [codigo, caminho] of caminhos) {
    caminho.classList.toggle("disponivel", ativos.has(codigo));
    caminho.classList.toggle("selecionado", codigo === selecionado?.codigo);
  }

  const foco = ranking.contains(document.activeElement) ? document.activeElement.dataset.codigo : null;
  const melhores = municipios.filter(municipio => municipio.total > 0)
    .sort((a, b) => b.total - a.total || alfabeto.compare(a.nome, b.nome))
    .slice(0, 10);

  rankingVazio.hidden = melhores.length > 0;
  ranking.replaceChildren(...melhores.map(municipio => {
    const item = document.createElement("li");
    const botao = document.createElement("button");
    const nome = document.createElement("span");
    const valor = document.createElement("strong");
    const barra = document.createElement("span");
    botao.type = "button";
    botao.dataset.codigo = municipio.codigo;
    botao.setAttribute("aria-pressed", String(municipio.codigo === selecionado?.codigo));
    botao.addEventListener("click", () => selecionar(municipio));
    nome.textContent = municipio.nome;
    valor.textContent = inteiro.format(municipio.total);
    barra.className = "ranking-bar";
    barra.setAttribute("aria-hidden", "true");
    barra.style.width = `${municipio.total / melhores[0].total * 100}%`;
    botao.append(nome, valor, barra);
    item.append(botao);
    return item;
  }));
  if (foco) ranking.querySelector(`[data-codigo="${foco}"]`)?.focus();

  limparSelecao.hidden = !selecionado;
  selecao.textContent = selecionado ? `${selecionado.nome} selecionado.` : "";
}

function atualizar() {
  const termo = normalizar(busca.value);
  const recorte = dadosExplorador.municipios.filter(municipio => {
    const corresponde = normalizar(municipio.nome).includes(termo);
    const categoria = municipio.total > 0 ? "com" : "sem";
    return corresponde && (presenca.value === "todos" || presenca.value === categoria);
  });

  atualizarVisuais(recorte);
  const filtrados = selecionado ? [selecionado] : recorte;
  filtrados.sort((a, b) => {
    const campo = ordem.value;
    const diferenca = campo === "nome" ? 0 : b[campo] - a[campo];
    return diferenca || alfabeto.compare(a.nome, b.nome);
  });

  const paginas = Math.ceil(filtrados.length / porPagina);
  const inicio = (pagina - 1) * porPagina;
  const itens = filtrados.slice(inicio, inicio + porPagina).map(criarMunicipio);
  if (selecionado) itens[0].open = true;
  resultados.replaceChildren(...itens);
  if (filtrados.length === 0) {
    contagem.textContent = "Nenhum município corresponde aos filtros.";
  } else {
    contagem.textContent = `Exibindo ${inicio + 1} a ${Math.min(inicio + porPagina, filtrados.length)} de ${inteiro.format(filtrados.length)} municípios.`;
  }
  paginacao.hidden = paginas < 2;
  paginaAtual.textContent = `Página ${pagina} de ${paginas}`;
  anterior.disabled = pagina <= 1;
  proxima.disabled = pagina >= paginas;
}

function reiniciarFiltro() {
  selecionado = null;
  pagina = 1;
  atualizar();
}

busca.addEventListener("input", reiniciarFiltro);
presenca.addEventListener("change", reiniciarFiltro);
ordem.addEventListener("change", () => { pagina = 1; atualizar(); });
limparSelecao.addEventListener("click", () => {
  reiniciarFiltro();
  busca.focus();
});
anterior.addEventListener("click", () => { pagina -= 1; atualizar(); });
proxima.addEventListener("click", () => { pagina += 1; atualizar(); });
montarMapa();
atualizar();
explorador.hidden = false;

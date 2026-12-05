import { buscarDetalhesPokemon, buscarCatalogoPokemon, buscarPokemonPorTipo } from "./api.js";
import { criarCard, atualizarModal } from "./ui.js";

const listaPokemon = document.querySelector(".pokemon-list");
const mensagemCarregamento = document.querySelector("#mensagem-carregamento")
const mensagemErro = document.querySelector("#mensagem-erro");
const mensagemAviso = document.querySelector("#mensagem-aviso");
const mensagemNenhumEncontrado = document.querySelector("#mensagem-nenhum-encontrado")
const botaoCarregarMais = document.querySelector("#btn-carregar-mais");
const botaoTema = document.querySelector("#btn-tema");
let listaCompletaPokemon = [];
let catalogoPokemon = [];
let resultadosPesquisa = [];
let resultadosTipo = [];
let detalhesPendentes = [];
let pokemonFalhados = [];
let temporizadorPesquisa;
let offsetCatalogo = 0;
let listaFavoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
let temaTela = localStorage.getItem("tema");
let mostrarFavoritos = false;

if (temaTela === "claro") {
    document.body.classList.add("tema-claro");
    botaoTema.textContent = "Alternar para tema escuro";
}

botaoTema.addEventListener("click", () => {
    document.body.classList.toggle("tema-claro");
    if (document.body.classList.contains("tema-claro")) {
        localStorage.setItem("tema", "claro");
        botaoTema.textContent = "Alternar para tema escuro";
    } else {
        localStorage.setItem("tema", "escuro");
        botaoTema.textContent = "Alternar para tema claro";
    }
})

function pesquisarCatalogo() {
    const termoPesquisa = campoPesquisa.value.toLowerCase();

    resultadosPesquisa = catalogoPokemon.filter((pokemon) =>
        pokemon.name.includes(termoPesquisa)
    );

    mensagemNenhumEncontrado.hidden = resultadosPesquisa.length !== 0;
}

async function buscarListaPorTipo(tipo) {
    const resposta = await buscarPokemonPorTipo(tipo)

    return resposta.pokemon;
}

async function buscarPokemonPorTipos() {
    if (filtrosSelecionados.length === 0) {
        return catalogoPokemon;
    }

    if (filtrosSelecionados.length === 1) {
        return buscarListaPorTipo(filtrosSelecionados[0]);
    }

    const listas = await Promise.all(
        filtrosSelecionados.map((tipo) => buscarListaPorTipo(tipo))
    );

    const pokemonEmComum = listas[0].filter((item) =>
        listas.every((lista) =>
            lista.some((pokemon) =>
                pokemon.pokemon.name === item.pokemon.name
            )
        )
    );

    return pokemonEmComum;
}

async function atualizarBuscaPorTipo() {
    try {
        mensagemErro.hidden = true;
        resultadosTipo = await buscarPokemonPorTipos();

        listaCompletaPokemon = [];
        detalhesPendentes = [];
        pokemonFalhados = [];
        pokemonFiltrados = [];
        offsetCatalogo = 0;
        listaPokemon.innerHTML = "";

        await carregarDetalhesCatalogo();
    } catch (erro) {
        mensagemErro.textContent = "Não foi possível aplicar o filtro. Verifique sua conexão e tente novamente.";
        mensagemErro.hidden = false;

        console.error("Erro ao buscar Pokémon por tipo:", erro.message);
    }
}

function obterFavoritosPendentes() {
    const idsCarregados = listaCompletaPokemon.map(pokemon => pokemon.id);

    return listaFavoritos.filter(id => !idsCarregados.includes(id));
}

async function carregarMaisFavoritos() {
    mensagemCarregamento.hidden = false;
    mensagemAviso.hidden = true;
    botaoCarregarMais.disabled = true;

    const favoritosPendentes = obterFavoritosPendentes().slice(0, 20);

    const promessas = favoritosPendentes.map((id) =>
        buscarDetalhesPokemon(`https://pokeapi.co/api/v2/pokemon/${id}`)
    );

    const resultados = await Promise.allSettled(promessas);

    let houveFalha = false;

    resultados.forEach((resultado) => {
        if (resultado.status === "fulfilled") {
            listaCompletaPokemon.push(resultado.value);
        } else {
            houveFalha = true;
            console.error(resultado.reason.message);
        }
    });

    aplicarFiltros();

    if (houveFalha) {
        mensagemAviso.textContent = "Alguns favoritos não puderam ser carregados. Verifique sua conexão.";
        mensagemAviso.hidden = false;
    }

    botaoCarregarMais.disabled = obterFavoritosPendentes().length === 0;
    mensagemCarregamento.hidden = true;
}

async function carregarDetalhesCatalogo() {
    let houveFalha = false;

    mensagemCarregamento.hidden = false;
    mensagemAviso.hidden = true;
    botaoCarregarMais.disabled = true;

    const listaAtual = filtrosSelecionados.length > 0
    ? resultadosTipo
    : resultadosPesquisa;

    if (pokemonFalhados.length > 0) {
        const falhadosParaTentar = [...pokemonFalhados];
        pokemonFalhados = [];

        const promessas = falhadosParaTentar.map((pokemon) =>
            buscarDetalhesPokemon(pokemon.url || pokemon.pokemon.url)
        );

        const resultadosNovos = await Promise.allSettled(promessas);

        resultadosNovos.forEach((resultado, indice) => {
            if (resultado.status === "fulfilled") {
                detalhesPendentes.push(resultado.value);
            } else {
                houveFalha = true;
                pokemonFalhados.push(falhadosParaTentar[indice]);
            }
        });

        if (houveFalha) {
            mensagemAviso.textContent = "Alguns Pokémon não puderam ser carregados. Verifique sua conexão.";
            mensagemAviso.hidden = false;
        }
    }

    const quantidadeAlvo = pokemonFiltrados.length + 20;

    while (
        pokemonFiltrados.length < quantidadeAlvo &&
        (detalhesPendentes.length > 0 || (offsetCatalogo < listaAtual.length && !houveFalha))
    ) {
        if (detalhesPendentes.length === 0) {
            const proximoLote = listaAtual.slice(
                offsetCatalogo,
                offsetCatalogo + 20
            );

            const promessas = proximoLote.map((pokemon) =>
                buscarDetalhesPokemon(pokemon.url || pokemon.pokemon.url)
            );

            const resultados = await Promise.allSettled(promessas);

            resultados.forEach((resultado) => {
                if (resultado.status === "fulfilled") {
                    detalhesPendentes.push(resultado.value);
                } else {
                    houveFalha = true;
                    pokemonFalhados.push(proximoLote[resultados.indexOf(resultado)])
                    console.error(resultado.reason.message);
                }
            });

            if (houveFalha) {
                mensagemAviso.textContent = "Alguns Pokémon não puderam ser carregados. Verifique sua conexão.";
                mensagemAviso.hidden = false;
                botaoCarregarMais.disabled = false;
            }

            offsetCatalogo += proximoLote.length;
        }

        while (
            detalhesPendentes.length > 0 &&
            pokemonFiltrados.length < quantidadeAlvo
        ) {
            const proximoPokemon = detalhesPendentes.shift();

            if (!listaCompletaPokemon.some(pokemon => pokemon.id === proximoPokemon.id)) {
                listaCompletaPokemon.push(proximoPokemon);
            }

            aplicarFiltros();
        }
    }

    const temPokemonPendente = detalhesPendentes.some((pokemon) => {
        const correspondeNome = pokemon.name.toLowerCase()
            .includes(campoPesquisa.value.toLowerCase());

        const tiposPokemon = pokemon.types.map(tipo => tipo.type.name);

        const correspondeTipo = filtrosSelecionados.length === 0 ||
            (tiposPokemon.length === filtrosSelecionados.length &&
            tiposPokemon.every(tipo => filtrosSelecionados.includes(tipo)));

        const correspondeFavorito = !mostrarFavoritos ||
            listaFavoritos.includes(pokemon.id);

        return correspondeNome && correspondeTipo && correspondeFavorito;
    });

    botaoCarregarMais.disabled = !temPokemonPendente && offsetCatalogo >= listaAtual.length && pokemonFalhados.length === 0;

    mensagemCarregamento.hidden = true;
}

async function carregarCatalogoPokemon() {
    try {
        const resposta = await buscarCatalogoPokemon();
        catalogoPokemon = resposta.results;

        console.log(`Catálogo carregado: ${catalogoPokemon.length} Pokémon`);
    } catch (erro) {
        mensagemErro.textContent = "Não foi possível carregar o catálogo. Verifique sua conexão e tente novamente.";
        mensagemErro.hidden = false;

        console.error("Erro ao carregar catálogo:", erro.message);
        return false;
    }

    return true;
}

const campoPesquisa = document.querySelector("#pesquisa");
const filtrosTipo = document.querySelectorAll('#secao-filtros input[type="checkbox"]');
let filtrosSelecionados = [];
let pokemonFiltrados = [];

function aplicarFiltros() {
    const termoPesquisa = campoPesquisa.value.toLowerCase();
    pokemonFiltrados = listaCompletaPokemon.filter((pokemon) => {
        const correspondeNome = pokemon.name.toLowerCase().includes(termoPesquisa) 
        const tiposPokemon = pokemon.types.map(tipo => tipo.type.name);
        const correspondeTipo = filtrosSelecionados.length === 0 ||
            (tiposPokemon.length === filtrosSelecionados.length &&
            tiposPokemon.every(tipo => filtrosSelecionados.includes(tipo)));
        const correspondeFavorito = !mostrarFavoritos ||
            listaFavoritos.includes(pokemon.id);
        return correspondeNome && correspondeTipo && correspondeFavorito;
    })
    pokemonFiltrados.sort((a, b) => a.id - b.id);

    listaPokemon.innerHTML = "";

    for (const pokemon of pokemonFiltrados) {
        const card = criarCard(pokemon);
        listaPokemon.appendChild(card);
        if (listaFavoritos.includes(pokemon.id)) {
            const botaoFavorito = card.querySelector(".botao-favorito");
            botaoFavorito.textContent = "★";
            botaoFavorito.ariaLabel = "Remover dos favoritos"
            botaoFavorito.ariaPressed = "true";
        }
    }

    mensagemNenhumEncontrado.hidden = pokemonFiltrados.length !== 0;

}

filtrosTipo.forEach((filtro) => {
    filtro.addEventListener("change", () => {
        if (filtro.checked) {
            filtrosSelecionados.push(filtro.value);
        } else {
            filtrosSelecionados = filtrosSelecionados.filter(tipo => tipo !== filtro.value);
        }

        atualizarBuscaPorTipo();
    })
})
    
campoPesquisa.addEventListener("input", () => {
    clearTimeout(temporizadorPesquisa);

    temporizadorPesquisa = setTimeout(async () => {
        listaCompletaPokemon = [];
        detalhesPendentes = [];
        pokemonFalhados = [];
        offsetCatalogo = 0;
        pokemonFiltrados = [];

        pesquisarCatalogo();
        listaPokemon.innerHTML = "";

        await carregarDetalhesCatalogo();
    }, 300);
});

botaoCarregarMais.addEventListener("click", () => {
    if (mostrarFavoritos) {
        carregarMaisFavoritos();
    } else {
        carregarDetalhesCatalogo();
    }
})

const pokemonModal = document.querySelector("#modal-pokemon");
const botaoFecharModal = document.querySelector("#btn-fechar-modal");

botaoFecharModal.addEventListener("click", () => {
    pokemonModal.close();
})

pokemonModal.addEventListener("click", (event) => {
    if (event.target === pokemonModal) {
        pokemonModal.close();
    }
})

listaPokemon.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
        if (event.target.closest(".botao-favorito")) return;

        event.preventDefault();

        const pokemonCard = event.target.closest(".pokemon-card");
        if (!pokemonCard) return;
        const idPokemon = Number(pokemonCard.dataset.id);
        const pokemonSelecionado = listaCompletaPokemon.find(pokemon => pokemon.id === idPokemon);

        atualizarModal(pokemonSelecionado);
        pokemonModal.showModal();
    }
})

listaPokemon.addEventListener("click", (event) => {
    if (event.target.classList.contains("botao-favorito")) {
        const idPokemon = Number(event.target.dataset.id);
        if (!listaFavoritos.includes(idPokemon)) {
            listaFavoritos.push(idPokemon);
            event.target.textContent = "★"
            event.target.ariaLabel = "Remover dos favoritos"
            event.target.ariaPressed = "true";
        } else {
            const indiceFavorito = listaFavoritos.indexOf(idPokemon);
            listaFavoritos.splice(indiceFavorito, 1);
            event.target.textContent = "☆"
            event.target.ariaLabel = "Adicionar aos favoritos"
        }
        localStorage.setItem("favoritos", JSON.stringify(listaFavoritos));
        aplicarFiltros();
    } else if (event.target.closest(".pokemon-card")) {
        const pokemonCard = event.target.closest(".pokemon-card");
        const idPokemon = Number(pokemonCard.dataset.id);
        const pokemonSelecionado = listaCompletaPokemon.find(
            pokemon => pokemon.id === idPokemon);
        atualizarModal(pokemonSelecionado);
        pokemonModal.showModal();
    }
})

const botaoFavoritos = document.querySelector("#btn-favoritos");

botaoFavoritos.addEventListener("click", () => {
    mostrarFavoritos = !mostrarFavoritos;
    aplicarFiltros();

    document.querySelector("#secao-catalogo h2").textContent = mostrarFavoritos ? "Meus Pokémon Favoritos" : "Catálogo de Pokémon";
    botaoFavoritos.ariaLabel = mostrarFavoritos ? "Sair de favoritos" : "Mostrar favoritos";
    botaoFavoritos.style.backgroundColor = mostrarFavoritos ? "#36b669e7" : "#252525"

    if (!mostrarFavoritos) {
        botaoCarregarMais.disabled = false;
    }
})

const modalFiltros = document.querySelector("#modal-filtros");
const btnAbrirFiltros = document.querySelector("#btn-abrir-filtros");
const btnFecharFiltros = document.querySelector("#btn-fechar-filtros");
const btnLimparFiltros = document.querySelector("#btn-limpar-filtros");

btnAbrirFiltros.addEventListener("click", () => {
    modalFiltros.showModal();
})

btnFecharFiltros.addEventListener("click", () => {
    modalFiltros.close();
})

modalFiltros.addEventListener("click", (event) => {
    if (event.target === modalFiltros) {
        modalFiltros.close();
    }
})

btnLimparFiltros.addEventListener("click", () => {
    filtrosTipo.forEach((filtro) => {
        filtro.checked = false;
    });

    filtrosSelecionados = [];
    atualizarBuscaPorTipo();
});

async function iniciarPokedex() {
    mensagemCarregamento.hidden = false;
    const carregouCatalogo = await carregarCatalogoPokemon();

    if (!carregouCatalogo) {
        mensagemCarregamento.hidden = true;
        return;
    }

    pesquisarCatalogo();
    await carregarDetalhesCatalogo();
}

iniciarPokedex();
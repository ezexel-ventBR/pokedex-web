import { buscarPokemon, buscarDetalhesPokemon } from "./api.js";
import { criarCard, atualizarModal } from "./ui.js";

const listaPokemon = document.querySelector(".pokemon-list");
const mensagemCarregamento = document.querySelector("#mensagem-carregamento")
const mensagemErro = document.querySelector("#mensagem-erro");
let listaCompletaPokemon = [];
let offset = 0;
let listaFavoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
let mostrarFavoritos = false;

async function carregarPokemon() {
    try {
        mensagemErro.hidden = true;
        mensagemCarregamento.hidden = false;
        const resposta = await buscarPokemon(offset);
        const resultado = resposta.results;

        for (const pokemon of resultado) {
            try{
                const detalhes = await buscarDetalhesPokemon(pokemon.url);
    
                listaCompletaPokemon.push(detalhes);
            } catch (erro) {
                console.error(erro.message);
            }
        }

        aplicarFiltros()
        offset += 20;

        return resultado;
    } catch (erro) {
        mensagemErro.textContent = "Não foi possível carregar os Pokémon. Tente novamente.";
        mensagemErro.hidden = false;
        console.error(erro.message);
    } finally {
        mensagemCarregamento.hidden = true;
    };
}

carregarPokemon();

const campoPesquisa = document.querySelector("#pesquisa");
const filtrosTipo = document.querySelectorAll('#secao-filtros input[type="checkbox"]');
let filtrosSelecionados = [];
let pokemonFiltrados = [];

function aplicarFiltros() {
    const termoPesquisa = campoPesquisa.value.toLowerCase();
    pokemonFiltrados = listaCompletaPokemon.filter((pokemon) => {
        const correspondeNome = pokemon.name.toLowerCase().includes(termoPesquisa) 
        const correspondeTipo = filtrosSelecionados.length === 0 ||
            pokemon.types.some((tipo) => {
                return filtrosSelecionados.includes(tipo.type.name);
            });
        const correspondeFavorito = !mostrarFavoritos ||
            listaFavoritos.includes(pokemon.id);
        return correspondeNome && correspondeTipo && correspondeFavorito;
    })

    listaPokemon.innerHTML = "";

    for (const pokemon of pokemonFiltrados) {
        const card = criarCard(pokemon);
        listaPokemon.appendChild(card);
        if (listaFavoritos.includes(pokemon.id)) {
            const botaoFavorito = card.querySelector(".botao-favorito");
            botaoFavorito.textContent = "★";
        }
    }

}

filtrosTipo.forEach((filtro) => {
    filtro.addEventListener("change", () => {
        if (filtro.checked) {
            filtrosSelecionados.push(filtro.value);
        } else {
            filtrosSelecionados = filtrosSelecionados.filter(tipo => tipo !== filtro.value);
        }

        aplicarFiltros();
    })
})
    
campoPesquisa.addEventListener("input", () => {
    aplicarFiltros();     
})

const botaoCarregarMais = document.querySelector("#btn-carregar-mais");

botaoCarregarMais.addEventListener("click", carregarPokemon)

const pokemonModal = document.querySelector("#modal-pokemon");
const botaoFecharModal = document.querySelector("#btn-fechar-modal");

botaoFecharModal.addEventListener("click", () => {
    pokemonModal.close();
})

listaPokemon.addEventListener("click", (event) => {
    if (event.target.classList.contains("botao-favorito")) {
        const idPokemon = Number(event.target.dataset.id);
        if (!listaFavoritos.includes(idPokemon)) {
            listaFavoritos.push(idPokemon);
            event.target.textContent = "★"
        } else {
            const indiceFavorito = listaFavoritos.indexOf(idPokemon);
            listaFavoritos.splice(indiceFavorito, 1);
            event.target.textContent = "☆"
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
})
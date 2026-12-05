const imagemModal = document.querySelector(".imagem-modal");

const traducoesTipos = {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    electric: "Elétrico",
    grass: "Grama",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Veneno",
    ground: "Terra",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada"
};

const traducoesStats = {
    hp: "Vida",
    attack: "Ataque",
    defense: "Defesa",
    "special-attack": "Ataque Especial",
    "special-defense": "Defesa Especial",
    speed: "Velocidade"
}

function capitalizePokemon(nome) {
    return nome
        .split("-")
        .map(parte =>
            parte.charAt(0).toUpperCase() +
            parte.slice(1))
        .join("-")
}

export function criarCard(pokemon) {
    const card = document.createElement("div");
    const titulo = document.createElement("h3");
    const imagem = document.createElement("img");
    const artwork = pokemon.sprites?.other?.["official-artwork"]?.front_default;
    const identificador = document.createElement("p");
    const containerTipos = document.createElement("div")
    const botaoFavorito = document.createElement("button");
    const tipos = pokemon.types;

    tipos.forEach((tipoPokemon) => {
        const tipo = document.createElement("span");
        tipo.classList.add("tipo-pokemon");
        tipo.classList.add(tipoPokemon.type.name);
        tipo.textContent = traducoesTipos[tipoPokemon.type.name];
        containerTipos.appendChild(tipo);
    });

    if (artwork) {imagem.src = artwork; imagem.alt = `Imagem do Pokémon ${capitalizePokemon(pokemon.name)}`;} else {imagem.alt = "Imagem indisponível"}
    imagem.addEventListener("error", () => {imagem.alt = "Imagem indisponível";});
    imagem.loading = "lazy";
    titulo.textContent = capitalizePokemon(pokemon.name);
    identificador.textContent = `#${String(pokemon.id).padStart(3, "0")}`;
    botaoFavorito.textContent = "☆";
    botaoFavorito.dataset.id = pokemon.id;
    botaoFavorito.classList.add("botao-favorito");
    botaoFavorito.type = "button"
    botaoFavorito.ariaLabel = "Adicionar aos favoritos"
    botaoFavorito.ariaPressed = "false";

    card.classList.add("pokemon-card");
    card.dataset.id = pokemon.id;
    card.tabIndex = "0";
    card.appendChild(botaoFavorito);
    card.appendChild(imagem);
    card.appendChild(titulo);
    card.appendChild(identificador);
    card.appendChild(containerTipos);

    return card;
}

export function atualizarModal(pokemon) {
    const tituloModal = document.querySelector(".titulo-modal");
    const pesoModal = document.querySelector(".peso-modal");
    const alturaModal = document.querySelector(".altura-modal");
    const habilidadesModal = document.querySelector(".habilidades-modal");
    const statsModal = document.querySelector(".stats-modal");
    const tiposModal = document.querySelector(".tipos-modal");
    const artwork = pokemon.sprites?.other?.["official-artwork"]?.front_default;
    const pesoPokemon = pokemon.weight;
    const alturaPokemon = pokemon.height;
    const habilidadesPokemon = pokemon.abilities;
    const statsPokemon = pokemon.stats;
    const tiposPokemon = pokemon.types;

    habilidadesModal.innerHTML = "";
    statsModal.innerHTML = "";
    tiposModal.innerHTML = "";

    habilidadesPokemon.forEach((habilidadePokemon) => {
        const habilidade = document.createElement("p");
        habilidade.textContent = habilidadePokemon.ability.name;
        habilidadesModal.appendChild(habilidade);
    })

    statsPokemon.forEach((statPokemon) => {
        const stat = document.createElement("div");
        const statNomeValor = document.createElement("span");
        const statVazio = document.createElement("div");
        const statPreenchido = document.createElement("div");
        const statPorcentagem = Math.min((statPokemon.base_stat / 255)*100, 100);

        stat.classList.add("stat-item");
        statNomeValor.classList.add("stat-info");
        statVazio.classList.add("stat-barra");
        statPreenchido.classList.add("stat-preenchimento");

        statNomeValor.textContent = `${traducoesStats[statPokemon.stat.name]} — ${statPokemon.base_stat}`;
        statPreenchido.style.width = `${statPorcentagem}%`;

        statVazio.appendChild(statPreenchido);
        stat.appendChild(statNomeValor);
        stat.appendChild(statVazio);

        statsModal.appendChild(stat);
    })

    tiposPokemon.forEach((tipoPokemon) => {
        const tipo = document.createElement("span");
        tipo.classList.add("tipo-pokemon");
        tipo.classList.add(tipoPokemon.type.name);
        tipo.textContent = traducoesTipos[tipoPokemon.type.name];
        tiposModal.appendChild(tipo);
    });

    tituloModal.textContent = capitalizePokemon(pokemon.name);
    if (artwork) {imagemModal.src = artwork; imagemModal.alt = `Imagem do Pokémon ${capitalizePokemon(pokemon.name)}`;} else {imagemModal.alt = "Imagem indisponível"}
    imagemModal.loading = "lazy";
    pesoModal.textContent = `Peso: ${pesoPokemon/10} kg`;
    alturaModal.textContent = `Altura: ${alturaPokemon/10} m`;
}

imagemModal.addEventListener("error", () => {
    imagemModal.alt = "Imagem indisponível";
});
export async function buscarDetalhesPokemon(url) {
    const detalhes = await fetch(url);
    if (!detalhes.ok) {
        throw new Error(`Erro ${detalhes.status} - Não foi possível buscar os detalhes dos Pokémon`)
    }
    const detalhesPokemon = await detalhes.json();
    return detalhesPokemon;
}

export async function buscarCatalogoPokemon() {
    const resposta = await fetch("https://pokeapi.co/api/v2/pokemon?limit=100000");

    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} - Não foi possível buscar o catálogo de Pokémon`);
    }

    const dados = await resposta.json();
    return dados;
}

export async function buscarPokemonPorTipo(tipo) {
    const resposta = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);

    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} - Não foi possível buscar os Pokémon deste tipo`);
    }

    const dados = await resposta.json();
    return dados;
}
export async function buscarPokemon(o) {
    const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=20&offset=${o}`);
    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} - Não foi possível buscar os Pokémon`)
    }
    const dados = await resposta.json();

    return dados
}

export async function buscarDetalhesPokemon(url) {
    const detalhes = await fetch(url);
    if (!detalhes.ok) {
        throw new Error(`Erro ${detalhes.status} - Não foi possível buscar os detalhes dos Pokémon`)
    }
    const detalhesPokemon = await detalhes.json();
    return detalhesPokemon;
}
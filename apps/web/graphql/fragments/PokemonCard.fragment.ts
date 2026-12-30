import { gql } from "@apollo/client";

export const POKEMON_CARD_FRAGMENT = gql`
  # LSP demo target: find-refs — place cursor on PokemonCard and press Shift+F12 to see all usages
  fragment PokemonCard on Pokemon {
    id
    name
    pokedexNumber
    types
    baseStats {
      hp
      attack
      defense
      speed
    }
  }
`;

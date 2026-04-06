import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface PokeAPIResponse {
  count: number;
  results: Array<{
    name: string;
    url: string;
  }>;
}

interface PokeAPIPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string;
  };
}

@Injectable()
export class PokeapiService {
  private readonly POKEAPI_URL = 'https://pokeapi.co/api/v2';

  constructor(private readonly configService: ConfigService) {}

  async getPokemons(): Promise<
    Array<{
      pokeapiId: number;
      name: string;
      height: number;
      weight: number;
      imageUrl: string;
    }>
  > {
    const limit = this.configService.getOrThrow<number>('POKEAPI_LIMIT');

    try {
      const response = await fetch(
        `${this.POKEAPI_URL}/pokemon?limit=${limit}`,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const data: PokeAPIResponse = await response.json();

      const pokemons = await Promise.all(
        data.results.map(async (pokemon) => {
          const detailResponse = await fetch(pokemon.url);
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          const detail: PokeAPIPokemon = await detailResponse.json();

          return {
            pokeapiId: detail.id,
            name: detail.name,
            height: detail.height / 10, // Convert decimeters to meters
            weight: detail.weight / 10, // Convert hectograms to kilograms
            imageUrl: detail.sprites.front_default || '',
          };
        }),
      );

      return pokemons;
    } catch {
      return [];
    }
  }
}

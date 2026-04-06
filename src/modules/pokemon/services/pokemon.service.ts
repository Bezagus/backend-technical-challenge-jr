import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PokeapiService } from './pokeapi.service';
import { ErrorService } from '../../../common/services/error.service';
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  APP_CONSTANTS,
} from '../../../constants';
import { Pokemon } from '../../../database/entities';
import { RedisService } from '../../../modules/redis/redis.service';
import { CreatePokemonDto } from '../dto/CreatePokemon.dto';

@Injectable()
export class PokemonService {
  constructor(
    @InjectRepository(Pokemon)
    private readonly pokemonRepository: Repository<Pokemon>,
    private readonly redisService: RedisService,
    private readonly pokeapiService: PokeapiService,
    private readonly errorService: ErrorService,
  ) {}

  async getAllPokemons() {
    // Try to get from cache first
    const cachedPokemons = await this.redisService.get<
      (
        | Pokemon
        | {
            pokeapiId: number;
            name: string;
            height: number;
            weight: number;
            imageUrl: string;
          }
      )[]
    >(APP_CONSTANTS.CACHE_KEYS.POKEMONS_LIST);
    if (cachedPokemons) {
      return this.buildPokemonResponse(
        cachedPokemons,
        APP_CONSTANTS.CACHE_SOURCES.CACHE,
      );
    }

    // Get from PokeAPI and local database
    const [pokeapiPokemons, localPokemons] = await Promise.all([
      this.pokeapiService.getPokemons(),
      this.pokemonRepository.find(),
    ]);

    // Combine both sources (prioritize local database by ID)
    const combinedPokemons = this.combinePokemons(
      pokeapiPokemons,
      localPokemons,
    );

    // Cache the result
    await this.redisService.set(
      APP_CONSTANTS.CACHE_KEYS.POKEMONS_LIST,
      combinedPokemons,
      APP_CONSTANTS.CACHE_TTL.POKEMONS,
    );

    return this.buildPokemonResponse(
      combinedPokemons,
      APP_CONSTANTS.CACHE_SOURCES.DATABASE,
    );
  }

  async createPokemon(createPokemonDto: CreatePokemonDto) {
    // Check if pokemon already exists
    const existingPokemon = await this.pokemonRepository.findOne({
      where: { name: createPokemonDto.name },
    });

    if (existingPokemon) {
      this.errorService.conflict(ERROR_MESSAGES.POKEMON_ALREADY_EXISTS);
    }

    // Create new pokemon
    const pokemon = this.pokemonRepository.create(createPokemonDto);
    const savedPokemon = await this.pokemonRepository.save(pokemon);

    // Invalidate cache
    await this.invalidateCache();

    return {
      message: SUCCESS_MESSAGES.POKEMON_CREATED,
      data: savedPokemon,
    };
  }

  async getPokemonByIdentifier(identifier: string) {
    // Try to find by pokeapiId first (if it's a number)
    const pokeapiId = parseInt(identifier, 10);
    if (!isNaN(pokeapiId)) {
      const pokemon = await this.pokemonRepository.findOne({
        where: { pokeapiId },
      });
      if (pokemon) return pokemon;
    }

    // Try to find by name
    const pokemon = await this.pokemonRepository.findOne({
      where: { name: identifier.toLowerCase() },
    });

    if (!pokemon) {
      this.errorService.notFound(ERROR_MESSAGES.POKEMON_NOT_FOUND);
    }

    return pokemon;
  }

  async updatePokemon(
    identifier: string,
    updatePokemonDto: Partial<CreatePokemonDto>,
  ) {
    const pokemon = await this.getPokemonByIdentifier(identifier);

    Object.assign(pokemon, updatePokemonDto);
    const updatedPokemon = await this.pokemonRepository.save(pokemon);

    // Invalidate cache
    await this.invalidateCache();

    return {
      message: SUCCESS_MESSAGES.POKEMON_UPDATED,
      data: updatedPokemon,
    };
  }

  async deletePokemon(identifier: string) {
    const pokemon = await this.getPokemonByIdentifier(identifier);

    await this.pokemonRepository.remove(pokemon);

    // Invalidate cache
    await this.invalidateCache();

    return {
      message: SUCCESS_MESSAGES.POKEMON_DELETED,
    };
  }

  private combinePokemons(
    pokeapiPokemons: Array<{
      pokeapiId: number;
      name: string;
      height: number;
      weight: number;
      imageUrl: string;
    }>,
    localPokemons: Pokemon[],
  ) {
    // Create a map of local pokemons by pokeapiId for quick lookup
    const localPokemonMap = new Map(localPokemons.map((p) => [p.pokeapiId, p]));

    // Combine: use local version if exists, otherwise use PokeAPI version
    const combined = pokeapiPokemons.map((apiPokemon) => {
      const localPokemon = localPokemonMap.get(apiPokemon.pokeapiId);
      return localPokemon || apiPokemon;
    });

    // Add local pokemons that don't exist in PokeAPI
    const apiIds = new Set(pokeapiPokemons.map((p) => p.pokeapiId));
    const localOnlyPokemons = localPokemons.filter(
      (p) => !apiIds.has(p.pokeapiId),
    );

    return [...combined, ...localOnlyPokemons];
  }

  private buildPokemonResponse(
    data: (
      | Pokemon
      | {
          pokeapiId: number;
          name: string;
          height: number;
          weight: number;
          imageUrl: string;
        }
    )[],
    source: 'cache' | 'database',
  ) {
    return {
      data,
      metadata: {
        total: data.length,
        source,
        timestamp: new Date().toISOString(),
      },
    };
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.del(APP_CONSTANTS.CACHE_KEYS.POKEMONS_LIST);
  }
}

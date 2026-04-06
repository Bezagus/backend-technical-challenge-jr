import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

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
    private readonly errorService: ErrorService,
  ) {}

  async getAllPokemons() {
    // Try to get from cache first
    const cachedPokemons = await this.redisService.get<Pokemon[]>(
      APP_CONSTANTS.CACHE_KEYS.POKEMONS_LIST,
    );
    if (cachedPokemons) {
      return this.buildPokemonResponse(
        cachedPokemons,
        APP_CONSTANTS.CACHE_SOURCES.CACHE,
      );
    }

    // If not in cache, get from database
    const pokemons = await this.pokemonRepository.find();

    // Cache the result
    await this.redisService.set(
      APP_CONSTANTS.CACHE_KEYS.POKEMONS_LIST,
      pokemons,
      APP_CONSTANTS.CACHE_TTL.POKEMONS,
    );

    return this.buildPokemonResponse(
      pokemons,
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

  async getPokemonById(id: string) {
    const pokemon = await this.pokemonRepository.findOne({ where: { id } });

    if (!pokemon) {
      this.errorService.notFound(ERROR_MESSAGES.POKEMON_NOT_FOUND);
    }

    return pokemon;
  }

  async updatePokemon(id: string, updatePokemonDto: Partial<CreatePokemonDto>) {
    const pokemon = await this.getPokemonById(id);

    Object.assign(pokemon, updatePokemonDto);
    const updatedPokemon = await this.pokemonRepository.save(pokemon);

    // Invalidate cache
    await this.invalidateCache();

    return {
      message: SUCCESS_MESSAGES.POKEMON_UPDATED,
      data: updatedPokemon,
    };
  }

  async deletePokemon(id: string) {
    const pokemon = await this.getPokemonById(id);

    await this.pokemonRepository.remove(pokemon);

    // Invalidate cache
    await this.invalidateCache();

    return {
      message: SUCCESS_MESSAGES.POKEMON_DELETED,
    };
  }

  private buildPokemonResponse(data: Pokemon[], source: 'cache' | 'database') {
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

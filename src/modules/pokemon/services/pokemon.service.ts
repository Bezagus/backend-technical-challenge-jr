import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ErrorService } from '../../../common/services/error.service';
import { Pokemon } from '../../../database/entities';
import { RedisService } from '../../../modules/redis/redis.service';
import { CreatePokemonDto } from '../dto/CreatePokemon.dto';

@Injectable()
export class PokemonService {
  private readonly CACHE_KEY = 'pokemons_list';
  private readonly CACHE_TTL = 5 * 60; // 5 minutes in seconds

  constructor(
    @InjectRepository(Pokemon)
    private readonly pokemonRepository: Repository<Pokemon>,
    private readonly redisService: RedisService,
    private readonly errorService: ErrorService,
  ) {}

  async getAllPokemons() {
    // Try to get from cache first
    const cachedPokemons = await this.redisService.get<Pokemon[]>(
      this.CACHE_KEY,
    );
    if (cachedPokemons) {
      return {
        data: cachedPokemons,
        metadata: {
          total: cachedPokemons.length,
          source: 'cache',
          timestamp: new Date().toISOString(),
        },
      };
    }

    // If not in cache, get from database
    const pokemons = await this.pokemonRepository.find();

    // Cache the result
    await this.redisService.set(this.CACHE_KEY, pokemons, this.CACHE_TTL);

    return {
      data: pokemons,
      metadata: {
        total: pokemons.length,
        source: 'database',
        timestamp: new Date().toISOString(),
      },
    };
  }

  async createPokemon(createPokemonDto: CreatePokemonDto) {
    // Check if pokemon already exists
    const existingPokemon = await this.pokemonRepository.findOne({
      where: { name: createPokemonDto.name },
    });

    if (existingPokemon) {
      this.errorService.conflict('Pokemon already exists');
    }

    // Create new pokemon
    const pokemon = this.pokemonRepository.create(createPokemonDto);
    const savedPokemon = await this.pokemonRepository.save(pokemon);

    // Invalidate cache
    await this.redisService.del(this.CACHE_KEY);

    return {
      message: 'Pokemon created successfully',
      data: savedPokemon,
    };
  }

  async getPokemonById(id: string) {
    const pokemon = await this.pokemonRepository.findOne({ where: { id } });

    if (!pokemon) {
      this.errorService.notFound('Pokemon not found');
    }

    return pokemon;
  }

  async updatePokemon(id: string, updatePokemonDto: Partial<CreatePokemonDto>) {
    const pokemon = await this.getPokemonById(id);

    if (!pokemon) {
      this.errorService.notFound('Pokemon not found');
    }

    Object.assign(pokemon, updatePokemonDto);
    const updatedPokemon = await this.pokemonRepository.save(pokemon);

    // Invalidate cache
    await this.redisService.del(this.CACHE_KEY);

    return {
      message: 'Pokemon updated successfully',
      data: updatedPokemon,
    };
  }

  async deletePokemon(id: string) {
    const pokemon = await this.getPokemonById(id);

    if (!pokemon) {
      this.errorService.notFound('Pokemon not found');
    }

    await this.pokemonRepository.remove(pokemon);

    // Invalidate cache
    await this.redisService.del(this.CACHE_KEY);

    return {
      message: 'Pokemon deleted successfully',
    };
  }
}

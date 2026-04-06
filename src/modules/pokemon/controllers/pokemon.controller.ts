import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreatePokemonDto } from '../dto/CreatePokemon.dto';
import { PokemonResponseDto } from '../dto/PokemonResponse.dto';
import { PokemonService } from '../services/pokemon.service';

@ApiTags('Pokemon')
@Controller('pokemon')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Get()
  @ApiOperation({ summary: 'Get all pokemons (cached)' })
  @ApiResponse({
    status: 200,
    description: 'List of pokemons with cache metadata',
    schema: {
      example: {
        data: [
          {
            id: 'uuid',
            name: 'pikachu',
            type: 'electric',
            height: 0.4,
            weight: 6.0,
            imageUrl: 'https://...',
            pokeapiId: 25,
          },
        ],
        metadata: {
          total: 1,
          source: 'cache',
          timestamp: '2026-04-06T09:16:11.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getAllPokemons() {
    return this.pokemonService.getAllPokemons();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new pokemon' })
  @ApiResponse({
    status: 201,
    description: 'Pokemon created successfully',
    schema: {
      example: {
        message: 'Pokemon created successfully',
        data: {
          id: 'uuid',
          name: 'pikachu',
          type: 'electric',
          height: 0.4,
          weight: 6.0,
          imageUrl: 'https://...',
          pokeapiId: 25,
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Pokemon already exists' })
  createPokemon(@Body() createPokemonDto: CreatePokemonDto) {
    return this.pokemonService.createPokemon(createPokemonDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pokemon by ID' })
  @ApiResponse({
    status: 200,
    description: 'Pokemon found',
    type: PokemonResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Pokemon not found' })
  getPokemonById(@Param('id') id: string) {
    return this.pokemonService.getPokemonById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a pokemon' })
  @ApiResponse({
    status: 200,
    description: 'Pokemon updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Pokemon not found' })
  updatePokemon(
    @Param('id') id: string,
    @Body() updatePokemonDto: Partial<CreatePokemonDto>,
  ) {
    return this.pokemonService.updatePokemon(id, updatePokemonDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a pokemon' })
  @ApiResponse({ status: 200, description: 'Pokemon deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Pokemon not found' })
  deletePokemon(@Param('id') id: string) {
    return this.pokemonService.deletePokemon(id);
  }
}

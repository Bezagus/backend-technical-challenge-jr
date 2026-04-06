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
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreatePokemonDto } from '../dto/CreatePokemon.dto';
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

  @Put(':identifier')
  @ApiOperation({ summary: 'Update a pokemon by pokeapiId or name' })
  @ApiParam({
    name: 'identifier',
    description: 'Pokemon pokeapiId (number) or name (string)',
    example: '25',
  })
  @ApiBody({
    type: CreatePokemonDto,
    description: 'Fields to update (all optional)',
    examples: {
      updateName: {
        value: { name: 'pikachu-updated' },
        description: 'Update only the name',
      },
      updateType: {
        value: { type: 'electric' },
        description: 'Update only the type',
      },
      updateAll: {
        value: {
          name: 'pikachu',
          type: 'electric',
          height: 0.4,
          weight: 6.0,
          imageUrl: 'https://...',
          pokeapiId: 25,
        },
        description: 'Update all fields',
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Pokemon updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Pokemon not found' })
  updatePokemon(
    @Param('identifier') identifier: string,
    @Body() updatePokemonDto: Partial<CreatePokemonDto>,
  ) {
    return this.pokemonService.updatePokemon(identifier, updatePokemonDto);
  }

  @Delete(':identifier')
  @ApiOperation({ summary: 'Delete a pokemon by pokeapiId or name' })
  @ApiParam({
    name: 'identifier',
    description: 'Pokemon pokeapiId (number) or name (string)',
    example: '25',
  })
  @ApiResponse({ status: 200, description: 'Pokemon deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Pokemon not found' })
  deletePokemon(@Param('identifier') identifier: string) {
    return this.pokemonService.deletePokemon(identifier);
  }
}

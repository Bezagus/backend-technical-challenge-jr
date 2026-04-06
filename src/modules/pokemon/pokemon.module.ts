import { Module } from '@nestjs/common';

import { CommonModule } from '../../common/common.module';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { RedisModule } from '../redis/redis.module';
import { PokemonController } from './controllers/pokemon.controller';
import { PokeapiService } from './services/pokeapi.service';
import { PokemonService } from './services/pokemon.service';

@Module({
  imports: [DatabaseModule, RedisModule, CommonModule, AuthModule],
  controllers: [PokemonController],
  providers: [PokemonService, PokeapiService],
})
export class PokemonModule {}

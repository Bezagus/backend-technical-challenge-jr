import { ApiProperty } from '@nestjs/swagger';

export class PokemonResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'pikachu' })
  name: string;

  @ApiProperty({ example: 'electric' })
  type: string;

  @ApiProperty({ example: 0.4 })
  height: number;

  @ApiProperty({ example: 6.0 })
  weight: number;

  @ApiProperty({ example: 'https://raw.githubusercontent.com/...' })
  imageUrl: string;

  @ApiProperty({ example: 25 })
  pokeapiId: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsUrl } from 'class-validator';

export class CreatePokemonDto {
  @ApiProperty({ example: 'pikachu' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'electric' })
  @IsString()
  type: string;

  @ApiProperty({ example: 0.4 })
  @IsNumber()
  height: number;

  @ApiProperty({ example: 6.0 })
  @IsNumber()
  weight: number;

  @ApiProperty({
    example: 'https://raw.githubusercontent.com/...',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiProperty({ example: 25, required: false })
  @IsOptional()
  @IsNumber()
  pokeapiId?: number;
}

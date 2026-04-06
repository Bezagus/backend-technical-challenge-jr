import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixPokemonDataTypes1775477998617 implements MigrationInterface {
  name = 'FixPokemonDataTypes1775477998617';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "pokemons" DROP COLUMN "height"`);
    await queryRunner.query(
      `ALTER TABLE "pokemons" ADD "height" numeric(5,2) NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "pokemons" DROP COLUMN "weight"`);
    await queryRunner.query(
      `ALTER TABLE "pokemons" ADD "weight" numeric(5,2) NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "pokemons" DROP COLUMN "weight"`);
    await queryRunner.query(
      `ALTER TABLE "pokemons" ADD "weight" integer NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "pokemons" DROP COLUMN "height"`);
    await queryRunner.query(
      `ALTER TABLE "pokemons" ADD "height" integer NOT NULL`,
    );
  }
}

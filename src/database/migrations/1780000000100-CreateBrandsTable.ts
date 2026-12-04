import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBrandsTable1780000000100 implements MigrationInterface {
  name = 'CreateBrandsTable1780000000100';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE brands (
        id INT IDENTITY(1,1) NOT NULL,
        name NVARCHAR(100) NOT NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_brands_created_at DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_brands_updated_at DEFAULT SYSUTCDATETIME(),
        created_by NVARCHAR(50) NOT NULL,
        CONSTRAINT PK_brands PRIMARY KEY (id),
        CONSTRAINT UQ_brands_name UNIQUE (name)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE brands');
  }
}

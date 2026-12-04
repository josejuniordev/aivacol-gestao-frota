import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateModelsTable1780000000200 implements MigrationInterface {
  name = 'CreateModelsTable1780000000200';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE models (
        id INT IDENTITY(1,1) NOT NULL,
        name NVARCHAR(100) NOT NULL,
        brand_id INT NOT NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_models_created_at DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_models_updated_at DEFAULT SYSUTCDATETIME(),
        created_by NVARCHAR(50) NOT NULL,
        CONSTRAINT PK_models PRIMARY KEY (id),
        CONSTRAINT UQ_models_brand_name UNIQUE (brand_id, name),
        CONSTRAINT FK_models_brand FOREIGN KEY (brand_id) REFERENCES brands (id)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE models');
  }
}

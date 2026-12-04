import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateVehiclesTable1780000000300 implements MigrationInterface {
  name = 'CreateVehiclesTable1780000000300';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE vehicles (
        id INT IDENTITY(1,1) NOT NULL,
        license_plate VARCHAR(7) NOT NULL,
        chassis VARCHAR(17) NOT NULL,
        renavam VARCHAR(11) NOT NULL,
        year INT NOT NULL,
        model_id INT NOT NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_vehicles_created_at DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_vehicles_updated_at DEFAULT SYSUTCDATETIME(),
        created_by NVARCHAR(50) NOT NULL,
        CONSTRAINT PK_vehicles PRIMARY KEY (id),
        CONSTRAINT UQ_vehicles_license_plate UNIQUE (license_plate),
        CONSTRAINT UQ_vehicles_chassis UNIQUE (chassis),
        CONSTRAINT UQ_vehicles_renavam UNIQUE (renavam),
        CONSTRAINT FK_vehicles_model FOREIGN KEY (model_id) REFERENCES models (id)
      );
      CREATE INDEX IX_vehicles_model_id ON vehicles (model_id);
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE vehicles');
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersTable1780000000000 implements MigrationInterface {
  name = 'CreateUsersTable1780000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE users (
        id INT IDENTITY(1,1) NOT NULL,
        nickname NVARCHAR(50) NOT NULL,
        name NVARCHAR(150) NOT NULL,
        email NVARCHAR(255) NOT NULL,
        password_hash NVARCHAR(100) NOT NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_users_created_at DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_users_updated_at DEFAULT SYSUTCDATETIME(),
        created_by NVARCHAR(50) NOT NULL,
        CONSTRAINT PK_users PRIMARY KEY (id),
        CONSTRAINT UQ_users_nickname UNIQUE (nickname),
        CONSTRAINT UQ_users_email UNIQUE (email)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE users');
  }
}

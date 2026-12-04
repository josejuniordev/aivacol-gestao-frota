import { MigrationInterface, QueryRunner } from 'typeorm';

const TABLES_CREATED_BY_A_USER = ['brands', 'models', 'vehicles'];

export class ReferenceUsersInCreatedBy1780000000400 implements MigrationInterface {
  name = 'ReferenceUsersInCreatedBy1780000000400';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE users ADD created_by_id INT NULL');
    await queryRunner.query('ALTER TABLE users DROP COLUMN created_by');
    await queryRunner.query(
      "EXEC sp_rename 'users.created_by_id', 'created_by', 'COLUMN'",
    );
    await queryRunner.query(
      'ALTER TABLE users ADD CONSTRAINT FK_users_created_by FOREIGN KEY (created_by) REFERENCES users (id)',
    );

    for (const table of TABLES_CREATED_BY_A_USER) {
      await queryRunner.query(
        `ALTER TABLE ${table} ADD created_by_id INT NULL`,
      );
      await queryRunner.query(`
        UPDATE ${table}
        SET created_by_id = (
          SELECT TOP 1 id FROM users WHERE users.nickname = ${table}.created_by
        )
      `);
      await queryRunner.query(`
        UPDATE ${table}
        SET created_by_id = (SELECT MIN(id) FROM users)
        WHERE created_by_id IS NULL
      `);
      await queryRunner.query(`ALTER TABLE ${table} DROP COLUMN created_by`);
      await queryRunner.query(
        `EXEC sp_rename '${table}.created_by_id', 'created_by', 'COLUMN'`,
      );
      await queryRunner.query(
        `ALTER TABLE ${table} ALTER COLUMN created_by INT NOT NULL`,
      );
      await queryRunner.query(`
        ALTER TABLE ${table}
        ADD CONSTRAINT FK_${table}_created_by FOREIGN KEY (created_by) REFERENCES users (id)
      `);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES_CREATED_BY_A_USER) {
      await queryRunner.query(
        `ALTER TABLE ${table} DROP CONSTRAINT FK_${table}_created_by`,
      );
      await queryRunner.query(
        `ALTER TABLE ${table} ADD created_by_nickname NVARCHAR(50) NULL`,
      );
      await queryRunner.query(`
        UPDATE ${table}
        SET created_by_nickname = (
          SELECT nickname FROM users WHERE users.id = ${table}.created_by
        )
      `);
      await queryRunner.query(`ALTER TABLE ${table} DROP COLUMN created_by`);
      await queryRunner.query(
        `EXEC sp_rename '${table}.created_by_nickname', 'created_by', 'COLUMN'`,
      );
      await queryRunner.query(
        `ALTER TABLE ${table} ALTER COLUMN created_by NVARCHAR(50) NOT NULL`,
      );
    }

    await queryRunner.query(
      'ALTER TABLE users DROP CONSTRAINT FK_users_created_by',
    );
    await queryRunner.query(
      'ALTER TABLE users ADD created_by_nickname NVARCHAR(50) NULL',
    );
    await queryRunner.query("UPDATE users SET created_by_nickname = 'system'");
    await queryRunner.query('ALTER TABLE users DROP COLUMN created_by');
    await queryRunner.query(
      "EXEC sp_rename 'users.created_by_nickname', 'created_by', 'COLUMN'",
    );
    await queryRunner.query(
      'ALTER TABLE users ALTER COLUMN created_by NVARCHAR(50) NOT NULL',
    );
  }
}

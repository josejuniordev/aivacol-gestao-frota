import 'dotenv/config';
import { DataSource } from 'typeorm';
import { configuration } from '../config/configuration';

async function createDatabase(): Promise<void> {
  const { database: db } = configuration();

  const master = new DataSource({
    type: 'mssql',
    host: db.host,
    port: db.port,
    username: db.user,
    password: db.password,
    database: 'master',
    options: {
      trustServerCertificate: db.trustServerCertificate,
      encrypt: true,
    },
  });

  await master.initialize();
  try {
    const name = db.name.replace(/]/g, ']]');
    await master.query(
      `IF DB_ID(@0) IS NULL EXEC('CREATE DATABASE [${name}]')`,
      [db.name],
    );
    console.log(`Database '${db.name}' is ready.`);
  } finally {
    await master.destroy();
  }
}

createDatabase().catch((error) => {
  console.error(error);
  process.exit(1);
});

import 'dotenv/config';
import dataSource from './data-source';
import { seedDefaultUser } from './seeds/users.seed';

async function runSeeds(): Promise<void> {
  const defaultUserPassword = process.env.SEED_USER_PASSWORD;
  if (!defaultUserPassword) {
    throw new Error('SEED_USER_PASSWORD is required to run the seed');
  }

  await dataSource.initialize();
  try {
    await seedDefaultUser(dataSource, defaultUserPassword);
    console.log('Seed completed.');
  } finally {
    await dataSource.destroy();
  }
}

runSeeds().catch((error) => {
  console.error(error);
  process.exit(1);
});

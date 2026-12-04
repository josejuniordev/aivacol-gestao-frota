import 'dotenv/config';
import dataSource from './data-source';
import { seedDefaultUser } from './seeds/users.seed';
import { seedVehicles } from './seeds/vehicles.seed';

async function runSeeds(): Promise<void> {
  const defaultUserPassword = process.env.SEED_USER_PASSWORD;
  if (!defaultUserPassword) {
    throw new Error('SEED_USER_PASSWORD is required to run the seed');
  }

  await dataSource.initialize();
  try {
    await seedDefaultUser(dataSource, defaultUserPassword);
    const insertedVehicles = await seedVehicles(dataSource);
    console.log(`Seed completed. Vehicles inserted: ${insertedVehicles}.`);
  } finally {
    await dataSource.destroy();
  }
}

runSeeds().catch((error) => {
  console.error(error);
  process.exit(1);
});

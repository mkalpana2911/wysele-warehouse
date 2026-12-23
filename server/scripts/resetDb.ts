import { createDatabase, runMigrations } from '../db/database.ts';
import { resetAndSeedDatabase } from '../db/seed.ts';

const db = createDatabase();
runMigrations(db);
resetAndSeedDatabase(db);
console.log('StockFlow SQLite database migrated and deterministically seeded.');
db.close();

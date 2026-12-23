import { createApiApp } from './app.ts';
import { createDatabase, runMigrations } from './db/database.ts';
import { resetAndSeedDatabase } from './db/seed.ts';
import { runWorkerTick } from './services/workerService.ts';

const PORT = Number(process.env.PORT || 8080);
const db = createDatabase();
runMigrations(db);

// Seed if database is empty
const whCount = db
  .prepare('SELECT COUNT(*) AS cnt FROM warehouses')
  .get() as { cnt: number };
if (whCount.cnt === 0) {
  resetAndSeedDatabase(db);
}

const app = createApiApp(db);

const workerInterval = setInterval(() => {
  try {
    runWorkerTick(db);
  } catch {
    // Worker retries on next tick
  }
}, 2000);

const server = app.listen(PORT, () => {
  console.log(`StockFlow API & SSE server listening on http://localhost:${PORT}`);
});

function shutdown() {
  clearInterval(workerInterval);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

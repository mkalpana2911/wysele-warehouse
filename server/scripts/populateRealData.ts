import { mutateSaasState } from '../../src/lib/saasRepository';
import { populateInterconnectedRealData } from '../../src/lib/realDataSeeder';

let summaryOut: Record<string, number> = {};
await mutateSaasState((current) => {
  const res = populateInterconnectedRealData(current);
  summaryOut = res.summary;
  return res.next;
});

console.log('IDEMPOTENT_SEED_COMPLETE:', JSON.stringify(summaryOut, null, 2));

import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

function startProcess(label, command, args, env = {}) {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: isWin,
    env: { ...process.env, ...env },
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  return child;
}

console.log('Starting WareFlow Backend (port 8080) & Next.js Frontend (port 3000)...');

const backend = startProcess('backend:8080', 'npx', ['tsx', 'server/index.ts'], {
  PORT: '8080',
});
const frontend = startProcess('frontend:3000', 'npx', [
  'next',
  'dev',
  '--port',
  '3000',
]);

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

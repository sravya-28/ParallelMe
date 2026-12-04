import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';

const backend = spawn(process.execPath, ['server/index.js'], {
  stdio: 'inherit',
  env: process.env,
});

const vite = spawn(
  isWindows ? 'cmd.exe' : 'npx',
  isWindows ? ['/c', 'npx vite --port 5173'] : ['vite', '--port', '5173'],
  {
    stdio: 'inherit',
    env: process.env,
  }
);

function shutdown(code = 0) {
  backend.kill();
  vite.kill();
  process.exit(code);
}

backend.on('exit', (code) => {
  if (code && code !== 0) shutdown(code);
});

vite.on('exit', (code) => {
  shutdown(code || 0);
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

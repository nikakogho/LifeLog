import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const root = process.cwd();
const tempDir = path.join(root, '.tmp');
const dataPath = path.join(tempDir, 'e2e-lifelog.json');
const apiPort = '4175';

mkdirSync(tempDir, { recursive: true });
rmSync(dataPath, { force: true });

const env = {
  ...process.env,
  LIFELOG_DATA_PATH: dataPath,
  LIFELOG_API_PORT: apiPort,
  VITE_API_TARGET: `http://127.0.0.1:${apiPort}`,
};

const children = [
  spawn(bin('tsx'), ['server/index.ts'], spawnOptions()),
  spawn(bin('vite'), ['--host', '127.0.0.1', '--port', '5174', '--strictPort'], {
    ...spawnOptions(),
  }),
];

let shuttingDown = false;

for (const child of children) {
  child.on('exit', (code) => {
    if (!shuttingDown) {
      shutdown();
      process.exit(code ?? 1);
    }
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

function shutdown() {
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
}

function bin(name) {
  return path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
}

function spawnOptions() {
  return {
    cwd: root,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  };
}

import { spawn } from 'node:child_process';

const services = [
  { name: 'API', color: '\x1b[36m', args: ['run', 'dev:api'] },
  { name: 'WEB', color: '\x1b[32m', args: ['run', 'dev:web'] },
];

const reset = '\x1b[0m';
const children = [];

function prefixStream(stream, label, color, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`${color}[${label}]${reset} ${line}\n`);
      }
    }
  });
}

for (const svc of services) {
  const child = spawn(`npm ${svc.args.join(' ')}`, {
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  prefixStream(child.stdout, svc.name, svc.color, process.stdout);
  prefixStream(child.stderr, svc.name, svc.color, process.stderr);

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${svc.color}[${svc.name}]${reset} завершився з кодом ${code}`);
    }
  });

  children.push(child);
}

const shutdown = () => {
  for (const child of children) {
    child.kill('SIGINT');
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

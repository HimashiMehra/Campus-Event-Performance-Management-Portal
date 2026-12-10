const { spawn, exec } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';

function startProcess(name, scriptName, cwd) {
  const proc = isWin
    ? spawn('cmd.exe', ['/d', '/s', '/c', `npm run ${scriptName}`], {
        cwd,
        stdio: 'inherit'
      })
    : spawn('npm', ['run', scriptName], {
        cwd,
        stdio: 'inherit'
      });

  proc.on('error', (err) => {
    console.error(`[${name}] failed to start:`, err.message);
  });

  proc.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return proc;
}

const backend = startProcess('backend', 'dev', path.join(__dirname, 'backend'));
const frontend = startProcess('frontend', 'dev', path.join(__dirname, 'frontend'));

function killTree(proc) {
  if (!proc || !proc.pid) return;
  if (isWin) {
    exec(`taskkill /pid ${proc.pid} /T /F`);
  } else {
    proc.kill('SIGTERM');
  }
}

function shutdown() {
  killTree(backend);
  killTree(frontend);
  setTimeout(() => process.exit(0), 300);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

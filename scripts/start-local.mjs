import { spawn } from 'node:child_process';
import { closeSync, openSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const workspace = fileURLToPath(new URL('../', import.meta.url));
const serverFile = fileURLToPath(new URL('../server.mjs', import.meta.url));
const port = Number(process.env.PORT || 4173);
const baseUrl = 'http://127.0.0.1:' + port + '/';

async function isRunning() {
  try {
    const response = await fetch(baseUrl, { signal: AbortSignal.timeout(1500) });
    const html = await response.text();
    if (response.ok && /<title>SearchScope/.test(html)) return true;
    throw new Error('Port ' + port + ' is occupied by another service.');
  } catch (error) {
    if (error.message.includes('occupied')) throw error;
    return false;
  }
}

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be a valid port number.');
  if (await isRunning()) {
    console.log('SearchScope is already running at ' + baseUrl);
    return;
  }
  const prefix = join(tmpdir(), 'searchscope-' + randomUUID());
  const outputFile = openSync(prefix + '.out.log', 'a');
  const errorFile = openSync(prefix + '.err.log', 'a');
  let child;
  try {
    child = spawn(process.execPath, [serverFile], {
      cwd: workspace, detached: true, windowsHide: true,
      stdio: ['ignore', outputFile, errorFile],
    });
  } finally {
    closeSync(outputFile);
    closeSync(errorFile);
  }
  let launchError;
  child.on('error', error => { launchError = error; });
  child.unref();
  for (let attempt = 0; attempt < 30; attempt++) {
    if (await isRunning()) {
      console.log('SearchScope started at ' + baseUrl + ' (PID ' + child.pid + ').');
      return;
    }
    if (launchError) throw launchError;
    if (child.exitCode !== null) throw new Error(readFileSync(prefix + '.err.log', 'utf8') || 'Server exited unexpectedly.');
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error('Server did not respond. See ' + prefix + '.err.log');
}

start().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

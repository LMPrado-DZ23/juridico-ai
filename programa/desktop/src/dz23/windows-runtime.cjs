// Adaptador Windows para integração posterior com o supervisor.
// Não inicia serviços ao importar. O chamador verifica origem/hashes dos
// artefatos antes de fornecer pgBin; validar diretório não valida suas DLLs.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const WINDOWS_PATHS = ['SystemRoot', 'TEMP', 'TMP', 'USERPROFILE', 'LOCALAPPDATA', 'APPDATA'];
const FIXED_ENV = Object.freeze({
  DOTENV_CONFIG_PATH: 'NUL',
  SENTRY_DISABLED: 'true',
  NEXT_PUBLIC_SENTRY_DISABLED: 'true',
  NEXT_TELEMETRY_DISABLED: '1',
  SSO_ENABLED: 'false',
  GOTRUE_EXTERNAL_GOOGLE_ENABLED: 'false',
  DZ23_DESKTOP_EXTERNALS: 'disabled',
});

function absoluteDirectory(value) {
  if (typeof value !== 'string' || !/^[a-z]:[\\/]/i.test(value)
      || /[;\x00-\x1f"<>|?*]/.test(value) || value.slice(2).includes(':')) {
    throw new TypeError('diretório local absoluto do Windows obrigatório');
  }
  return path.win32.normalize(value);
}

/** Herda apenas diretórios do SO/perfil. PATH nunca vem do host.
 * pgBin, quando fornecido, é o único diretório no PATH do filho.
 * variables contém configuração explícita do serviço, não process.env.
 * Esta função não substitui ACLs ou a política de busca de DLLs do Windows.
 */
function windowsEnvironment({ inherited = process.env, pgBin, variables = {} } = {}) {
  const env = {};
  for (const canonical of WINDOWS_PATHS) {
    const entries = Object.entries(inherited).filter(([key]) => key.toUpperCase() === canonical.toUpperCase());
    if (!entries.length) continue;
    const values = entries.map(([, value]) => absoluteDirectory(value));
    if (values.some(value => value.toLowerCase() !== values[0].toLowerCase())) {
      throw new TypeError(`variável de ambiente ambígua: ${canonical}`);
    }
    env[canonical] = values[0];
  }
  env.PATH = '';
  if (pgBin !== undefined) {
    const candidate = absoluteDirectory(pgBin);
    try {
      const resolved = absoluteDirectory(fs.realpathSync(candidate));
      if (!fs.statSync(resolved).isDirectory()) throw new Error('not directory');
      env.PATH = resolved;
    } catch {
      throw new TypeError('pgBin deve ser um diretório local existente');
    }
  }
  const reserved = new Set([...WINDOWS_PATHS, 'PATH', ...Object.keys(FIXED_ENV)].map(k => k.toUpperCase()));
  for (const [key, value] of Object.entries(variables)) {
    if (!/^[A-Z][A-Z0-9_]*$/.test(key) || reserved.has(key)
        || /PROXY|SENTRY|TELEMETRY/.test(key) || /^(NODE_|DOTENV_|LD_|DYLD_)/.test(key)
        || typeof value !== 'string' || /[\x00\r\n]/.test(value)) {
      throw new TypeError('variável explícita de serviço não permitida');
    }
    env[key] = value;
  }
  return { ...env, ...FIXED_ENV };
}

function windowsExecutable(directory, name) {
  const base = absoluteDirectory(directory);
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9_-]*\.exe$/i.test(name)
      || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])\.exe$/i.test(name)) {
    throw new TypeError('nome de executável .exe inválido');
  }
  return path.win32.join(base, name);
}

function failure(error, phase) {
  // Nunca retornar mensagem bruta: pode conter argv, credenciais ou caminho pessoal.
  const code = typeof error?.code === 'string' && /^E[A-Z0-9_]{1,40}$/.test(error.code)
    ? error.code : 'E_RUNTIME';
  return { code, phase };
}

/** Retorna { child, completion }. completion resolve em close ou falha de spawn.
 * ok exige close com código zero, sem sinal nem erro observado.
 * logFile recebe stdout/stderr BRUTOS: o serviço deve omitir segredos e o
 * chamador deve garantir ACL/retenção. Sem logFile, a saída é descartada.
 * O descritor aberto por este helper sempre é fechado no pai após spawn.
 */
function spawnWindowsProcess(executable, args = [], options = {}, dependencies = {}) {
  absoluteDirectory(executable);
  const binary = windowsExecutable(path.win32.dirname(executable), path.win32.basename(executable));
  if (!Array.isArray(args) || args.some(arg => typeof arg !== 'string' || arg.includes('\0'))) {
    throw new TypeError('argumentos devem ser strings sem NUL');
  }
  const { pgBin, inherited = process.env, variables = {}, logFile, timeoutMs } = options;
  const cwd = absoluteDirectory(options.cwd ?? path.win32.dirname(binary));
  const env = windowsEnvironment({ pgBin, inherited, variables });
  if (logFile !== undefined) absoluteDirectory(logFile);
  if (timeoutMs !== undefined && (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2_147_483_647)) {
    throw new TypeError('prazo de processo inválido');
  }
  const run = dependencies.spawn ?? spawn;
  const open = dependencies.openSync ?? fs.openSync;
  const close = dependencies.closeSync ?? fs.closeSync;
  let child = null;
  let fd;
  let observedError = null;
  let settled = false;
  let resolve;
  const completion = new Promise(done => { resolve = done; });
  const finish = (exitCode, signal) => {
    if (settled) return;
    settled = true;
    resolve({ ok: exitCode === 0 && signal === null && observedError === null,
      exitCode, signal, error: observedError });
  };
  let phase = 'log';
  try {
    if (logFile !== undefined) fd = open(logFile, 'a', 0o600);
    phase = 'spawn';
    child = run(binary, [...args], {
      cwd, env, shell: false, windowsHide: true,
      stdio: fd === undefined ? ['ignore', 'ignore', 'ignore'] : ['ignore', fd, fd],
      ...(timeoutMs === undefined ? {} : { timeout: timeoutMs, killSignal: 'SIGTERM' }),
    });
    child.on('error', error => {
      observedError ??= failure(error, 'spawn');
      finish(null, null);
    });
    child.once('close', (code, signal) => finish(code, signal ?? null));
  } catch (error) {
    observedError = failure(error, phase);
  } finally {
    if (fd !== undefined) {
      try { close(fd); } catch (error) { observedError ??= failure(error, 'log-close'); }
    }
  }
  if (child === null) finish(null, null);
  return { child, completion };
}

/** Solicita parada do cluster indicado, nunca por PID nem removendo pidfile.
 * pg_ctl -w com exit zero é a confirmação do controlador, não inspeção
 * independente de sockets/durabilidade. Integração real ainda é necessária.
 * O timeout externo termina apenas o processo pg_ctl criado por este helper.
 */
async function stopPostgres({ pgBin, cluster, timeoutSeconds = 30, inherited = process.env, logFile },
  runner = (binary, args, options) => spawnWindowsProcess(binary, args, options).completion) {
  const executable = windowsExecutable(pgBin, 'pg_ctl.exe');
  const dataDirectory = absoluteDirectory(cluster);
  if (!Number.isInteger(timeoutSeconds) || timeoutSeconds < 1 || timeoutSeconds > 600) {
    throw new TypeError('prazo de parada deve ser inteiro entre 1 e 600 segundos');
  }
  let result;
  try {
    result = await runner(executable,
      ['stop', '-D', dataDirectory, '-m', 'fast', '-w', '-t', String(timeoutSeconds)],
      { pgBin, inherited, logFile, timeoutMs: (timeoutSeconds + 5) * 1000 });
  } catch (error) {
    result = { ok: false, exitCode: null, signal: null, error: failure(error, 'pg_ctl') };
  }
  const ok = result?.ok === true && result.exitCode === 0 && result.signal === null && result.error === null;
  return {
    ok, exitCode: Number.isInteger(result?.exitCode) ? result.exitCode : null,
    signal: typeof result?.signal === 'string' ? result.signal : null,
    error: result?.error ? failure(result.error, 'pg_ctl') : (ok ? null : { code: 'E_STOP', phase: 'pg_ctl' }),
    confirmation: ok ? 'pg_ctl_wait_exit_zero' : null,
  };
}

module.exports = { windowsEnvironment, windowsExecutable, spawnWindowsProcess, stopPostgres };

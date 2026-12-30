const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const {
  windowsEnvironment, windowsExecutable, spawnWindowsProcess, stopPostgres,
} = require('./windows-runtime.cjs');

function directory(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dz23-runtime-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

const windowsOnly = { skip: process.platform !== 'win32' };

test('ambiente canoniza nomes e exclui PATH host, proxy, cloud e injeção Node', windowsOnly, (t) => {
  const pgBin = directory(t);
  const env = windowsEnvironment({ pgBin, inherited: {
    sYsTeMrOoT: 'C:\\Windows', path: 'C:\\host-nao-confiavel;.',
    temp: 'C:\\Temp', tmp: 'C:\\Temp', userprofile: 'C:\\Users\\sintetico',
    localappdata: 'C:\\Users\\sintetico\\AppData\\Local',
    appdata: 'C:\\Users\\sintetico\\AppData\\Roaming',
    NODE_OPTIONS: '--require=nao-confiavel', NODE_PATH: 'C:\\outro',
    HTTP_PROXY: 'http://proxy.invalid', https_proxy: 'http://proxy.invalid',
    OPENAI_API_KEY: 'marcador-sintetico', SUPABASE_SECRET_KEY: 'marcador-sintetico',
    DOTENV_CONFIG_PATH: 'C:\\outro.env', SENTRY_DSN: 'http://telemetria.invalid',
  } });
  assert.deepEqual(env, {
    SystemRoot: 'C:\\Windows', TEMP: 'C:\\Temp', TMP: 'C:\\Temp',
    USERPROFILE: 'C:\\Users\\sintetico',
    LOCALAPPDATA: 'C:\\Users\\sintetico\\AppData\\Local',
    APPDATA: 'C:\\Users\\sintetico\\AppData\\Roaming',
    PATH: fs.realpathSync(pgBin), DOTENV_CONFIG_PATH: 'NUL',
    SENTRY_DISABLED: 'true', NEXT_PUBLIC_SENTRY_DISABLED: 'true',
    NEXT_TELEMETRY_DISABLED: '1',
    SSO_ENABLED: 'false', GOTRUE_EXTERNAL_GOOGLE_ENABLED: 'false',
    DZ23_DESKTOP_EXTERNALS: 'disabled',
  });
});

test('sem pgBin o PATH fica vazio, nunca herdado', () => {
  assert.equal(windowsEnvironment({ inherited: { PATH: 'C:\\host;.' } }).PATH, '');
});

test('ambiente recusa duplicatas divergentes e diretórios relativos', () => {
  assert.throws(() => windowsEnvironment({ inherited: { TEMP: 'C:\\a', temp: 'C:\\b' } }), /ambígua/);
  assert.throws(() => windowsEnvironment({ inherited: { SystemRoot: '.' } }), /absoluto/);
  for (const pgBin of ['.', 'C:relativo', 'C:\\bin;C:\\outro', 'C:\\bin\n']) {
    assert.throws(() => windowsEnvironment({ inherited: {}, pgBin }), /diretório/);
  }
});

test('pgBin precisa existir e ser diretório', windowsOnly, (t) => {
  const dir = directory(t);
  assert.throws(() => windowsEnvironment({ inherited: {}, pgBin: path.join(dir, 'ausente') }), /diretório/);
  const file = path.join(dir, 'arquivo');
  fs.writeFileSync(file, 'sintetico');
  assert.throws(() => windowsEnvironment({ inherited: {}, pgBin: file }), /diretório/);
});

test('variáveis explícitas de serviço não reabrem PATH, dotenv, proxy ou Node', () => {
  const env = windowsEnvironment({ inherited: {}, variables: { GOTRUE_API_HOST: '127.0.0.1' } });
  assert.equal(env.GOTRUE_API_HOST, '127.0.0.1');
  for (const key of ['PATH', 'Path', 'NODE_OPTIONS', 'NODE_PATH', 'HTTP_PROXY', 'DOTENV_CONFIG_PATH', 'SENTRY_DISABLED', 'SSO_ENABLED', 'GOTRUE_EXTERNAL_GOOGLE_ENABLED', 'DZ23_DESKTOP_EXTERNALS']) {
    assert.throws(() => windowsEnvironment({ inherited: {}, variables: { [key]: 'valor' } }), /variável/);
  }
  assert.throws(() => windowsEnvironment({ inherited: {}, variables: { PORT: '1\0' } }), /variável/);
});

test('nomes de executáveis são basenames .exe, sem shell ou traversal', () => {
  assert.equal(windowsExecutable('C:\\bin', 'pg_ctl.exe'), 'C:\\bin\\pg_ctl.exe');
  for (const name of ['postgres', '../pg_ctl.exe', 'a\\pg_ctl.exe', 'x.exe & outro', 'x.cmd', 'x.exe.exe', 'CON.exe']) {
    assert.throws(() => windowsExecutable('C:\\bin', name), /executável/);
  }
  assert.throws(() => windowsExecutable('.', 'pg_ctl.exe'), /diretório/);
});

test('spawn usa shell false, janela oculta e fecha FD do pai após criação', async () => {
  const child = new EventEmitter();
  const calls = [];
  const handle = spawnWindowsProcess('C:\\bin\\postgrest.exe', ['--version'], {
    inherited: {}, logFile: 'C:\\logs\\servico.log',
  }, {
    openSync: (...args) => { calls.push(['open', ...args]); return 42; },
    closeSync: (fd) => calls.push(['close', fd]),
    spawn: (bin, args, options) => { calls.push(['spawn', bin, args, options]); return child; },
  });
  assert.equal(handle.child, child);
  const options = calls.find(c => c[0] === 'spawn')[3];
  assert.equal(options.shell, false);
  assert.equal(options.windowsHide, true);
  assert.equal(options.cwd, 'C:\\bin');
  assert.deepEqual(options.stdio, ['ignore', 42, 42]);
  assert.equal(options.env.PATH, '');
  assert.deepEqual(calls.at(-1), ['close', 42]);
  child.emit('close', 0, null);
  assert.deepEqual(await handle.completion, { ok: true, exitCode: 0, signal: null, error: null });
});

test('erro síncrono de spawn fecha FD e não publica mensagem potencialmente secreta', async () => {
  let closed = 0;
  const handle = spawnWindowsProcess('C:\\bin\\postgres.exe', [], { inherited: {}, logFile: 'C:\\logs\\pg.log' }, {
    openSync: () => 43, closeSync: () => { closed++; },
    spawn: () => { throw Object.assign(new Error('segredo-sintetico'), { code: 'ENOENT' }); },
  });
  const result = await handle.completion;
  assert.equal(closed, 1);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'ENOENT');
  assert.equal(result.error.phase, 'spawn');
  assert.ok(!JSON.stringify(result).includes('segredo-sintetico'));
});

test('erro assíncrono é observado e impede sucesso mesmo com close zero', async () => {
  const child = new EventEmitter();
  const handle = spawnWindowsProcess('C:\\bin\\postgres.exe', [], { inherited: {} }, { spawn: () => child });
  child.emit('error', Object.assign(new Error('sintetico'), { code: 'ENOENT' }));
  child.emit('close', 0, null);
  const result = await handle.completion;
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'ENOENT');
});

test('falha ao fechar FD permanece rastreada mesmo quando filho termina com zero', async () => {
  const child = new EventEmitter();
  const handle = spawnWindowsProcess('C:\\bin\\postgrest.exe', [], { inherited: {}, logFile: 'C:\\logs\\servico.log' }, {
    openSync: () => 44,
    closeSync: () => { throw Object.assign(new Error('sintetico'), { code: 'EIO' }); },
    spawn: () => child,
  });
  child.emit('close', 0, null);
  const result = await handle.completion;
  assert.equal(result.ok, false);
  assert.deepEqual(result.error, { code: 'EIO', phase: 'log-close' });
});

test('falha de abrir log não inicia filho e sinal não equivale a exit zero', async () => {
  let spawned = false;
  const failure = spawnWindowsProcess('C:\\bin\\postgres.exe', [], { inherited: {}, logFile: 'C:\\logs\\pg.log' }, {
    openSync: () => { throw Object.assign(new Error('restrito'), { code: 'EACCES' }); },
    spawn: () => { spawned = true; },
  });
  assert.equal(spawned, false);
  assert.equal((await failure.completion).error.phase, 'log');
  const child = new EventEmitter();
  const killed = spawnWindowsProcess('C:\\bin\\postgres.exe', [], { inherited: {} }, { spawn: () => child });
  child.emit('close', null, 'SIGTERM');
  assert.equal((await killed.completion).ok, false);
});

test('PostgreSQL para somente por pg_ctl com cluster e prazo explícitos', async () => {
  let invocation;
  const result = await stopPostgres({ pgBin: 'C:\\verificado\\bin', cluster: 'C:\\dados com espaço\\cluster', timeoutSeconds: 12 }, async (...args) => {
    invocation = args;
    return { ok: true, exitCode: 0, signal: null, error: null };
  });
  assert.equal(invocation[0], 'C:\\verificado\\bin\\pg_ctl.exe');
  assert.deepEqual(invocation[1], ['stop', '-D', 'C:\\dados com espaço\\cluster', '-m', 'fast', '-w', '-t', '12']);
  assert.equal(invocation[2].pgBin, 'C:\\verificado\\bin');
  assert.equal(invocation[2].timeoutMs, 17000);
  assert.equal(result.confirmation, 'pg_ctl_wait_exit_zero');
});

test('parada não declara confirmação para falha, sinal, runner inválido ou exceção', async () => {
  for (const outcome of [
    { ok: false, exitCode: 1, signal: null, error: null },
    { ok: true, exitCode: null, signal: 'SIGTERM', error: null },
    { ok: true },
    { ok: true, exitCode: 0, signal: null, error: { code: 'EIO', phase: 'spawn' } },
  ]) {
    const result = await stopPostgres({ pgBin: 'C:\\bin', cluster: 'C:\\dados' }, async () => outcome);
    assert.equal(result.ok, false);
    assert.equal(result.confirmation, null);
  }
  const result = await stopPostgres({ pgBin: 'C:\\bin', cluster: 'C:\\dados' }, async () => { throw new Error('segredo-sintetico'); });
  assert.equal(result.ok, false);
  assert.ok(!JSON.stringify(result).includes('segredo-sintetico'));
});

test('parada recusa prazo e cluster inválidos antes de chamar runner', async () => {
  let called = false;
  const runner = async () => { called = true; };
  for (const timeoutSeconds of [0, -1, 1.5, Infinity, 601]) {
    await assert.rejects(stopPostgres({ pgBin: 'C:\\bin', cluster: 'C:\\dados', timeoutSeconds }, runner), /prazo/);
  }
  await assert.rejects(stopPostgres({ pgBin: 'C:\\bin', cluster: '.' }, runner), /diretório/);
  assert.equal(called, false);
});

test('processo Node sintético prova opções em execução e falha de criação real', windowsOnly, async (t) => {
  const dir = directory(t);
  const logFile = path.join(dir, 'filho.log');
  const handle = spawnWindowsProcess(process.execPath, ['-e', 'console.log(JSON.stringify({path:process.env.PATH,dotenv:process.env.DOTENV_CONFIG_PATH,injected:process.env.NODE_OPTIONS}));process.exit(7)'], {
    inherited: { ...process.env, NODE_OPTIONS: '--require=nao-existe', PATH: 'C:\\nao-confiavel;.' }, logFile,
  });
  const result = await handle.completion;
  assert.equal(result.exitCode, 7);
  assert.equal(result.ok, false);
  assert.deepEqual(JSON.parse(fs.readFileSync(logFile, 'utf8')), { path: '', dotenv: 'NUL' });
  const missing = spawnWindowsProcess(path.join(dir, 'ausente.exe'), [], { inherited: process.env });
  assert.equal((await missing.completion).error.code, 'ENOENT');
});

test('filho Node recebe somente pgBin no PATH e termina com sucesso comprovado', windowsOnly, async (t) => {
  const pgBin = directory(t);
  const logFile = path.join(pgBin, 'path.log');
  const handle = spawnWindowsProcess(process.execPath, ['-e', 'console.log(process.env.PATH)'], {
    pgBin, inherited: { ...process.env, PATH: 'C:\\nao-confiavel;.' }, logFile,
  });
  assert.equal((await handle.completion).ok, true);
  assert.equal(fs.readFileSync(logFile, 'utf8').trim(), fs.realpathSync(pgBin));
});

test('prazo externo encerra somente o filho Node criado e não declara sucesso', {
  ...windowsOnly, timeout: 10000,
}, async () => {
  const handle = spawnWindowsProcess(process.execPath, ['-e', 'setTimeout(() => {}, 30000)'], {
    inherited: process.env, timeoutMs: 150,
  });
  const result = await handle.completion;
  assert.equal(result.ok, false);
  assert.ok(handle.child.exitCode !== null || handle.child.signalCode !== null);
});

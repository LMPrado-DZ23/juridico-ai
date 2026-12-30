// Execute somente depois da confirmação dos binários pelo orquestrador.
// Não instala, baixa ou compila nada. Usa cluster sintético exclusivo.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const { randomUUID, createHash } = require('node:crypto');
const { spawn, execFile } = require('node:child_process');
const runtime = require('../../src/dz23/windows-runtime.cjs');
const { createNativeServices, checkPorts, httpHealthy } = require('../../src/dz23/native-services.cjs');

function args(argv) {
  const values = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--approved-native-start') { values.approved = true; continue; }
    const names = { '--pg-bin': 'pgBin', '--gotrue': 'gotrue', '--postgrest': 'postgrest', '--migrations': 'gotrueMigrations' };
    const key = names[argv[i]];
    if (!key || !argv[i + 1] || values[key]) throw new Error('E_ARGUMENTS');
    values[key] = argv[++i];
  }
  if (!values.approved || ['pgBin', 'gotrue', 'postgrest', 'gotrueMigrations'].some(k => !values[k])) {
    throw new Error('E_APPROVAL_OR_PATHS_REQUIRED');
  }
  return values;
}

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen({ host: '127.0.0.1', port: 0, exclusive: true }, resolve);
  });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function addressUnused(host, port) {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', () => reject(new Error('E_NETWORK_PORT_BUSY')));
    server.listen({ host, port, exclusive: true }, resolve);
  });
  await new Promise(resolve => server.close(resolve));
}

async function refusesConnection(host, port, connect = net.connect) {
  return new Promise(resolve => {
    const socket = connect({ host, port });
    socket.once('connect', () => { socket.destroy(); resolve('FAIL'); });
    socket.once('error', e => resolve(e.code === 'ECONNREFUSED' ? 'PASS' : 'NOT_VERIFIED'));
    // A recusa explícita do Windows pode chegar após cerca de dois segundos.
    // Timeout continua inconclusivo, nunca equivale a PASS.
    socket.setTimeout(15000, () => { socket.destroy(); resolve('NOT_VERIFIED'); });
  });
}

function safeCode(cause) {
  const candidate = cause?.code ?? cause?.message;
  return typeof candidate === 'string' && /^E_[A-Z_]{1,40}$/.test(candidate) ? candidate : 'E_SMOKE';
}

function safeDiagnostic(cause) {
  const children = cause?.diagnostic?.children;
  if (!Array.isArray(children)) return undefined;
  // Projetar somente campos conhecidos; nunca serializar um erro/diagnóstico bruto.
  return { children: children.slice(0, 4)
    .filter(child => ['initdb', 'postgres', 'gotrue', 'postgrest'].includes(child?.name))
    .map(child => ({ name: child.name, closed: child.closed === true, active: child.active === true,
      outputBytes: Number.isInteger(child.outputBytes) ? child.outputBytes : 0,
      exitCode: Number.isInteger(child.exitCode) ? child.exitCode : null,
      signal: ['SIGTERM', 'SIGKILL', 'SIGINT', 'SIGABRT'].includes(child.signal) ? child.signal : null,
      ok: typeof child.ok === 'boolean' ? child.ok : null })) };
}

function sanitizeDiagnosticText(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .slice(-3)
    .join(' | ')
    .replace(/\b(password|passwd|secret|token|api[_-]?key|authorization)\b\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]')
    .replace(/https?:\/\/[^\s"']+/gi, '[URL]')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
    // Captura caminhos Windows com espaços até um delimitador de log; é mais
    // seguro consumir demais do que publicar o trecho restante do caminho.
    .replace(/(?:[A-Za-z]:\\|\\\\)[^\r\n,;"']+/g, '[PATH]')
    .replace(/\b[0-9a-f]{32,}\b/gi, '[HEX]')
    .replace(/\b[0-9a-f]{8}-[0-9a-f-]{27,}\b/gi, '[ID]')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .slice(-240);
}

function startupCategories(text) {
  const rules = {
    port_bind: /could not bind|address already in use|EADDRINUSE|WSAEADDRINUSE/i,
    permission_denied: /permission denied|access is denied|acesso negado/i,
    configuration_error: /invalid value for parameter|unrecognized configuration parameter|could not (?:open|access) (?:the )?configuration file|could not access the server configuration file|syntax error in file/i,
    authentication_error: /password authentication failed|no pg_hba.conf entry/i,
    data_directory_error: /not a database cluster directory|database files are incompatible/i,
    shared_memory_error: /(?:could not|cannot|failed|unable|error|not enough|fatal|panic)[^\r\n]{0,160}shared memory|shared memory[^\r\n]{0,160}(?:could not|cannot|failed|unable|error|not enough|fatal|panic)|error code 1455|paging file|pagefile/i,
    lock_file_error: /lock file|postmaster\.pid/i,
    fatal_error: /\b(?:FATAL|PANIC):/i,
    runtime_dependency_error: /could not load|module could not be found|specified (?:module|procedure) could not be found|code execution cannot proceed|dll|application was unable to start|side-by-side|0xc000007b|entry point|not a valid win32/i,
    filesystem_error: /could not (?:open|read|write|create)|system cannot find|path not found|directory not found/i,
    resource_error: /out of memory|not enough memory|resource exhausted|quota|file mapping|memory mapping/i,
    startup_protocol_error: /database system is starting|database system is shutting down|ready to accept connections|server is starting/i,
  };
  return Object.entries(rules).filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

async function portSnapshot(ports, ownedPids) {
  // Apenas consulta ao SO; não conecta a listeners nem publica IP/PID.
  const script = `$ErrorActionPreference='Stop'
$ports = $env:DZ23_DIAG_PORTS | ConvertFrom-Json
$owned = [int[]](ConvertFrom-Json -InputObject $env:DZ23_DIAG_PIDS)
$rows = @(Get-NetTCPConnection -State Listen -ErrorAction Stop)
$result = @($ports.PSObject.Properties | ForEach-Object {
  $entry = $_; $matches = @($rows | Where-Object LocalPort -eq $entry.Value)
  [pscustomobject]@{ service=$entry.Name; listeners=$matches.Count;
    owned=@($matches | Where-Object { $_.OwningProcess -in $owned }).Count;
    nonLoopback=@($matches | Where-Object LocalAddress -ne '127.0.0.1').Count }
})
ConvertTo-Json -InputObject $result -Compress`;
  try {
    const text = await new Promise((resolve, reject) => execFile(
      path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
      ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
      { windowsHide: true, timeout: 10000, maxBuffer: 32768,
        env: runtime.windowsEnvironment({ variables: {
          DZ23_DIAG_PORTS: JSON.stringify(ports), DZ23_DIAG_PIDS: JSON.stringify(ownedPids),
        } }) }, (err, stdout) => err ? reject(new Error('E_DIAGNOSTIC')) : resolve(stdout)));
    const rows = JSON.parse(text);
    if (!Array.isArray(rows) || rows.length !== 3 || rows.some(row =>
      !Object.hasOwn(ports, row.service) || ['listeners', 'owned', 'nonLoopback'].some(key =>
        !Number.isInteger(row[key]) || row[key] < 0))) throw new Error('E_DIAGNOSTIC');
    return { status: 'OBSERVED', services: rows.map(row => ({ service: row.service,
      listeners: row.listeners, owned: row.owned, nonLoopback: row.nonLoopback })) };
  } catch { return { status: 'NOT_VERIFIED' }; }
}

async function runAttempt(input, deps, usedPorts, attempt) {
  let root;
  let ports;
  let services;
  let stopped = true;
  let passed = false;
  let failure;
  let cleanupCode;
  let stage = 'configuration';
  let incomplete = false;
  let portState;
  let portsFreeBeforeStart = false;
  let cleaning = false;
  const childRecords = [];
  const observedSpawn = (binary, argv, options) => {
    const name = path.basename(binary, '.exe').toLowerCase();
    if (!['initdb', 'postgres', 'gotrue', 'postgrest', 'pg_ctl'].includes(name)) throw new Error('E_CONFIG');
    const record = { name, stage, categories: [], outputBytes: 0, output: '', exitCode: null, signal: null, completed: false, readySeen: false };
    childRecords.push(record);
    let tail = '';
    const handle = runtime.spawnWindowsProcess(binary, argv, options, { spawn: (exe, args, spawnOptions) => {
      const child = spawn(exe, args, { ...spawnOptions, stdio: ['ignore', 'pipe', 'pipe'] });
      const consume = chunk => {
        // Janela limitada somente em memória. Nenhum log bruto é escrito/publicado.
        const text = chunk.toString();
        record.outputBytes = Math.min(8192, record.outputBytes + Buffer.byteLength(text));
        tail = (tail + text).slice(-8192);
        if (/ready to accept connections/i.test(text)) record.readySeen = true;
        record.categories = [...new Set([...record.categories, ...startupCategories(tail)])];
        record.output = sanitizeDiagnosticText(tail);
      };
      child.stdout.on('data', consume); child.stderr.on('data', consume);
      return child;
    } });
    record.child = handle.child;
    handle.completion.then(result => {
      record.completed = true; record.exitCode = result.exitCode; record.signal = result.signal;
      if (record.outputBytes > 0 && record.categories.length === 0) record.categories = ['unclassified_output'];
      record.duringCleanup = cleaning || stage === 'stop-for-restart'; tail = '';
    });
    return handle;
  };
  const report = { health: false, restart: false, secretsPersisted: false,
    localNetwork: 'NOT_VERIFIED', cleanup: false };
  try {
    const chosen = new Set();
    for (let i = 0; chosen.size < 4 && i < 100; i++) {
      const port = await deps.freePort();
      if (Number.isInteger(port) && port >= 1024 && port <= 65535 && port !== 51323 && !usedPorts.has(port)) {
        chosen.add(port); usedPorts.add(port);
      }
    }
    if (chosen.size !== 4) throw new Error('E_PORT_ALLOCATION');
    const [postgres, gotrue, postgrest, site] = [...chosen];
    ports = { postgres, gotrue, postgrest };
    deps.emit({ phase: 'allocated', attempt, retryCount: attempt - 1, ports });
    const lan = [...new Set(Object.values(deps.networkInterfaces()).flat()
      .filter(item => item && !item.internal && item.family === 'IPv4').map(item => item.address))];
    // Conferir ausência de listener antes de sondar apenas IPs desta máquina.
    for (const host of lan) for (const port of Object.values(ports)) await deps.addressUnused(host, port);
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'dz23-ap02-native-smoke-'));
    const dirs = { root, pgdata: path.join(root, 'pgdata'), storage: path.join(root, 'storage') };
    fs.mkdirSync(dirs.pgdata); fs.mkdirSync(dirs.storage);
    services = deps.createNativeServices({ ...input, dirs, ports, siteUrl: `http://127.0.0.1:${site}` },
      { spawn: observedSpawn });
    await deps.checkPorts(ports);
    portsFreeBeforeStart = true;
    stopped = false;
    stage = 'startup';
    await services.start();
    stage = 'health';
    const marker = randomUUID();
    await services.withPg(async client => {
      const version = Number((await client.query('show server_version_num')).rows[0].server_version_num);
      if (version < 170000 || version >= 180000) throw new Error('E_VERSION');
      await client.query('create table public.dz23_ap02_smoke (id integer primary key, value text not null)');
      await client.query('insert into public.dz23_ap02_smoke values (1, $1)', [marker]);
    });
    if (!await deps.httpHealthy(`http://127.0.0.1:${gotrue}/health`)
        || !await deps.httpHealthy(`http://127.0.0.1:${postgrest}/`)) throw new Error('E_HEALTH');
    report.health = true;
    const fingerprint = () => createHash('sha256').update(fs.readFileSync(path.join(root, 'secrets.json'))).digest('hex');
    const before = fingerprint();
    stage = 'stop-for-restart';
    await services.stop(); stopped = true;
    await deps.checkPorts(ports);
    stopped = false;
    stage = 'restart-startup';
    await services.start();
    stage = 'persistence';
    const persisted = await services.withPg(async client =>
      (await client.query('select value from public.dz23_ap02_smoke where id = 1')).rows[0]?.value);
    if (persisted !== marker || fingerprint() !== before) throw new Error('E_PERSISTENCE');
    if (!await deps.httpHealthy(`http://127.0.0.1:${gotrue}/health`)
        || !await deps.httpHealthy(`http://127.0.0.1:${postgrest}/`)) throw new Error('E_RESTART_HEALTH');
    report.restart = true; report.secretsPersisted = true;
    stage = 'network';
    const networkResults = [];
    for (const host of lan) for (const port of Object.values(ports)) {
      networkResults.push(await deps.refusesConnection(host, port));
    }
    if (networkResults.includes('FAIL')) {
      report.localNetwork = 'FAIL';
      throw new Error('E_NETWORK_CONNECTED');
    }
    if (networkResults.length && networkResults.every(result => result === 'PASS')) {
      report.localNetwork = 'PASS';
    }
    passed = report.localNetwork === 'PASS';
  } catch (cause) {
    failure = { code: safeCode(cause), diagnostic: safeDiagnostic(cause) };
    incomplete = cause?.cleanup?.complete === false;
    if (ports && ['E_CHILD_EXIT', 'E_READINESS'].includes(failure.code)) {
      const owned = childRecords.filter(r => !r.completed && r.child?.pid
        && r.child.exitCode === null && r.child.signalCode === null).map(r => r.child.pid);
      try { portState = { ...await deps.portSnapshot(ports, owned), timing: failure.code === 'E_READINESS' ? 'readiness-timeout' : 'after-start-rejection' }; }
      catch { portState = { status: 'NOT_VERIFIED' }; }
    }
  } finally {
    cleaning = true;
    try {
      if (services && !stopped) { await services.stop(); stopped = true; }
      if (services) await deps.checkPorts(ports);
      if (incomplete) throw new Error('E_CLEANUP_INCOMPLETE');
      if (root && stopped) {
        // Alvo criado por mkdtemp nesta tentativa, nunca recebido por argumento.
        if (path.dirname(root) !== path.resolve(os.tmpdir())
            || !path.basename(root).startsWith('dz23-ap02-native-smoke-')) throw new Error('E_CLEANUP_TARGET');
        fs.rmSync(root, { recursive: true, force: true });
        if (fs.existsSync(root)) throw new Error('E_CLEANUP_INCOMPLETE');
      }
      report.cleanup = stopped;
    } catch (cause) {
      cleanupCode = safeCode(cause);
      report.cleanup = false;
    }
  }
  const childStages = childRecords.map(r => ({ name: r.name, stage: r.stage,
    categories: r.categories, outputBytes: Number.isInteger(r.outputBytes) ? r.outputBytes : 0,
    output: sanitizeDiagnosticText(r.output),
    exitCode: Number.isInteger(r.exitCode) ? r.exitCode : null,
    signal: ['SIGTERM', 'SIGKILL', 'SIGINT', 'SIGABRT'].includes(r.signal) ? r.signal : null,
    readySeen: r.readySeen === true, completed: r.completed, duringCleanup: r.duringCleanup === true }));
  const retryBlocked = childStages.some(r => r.categories.some(category => category !== 'port_bind'));
  return { result: failure || cleanupCode ? 'FAIL' : passed ? 'PASS' : 'PARTIAL',
    attempt, retryCount: attempt - 1, ports, stage, ...failure, cleanupCode,
    portsFreeBeforeStart, portState, childStages, retryBlocked, ...report };
}

async function runSmoke(input, injected = {}) {
  const deps = { freePort, addressUnused, checkPorts, httpHealthy, refusesConnection, createNativeServices, portSnapshot,
    networkInterfaces: os.networkInterfaces, emit: value => console.log(JSON.stringify(value)), ...injected };
  const attempts = [];
  const usedPorts = new Set();
  for (let attempt = 1; attempt <= 3; attempt++) {
    const outcome = await runAttempt(input, deps, usedPorts, attempt);
    attempts.push(outcome);
    const willRetry = outcome.code === 'E_CHILD_EXIT' && outcome.cleanup === true
      && !outcome.cleanupCode && !outcome.retryBlocked
      && ['startup', 'restart-startup'].includes(outcome.stage) && attempt < 3;
    deps.emit({ phase: 'attempt', ...outcome, willRetry });
    if (!willRetry) break;
  }
  const last = attempts.at(-1);
  const result = { ...last, attempts, retryCount: attempts.length - 1,
    recovered: attempts.length > 1 && last.result === 'PASS',
    exitCode: last.result === 'PASS' ? 0 : last.result === 'PARTIAL' ? 2 : 1 };
  deps.emit({ ...result, phase: 'complete', attempts: attempts.length });
  return result;
}

async function main(argv) {
  const input = args(argv);
  if (process.platform !== 'win32') throw new Error('E_WINDOWS_REQUIRED');
  const result = await runSmoke(input);
  process.exitCode = result.exitCode;
  return result;
}

if (require.main === module) main(process.argv.slice(2)).catch(cause => {
  const code = safeCode(cause);
  const diagnostic = safeDiagnostic(cause) && JSON.stringify(safeDiagnostic(cause));
  console.error(`Smoke Windows não concluído: ${code}.${diagnostic ? ` Diagnóstico sanitizado: ${diagnostic}.` : ''} Nenhum diagnóstico bruto é publicado.`);
  process.exitCode = 1;
});
module.exports = { main, args, refusesConnection, runSmoke, sanitizeDiagnosticText, startupCategories, portSnapshot };

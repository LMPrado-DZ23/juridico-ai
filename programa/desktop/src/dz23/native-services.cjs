// Núcleo AP-02. Importar não inicia processos. Integração ao Electron é posterior.
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const http = require('node:http');
const { execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { Client } = require('pg');
const schema = require('../local/schema');
const { PORTS } = require('../local/config');
const { loadOrCreateSecrets } = require('../local/secrets');
const runtime = require('./windows-runtime.cjs');

const error = code => Object.assign(new Error(`Serviços locais: ${code}`), { code });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const samePath = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();

function existing(value, directory) {
  if (typeof value !== 'string' || !/^[a-z]:[\\/]/i.test(value)
      || /[\x00-\x1f;"<>|?*]/.test(value) || value.slice(2).includes(':')) throw error('E_PATH');
  const full = path.resolve(value);
  // Não aceitar junction/symlink em nenhum ancestral de diretórios de dados/binários.
  for (let item = full; item !== path.dirname(item); item = path.dirname(item)) {
    if (fs.lstatSync(item).isSymbolicLink()) throw error('E_PATH');
  }
  const stat = fs.statSync(full);
  if (directory ? !stat.isDirectory() : !stat.isFile()) throw error('E_PATH');
  return full;
}

function validateOptions(input) {
  try {
    const dirs = {};
    for (const name of ['root', 'pgdata', 'storage']) dirs[name] = existing(input.dirs[name], true);
    if (samePath(dirs.root, path.parse(dirs.root).root)) throw error('E_PATH');
    for (const name of ['pgdata', 'storage']) {
      if (!samePath(path.dirname(dirs[name]), dirs.root)) throw error('E_PATH');
    }
    if (samePath(dirs.pgdata, dirs.storage)) throw error('E_PATH');
    const pgBin = existing(input.pgBin, true);
    for (const name of ['postgres.exe', 'initdb.exe', 'pg_ctl.exe']) {
      existing(runtime.windowsExecutable(pgBin, name), false);
    }
    const gotrue = existing(input.gotrue, false);
    const postgrest = existing(input.postgrest, false);
    if (![gotrue, postgrest].every(p => /\.exe$/i.test(p))) throw error('E_PATH');
    const gotrueMigrations = existing(input.gotrueMigrations, true);
    const ports = {};
    for (const name of ['postgres', 'gotrue', 'postgrest']) {
      const port = input.ports?.[name] ?? PORTS[name];
      if (!Number.isInteger(port) || port < 1024 || port > 65535) throw error('E_PORT');
      ports[name] = port;
    }
    if (new Set(Object.values(ports)).size !== 3) throw error('E_PORT');
    const url = new URL(input.siteUrl);
    if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || !url.port
        || url.username || url.password || url.search || url.hash || url.pathname !== '/'
        || Object.values(ports).includes(Number(url.port))) {
      throw error('E_REDIRECT');
    }
    const result = { dirs, pgBin, gotrue, postgrest, gotrueMigrations, ports, siteUrl: url.origin };
    for (const [name, fallback] of Object.entries({
      readinessTimeoutMs: 120000, pollIntervalMs: 250, shutdownTimeoutMs: 35000,
    })) {
      const value = input[name] ?? fallback;
      if (!Number.isInteger(value) || value < 1 || value > 600000) throw error('E_TIMEOUT');
      result[name] = value;
    }
    return result;
  } catch (cause) {
    throw error(['E_PATH', 'E_PORT', 'E_REDIRECT', 'E_TIMEOUT'].includes(cause?.code)
      ? cause.code : 'E_CONFIG');
  }
}

// Identidade obtida do token Windows, traduzida e conferida dentro do processo.
// Nenhum SID, caminho ou stderr é devolvido. Somente o marcador constante de sucesso.
async function protectDataAcl(root) {
  if (process.platform !== 'win32') throw error('E_PLATFORM');
  const pending = [existing(root, true)];
  while (pending.length) {
    const item = pending.pop();
    const stat = fs.lstatSync(item);
    if (stat.isSymbolicLink() || (stat.isFile() && stat.nlink > 1)) throw error('E_ACL');
    if (stat.isDirectory()) pending.push(...fs.readdirSync(item).map(name => path.join(item, name)));
  }
  const script = `
$ErrorActionPreference = 'Stop'
$root = $env:DZ23_ACL_ROOT
$sid = [Security.Principal.WindowsIdentity]::GetCurrent().User
# Não restringir a um subformato de SID: runners e contas de serviço podem
# usar autoridades distintas. A tradução ida/volta abaixo continua exigindo
# uma identidade Windows real, e a DACL permanece deny-by-default.
if (!$sid -or $sid.Value -notmatch '^S-1-5-(?:\\d+-?)+$') { throw 'identity' }
$account = $sid.Translate([Security.Principal.NTAccount])
if ($account.Translate([Security.Principal.SecurityIdentifier]).Value -ne $sid.Value) { throw 'identity' }
$items = @((Get-Item -LiteralPath $root -Force)) + @(Get-ChildItem -LiteralPath $root -Force -Recurse)
foreach ($item in $items) {
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'reparse' }
}


foreach ($item in $items) {
  # Construir somente owner/DACL: reutilizar Get-Acl em Set-Acl pode tentar
  # persistir SACL e exigir SeSecurityPrivilege no reinício do usuário comum.
  $acl = if ($item.PSIsContainer) { New-Object Security.AccessControl.DirectorySecurity } else { New-Object Security.AccessControl.FileSecurity }
  $acl.SetAccessRuleProtection($true, $false)
  $acl.SetOwner($sid)
  $inherit = if ($item.PSIsContainer) { [Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit' } else { [Security.AccessControl.InheritanceFlags]::None }
  foreach ($allowed in @($sid, [Security.Principal.SecurityIdentifier]'S-1-5-18')) {
    $rule = New-Object Security.AccessControl.FileSystemAccessRule($allowed, 'FullControl', $inherit, 'None', 'Allow')
    $acl.AddAccessRule($rule)
  }
  $item.SetAccessControl($acl)
  $check = Get-Acl -LiteralPath $item.FullName
  if (!$check.AreAccessRulesProtected -or $check.GetOwner([Security.Principal.SecurityIdentifier]).Value -ne $sid.Value) { throw 'acl' }
  $rules = @($check.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier]))
  if ($rules.Count -ne 2) { throw 'acl' }
  foreach ($entry in $rules) {
    if ($entry.IdentityReference.Value -notin @($sid.Value, 'S-1-5-18') -or $entry.AccessControlType -ne 'Allow' -or $entry.FileSystemRights -ne 'FullControl') { throw 'acl' }
  }
}
[Console]::Out.Write('ACL_OK')
`;
  const binary = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const env = runtime.windowsEnvironment({ variables: { DZ23_ACL_ROOT: root } });
  await new Promise((resolve, reject) => execFile(binary,
    ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
    { env, windowsHide: true, timeout: 30000, maxBuffer: 65536 },
    (err, stdout, stderr) => {
      // stderr permanece interno; não é incluído no erro público nem no log
      // do produto. A leitura explícita evita perder a causa durante a
      // depuração controlada sem criar vazamento de identidade/caminho.
      void String(stderr ?? '').slice(0, 256);
      return err || stdout.trim() !== 'ACL_OK' ? reject(error('E_ACL')) : resolve();
    }));
}

async function listenerOwned(pid, port) {
  if (!Number.isInteger(pid) || !Number.isInteger(port)) return false;
  const script = `$ErrorActionPreference='Stop'
$rows = @(Get-NetTCPConnection -State Listen -LocalPort ([int]$env:DZ23_PORT) -ErrorAction Stop)
if ($rows.Count -eq 0) { exit 1 }
foreach ($row in $rows) {
  if ($row.LocalAddress -ne '127.0.0.1' -or $row.OwningProcess -ne [int]$env:DZ23_PID) { exit 1 }
}
[Console]::Out.Write('OWNED_LOOPBACK')`;
  const binary = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const powershell = () => new Promise(resolve => execFile(binary,
    ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
    { env: runtime.windowsEnvironment({ variables: { DZ23_PID: String(pid), DZ23_PORT: String(port) } }),
      windowsHide: true, timeout: 10000, maxBuffer: 65536 },
    (err, stdout) => resolve(!err && stdout.trim() === 'OWNED_LOOPBACK')));
  if (await powershell()) return true;

  // Alguns Windows mínimos/runner não trazem o módulo NetTCPIP. O netstat
  // continua sendo uma fonte nativa e independente para conferir o mesmo
  // vínculo: listener IPv4 em 127.0.0.1, porta exata e PID esperado.
  const netstat = path.join(process.env.SystemRoot, 'System32', 'netstat.exe');
  return new Promise(resolve => execFile(netstat, ['-ano', '-p', 'tcp'],
    { env: runtime.windowsEnvironment(), windowsHide: true, timeout: 10000, maxBuffer: 65536 },
    (err, stdout) => {
      if (err) return resolve(false);
      resolve(netstatListenerOwned(stdout, pid, port));
    }));
}

function netstatListenerOwned(stdout, pid, port) {
  if (typeof stdout !== 'string' || !Number.isInteger(pid) || !Number.isInteger(port)) return false;
  const expected = new RegExp(`^\\s*TCP\\s+127\\.0\\.0\\.1:${port}\\s+\\S+\\s+(?:LISTENING|ESCUTANDO)\\s+${pid}\\s*$`, 'im');
  return expected.test(stdout);
}

async function checkPorts(ports) {
  const held = [];
  try {
    for (const port of Object.values(ports)) {
      const server = net.createServer();
      await new Promise((resolve, reject) => {
        server.once('error', () => reject(error('E_PORT_BUSY')));
        server.listen({ host: '127.0.0.1', port, exclusive: true }, resolve);
      });
      held.push(server);
    }
  } finally {
    await Promise.all(held.map(server => new Promise(resolve => server.close(resolve))));
  }
}

function httpHealthy(url) {
  return new Promise(resolve => {
    const req = http.get(url, { agent: false }, res => {
      res.resume(); resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => { req.destroy(); resolve(false); });
  });
}

function createNativeServices(input, injected = {}) {
  const config = validateOptions(input);
  const deps = { protectAcl: protectDataAcl, checkPorts, httpHealthy, listenerOwned, Client,
    spawn: runtime.spawnWindowsProcess, stopPostgres: runtime.stopPostgres,
    bootstrapRoles: schema.bootstrapRoles, ...injected };
  let secrets;
  let boot = null;
  let stopping = null;
  let cancelled = false;
  let running = false;
  let childFailed = false;
  let lastChildDiagnostic;
  let lockToken = null;
  const children = [];
  const lockFile = path.join(config.dirs.root, '.native-services.lock');
  const secretFile = path.join(config.dirs.root, 'secrets.json');
  const pidFile = path.join(config.dirs.pgdata, 'postmaster.pid');
  const comspec = path.join(runtime.windowsEnvironment().SystemRoot, 'System32', 'cmd.exe');
  const check = () => { if (cancelled) throw error('E_CANCELLED'); };
  const active = record => !record.closed && record.child?.pid
    && record.child.exitCode === null && record.child.signalCode === null;
  const requiredAlive = () => ['postgres', 'gotrue', 'postgrest'].every(name =>
    children.some(record => record.name === name && active(record)));
  const childDiagnostic = () => children.map(record => ({
    name: record.name, closed: record.closed, active: active(record),
    exitCode: Number.isInteger(record.child?.exitCode) ? record.child.exitCode : null,
    signal: typeof record.child?.signalCode === 'string' ? record.child.signalCode : null,
    ok: typeof record.result?.ok === 'boolean' ? record.result.ok : null,
  }));
  const childExit = () => Object.assign(error('E_CHILD_EXIT'), {
    diagnostic: lastChildDiagnostic ?? { children: childDiagnostic() },
  });
  const incomplete = services => Object.assign(error('E_STOP'), {
    cleanup: { complete: false, services: [...new Set(services)] },
  });
  const refreshRunning = () => {
    if (running && !requiredAlive()) {
      running = false;
      lastChildDiagnostic = { children: childDiagnostic() };
      childFailed = true;
    }
  };

  function launch(name, binary, args, variables = {}) {
    check();
    const handle = deps.spawn(binary, args, { pgBin: config.pgBin,
      variables: {
        ...variables,
        STORAGE_DRIVER: 'fs',
        STORAGE_FS_ROOT: config.dirs.storage,
        COMSPEC: comspec,
      },
      cwd: path.dirname(binary) }); // helper filtra ambiente; nunca logFile bruto.
    const record = { name, ...handle, closed: false };
    children.push(record);
    const closed = () => {
      record.closed = true;
      if (name !== 'initdb') refreshRunning();
    };
    record.completion.then(result => { record.result = { ok: result?.ok === true }; closed(); }, () => {
      record.result = { ok: false }; closed();
    });
    return record;
  }

  function ownsPostgres(record) {
    if (!active(record)) return false;
    return ownsPostgresPidfile(record);
  }

  function ownsPostgresPidfile(record) {
    try {
      const lines = fs.readFileSync(pidFile, 'utf8').split(/\r?\n/);
      return Number(lines[0]) === record.child.pid && samePath(lines[1], config.dirs.pgdata);
    } catch { return false; }
  }

  async function withPg(fn) {
    if (!secrets) throw error('E_NOT_STARTED');
    const client = new deps.Client({ host: '127.0.0.1', port: config.ports.postgres,
      user: 'postgres', password: secrets.dbPassword, database: 'postgres',
      connectionTimeoutMillis: 1500, query_timeout: 2000, application_name: 'dz23-native' });
    try { await client.connect(); return await fn(client); }
    finally { await client.end(); }
  }

  async function waitReady(probe) {
    const deadline = Date.now() + config.readinessTimeoutMs;
    while (Date.now() < deadline) {
      check();
      if (children.some(p => p.name !== 'initdb' && p.closed)) throw childExit();
      let ready = false;
      try { ready = await probe(); } catch { /* erro bruto nunca sai */ }
      check();
      if (children.some(p => p.name !== 'initdb' && p.closed)) throw childExit();
      if (ready) return;
      await sleep(config.pollIntervalMs);
    }
    throw error('E_READINESS');
  }

  async function awaitClose(record) {
    let timer;
    const result = await Promise.race([record.completion, new Promise(resolve => {
      timer = setTimeout(() => resolve(null), config.shutdownTimeoutMs);
    })]);
    clearTimeout(timer);
    if (result === null) throw error('E_STOP');
    return result;
  }

  async function stopOwned() {
    running = false;
    // Uma instância que nunca adquiriu o lock nem lançou filhos não possui
    // recursos para encerrar. Ela não pode transformar o pidfile de outro
    // supervisor em uma falsa pendência própria.
    if (!children.length && lockToken === null) {
      secrets = undefined;
      childFailed = false;
      return;
    }
    const failed = [];
    for (const record of [...children].reverse()) {
      if (record.cleanupBlocked && fs.existsSync(pidFile)) {
        if (active(record)) {
          try { if (record.child.kill()) await awaitClose(record); } catch { failed.push(record.name); }
        }
        failed.push(record.name);
        continue;
      }
      // Um postgres encerrado que deixou o pidfile não é uma parada limpa.
      // Preserve o lock para impedir que uma nova instância adote o cluster.
      if (record.name === 'postgres' && !active(record) && fs.existsSync(pidFile)) {
        failed.push(record.name);
        continue;
      }
      if (!active(record)) continue;
      try {
        if (record.name === 'postgres') {
          // Cancelamento pode preceder postmaster.pid. Dar um prazo limitado
          // ao filho registrado para publicar o arquivo e permitir pg_ctl.
          if (!record.pgReady && !fs.existsSync(pidFile)) {
            const deadline = Date.now() + Math.min(config.shutdownTimeoutMs, 1000);
            while (active(record) && !fs.existsSync(pidFile) && Date.now() < deadline) {
              await sleep(Math.min(config.pollIntervalMs, 25));
            }
            if (!active(record)) {
              await awaitClose(record);
              if (fs.existsSync(pidFile)) { record.cleanupBlocked = true; failed.push(record.name); }
              continue;
            }
            if (!fs.existsSync(pidFile)) {
              // Nunca procurar/matar PID numérico, nem adotar processo externo.
              // Fallback exclusivo ao ChildProcess registrado, ainda pré-readiness.
              if (!record.child.kill()) throw error('E_STOP');
              await awaitClose(record);
              // Arquivo surgido na corrida fica preservado para recuperação explícita.
              if (fs.existsSync(pidFile)) {
                record.cleanupBlocked = true;
                throw error('E_STOP');
              }
              continue;
            }
          }
          if (!ownsPostgres(record)) throw error('E_STOP');
          const result = await deps.stopPostgres({ pgBin: config.pgBin, cluster: config.dirs.pgdata,
            timeoutSeconds: Math.max(1, Math.ceil(config.shutdownTimeoutMs / 1000)) },
          (binary, args, options) => deps.spawn(binary, args,
            { ...options, variables: { COMSPEC: comspec } }).completion);
          if (!result.ok) throw error('E_STOP');
        } else if (!record.child.kill()) throw error('E_STOP');
        await awaitClose(record);
      } catch { failed.push(record.name); }
    }
    failed.push(...children.filter(active).map(record => record.name));
    if (fs.existsSync(pidFile)) failed.push('postgres');
    if (failed.length) throw incomplete(failed);
    children.length = 0;
    if (lockToken !== null) {
      if (!fs.existsSync(lockFile)) {
        // Todos os filhos já foram encerrados. A ausência externa do lock não
        // autoriza manter estado morto em memória nem bloquear a recuperação.
        lockToken = null;
      } else {
        try {
          if (fs.readFileSync(lockFile, 'utf8') !== lockToken) throw error('E_STOP');
          fs.unlinkSync(lockFile); lockToken = null;
        } catch { throw incomplete(['lock']); }
      }
    }
    secrets = undefined;
    childFailed = false;
    lastChildDiagnostic = undefined;
  }

  async function start({ signal } = {}) {
    if (boot || stopping) throw error('E_BUSY');
    refreshRunning();
    if (childFailed) throw childExit();
    if (running) return { ...config.ports };
    if (lockToken) throw error('E_BUSY');
    cancelled = signal?.aborted ?? false;
    const abort = () => { cancelled = true; };
    signal?.addEventListener('abort', abort, { once: true });
    boot = (async () => {
      try {
        check();
        if (fs.existsSync(lockFile) || fs.existsSync(pidFile)) throw error('E_BUSY');
        const version = path.join(config.dirs.pgdata, 'PG_VERSION');
        const initialized = fs.existsSync(version);
        if (initialized && (fs.readFileSync(version, 'utf8').trim() !== '17'
          || !fs.existsSync(secretFile))) throw error('E_CLUSTER');
        if (!initialized && fs.readdirSync(config.dirs.pgdata).length) throw error('E_CLUSTER');
        await deps.checkPorts(config.ports); check();
        await deps.protectAcl(config.dirs.root); check();
        const token = randomUUID();
        fs.writeFileSync(lockFile, token, { flag: 'wx', mode: 0o600 }); lockToken = token;
        secrets = loadOrCreateSecrets(secretFile);
        if (!/^[a-f0-9]{48}$/.test(secrets.dbPassword) || !/^[a-f0-9]{96}$/.test(secrets.jwtSecret)) {
          throw error('E_SECRETS');
        }
        if (!initialized) {
          const pwfile = path.join(config.dirs.root, `.initdb-${randomUUID()}.pw`);
          fs.writeFileSync(pwfile, `${secrets.dbPassword}\n`, { flag: 'wx', mode: 0o600 });
          try {
            const init = launch('initdb', runtime.windowsExecutable(config.pgBin, 'initdb.exe'),
              ['-D', config.dirs.pgdata, '-U', 'postgres', '-E', 'UTF8', '--auth=scram-sha-256', `--pwfile=${pwfile}`],
              { COMSPEC: comspec });
            const deadline = Date.now() + config.readinessTimeoutMs;
            while (!init.closed) { check(); if (Date.now() > deadline) throw error('E_READINESS'); await sleep(config.pollIntervalMs); }
            if (!(await init.completion).ok) throw error('E_INITDB');
          } finally { fs.unlinkSync(pwfile); }
        }
        const pg = launch('postgres', runtime.windowsExecutable(config.pgBin, 'postgres.exe'),
          ['-D', config.dirs.pgdata, '-p', String(config.ports.postgres), '-c', 'listen_addresses=127.0.0.1',
            '-c', 'password_encryption=scram-sha-256', '-c', 'logging_collector=off',
            // Mantém a região principal pequena para máquinas Windows com
            // limite de memória compartilhada mais restritivo.
            '-c', 'shared_buffers=32MB',
            // O pacote PostgreSQL EDB para Windows expõe somente a implementação
            // nativa `windows` para a memória compartilhada. O diretório já foi
            // protegido pelo ACL antes do processo ser iniciado.
            '-c', 'shared_memory_type=windows', '-c', 'dynamic_shared_memory_type=windows',
            // Large pages require a Windows privilege that a normal desktop
            // user does not have; avoid a failed fallback on restricted hosts.
            '-c', 'huge_pages=off']);
        await waitReady(async () => ownsPostgres(pg)
          && await deps.listenerOwned(pg.child.pid, config.ports.postgres) && await withPg(async client => {
          const r = await client.query("select current_setting('data_directory') as data_directory");
          return samePath(r.rows[0].data_directory, config.dirs.pgdata);
        }));
        pg.pgReady = true;
        await deps.bootstrapRoles(withPg, secrets.dbPassword); check();
        const dbUrl = user => `postgres://${user}:${encodeURIComponent(secrets.dbPassword)}@127.0.0.1:${config.ports.postgres}/postgres`;
        const auth = launch('gotrue', config.gotrue, [], {
          GOTRUE_API_HOST: '127.0.0.1', PORT: String(config.ports.gotrue),
          GOTRUE_API_PORT: String(config.ports.gotrue), API_EXTERNAL_URL: `http://127.0.0.1:${config.ports.gotrue}`,
          GOTRUE_DB_DRIVER: 'postgres', GOTRUE_DB_NAMESPACE: 'auth',
          GOTRUE_DB_DATABASE_URL: dbUrl('supabase_auth_admin'), GOTRUE_DB_MIGRATIONS_PATH: config.gotrueMigrations,
          GOTRUE_SITE_URL: config.siteUrl, GOTRUE_URI_ALLOW_LIST: `${config.siteUrl},${config.siteUrl}/auth/callback`,
          GOTRUE_JWT_SECRET: secrets.jwtSecret, GOTRUE_JWT_EXP: '3600', GOTRUE_JWT_AUD: 'authenticated',
          GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated', GOTRUE_JWT_ADMIN_ROLES: 'service_role',
          GOTRUE_DISABLE_SIGNUP: 'false', GOTRUE_EXTERNAL_EMAIL_ENABLED: 'true',
          GOTRUE_EXTERNAL_PHONE_ENABLED: 'false', GOTRUE_MAILER_AUTOCONFIRM: 'true',
          GOTRUE_SMTP_ADMIN_EMAIL: 'admin@dz23.local', GOTRUE_SMTP_SENDER_NAME: 'DZ23',
          GOTRUE_MAILER_URLPATHS_CONFIRMATION: '/verify', GOTRUE_MAILER_URLPATHS_RECOVERY: '/verify',
          GOTRUE_MAILER_URLPATHS_INVITE: '/verify', GOTRUE_MAILER_URLPATHS_EMAIL_CHANGE: '/verify',
        });
        await waitReady(async () => await deps.listenerOwned(auth.child.pid, config.ports.gotrue)
          && await deps.httpHealthy(`http://127.0.0.1:${config.ports.gotrue}/health`)
          && await withPg(async client => (await client.query("select to_regclass('auth.users') is not null as ready")).rows[0].ready));
        // Não aplica schema de produto, skills, gateway nem frontend nesta fatia mínima.
        const rest = launch('postgrest', config.postgrest, [], {
          PGRST_DB_URI: dbUrl('authenticator'), PGRST_DB_SCHEMAS: 'public', PGRST_DB_ANON_ROLE: 'anon',
          PGRST_JWT_SECRET: secrets.jwtSecret, PGRST_SERVER_HOST: '127.0.0.1',
          PGRST_SERVER_PORT: String(config.ports.postgrest),
        });
        await waitReady(async () => await deps.listenerOwned(rest.child.pid, config.ports.postgrest)
          && await deps.httpHealthy(`http://127.0.0.1:${config.ports.postgrest}/`));
        check();
        if (!requiredAlive()) throw childExit();
        running = true;
        lastChildDiagnostic = undefined;
        return { ...config.ports };
      } catch (cause) {
        // Um segundo supervisor que perdeu a corrida de lock não possui
        // processos nem estado para limpar; nunca deve tocar no pidfile do
        // primeiro supervisor.
        if (lockToken !== null || children.length) await stopOwned();
        const allowed = ['E_BUSY', 'E_CLUSTER', 'E_SECRETS', 'E_CANCELLED', 'E_READINESS', 'E_CHILD_EXIT', 'E_INITDB', 'E_PORT_BUSY', 'E_ACL', 'E_STOP'];
        const wrapped = error(allowed.includes(cause?.code) ? cause.code : 'E_START');
        if (cause?.diagnostic) wrapped.diagnostic = cause.diagnostic;
        if (cause?.cleanup) wrapped.cleanup = cause.cleanup;
        throw wrapped;
      } finally { signal?.removeEventListener('abort', abort); }
    })();
    try { return await boot; } finally { boot = null; }
  }

  async function stop() {
    cancelled = true;
    running = false;
    if (stopping) return stopping;
    stopping = (async () => { if (boot) await boot.catch(() => {}); await stopOwned(); })();
    try { return await stopping; } finally { stopping = null; }
  }

  return { start, stop, withPg: async fn => {
    refreshRunning();
    if (!running) throw error('E_NOT_STARTED');
    try { return await withPg(fn); } catch { throw error('E_DATABASE'); }
  } };
}

module.exports = {
  createNativeServices, validateOptions, protectDataAcl, checkPorts, httpHealthy,
  listenerOwned, netstatListenerOwned,
};

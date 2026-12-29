// Execute somente depois da confirmação dos binários pelo orquestrador.
// Não instala, baixa ou compila nada. Usa cluster sintético exclusivo.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const { randomUUID, createHash } = require('node:crypto');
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

async function main(argv) {
  const input = args(argv);
  if (process.platform !== 'win32') throw new Error('E_WINDOWS_REQUIRED');
  const chosen = new Set();
  while (chosen.size < 4) {
    const port = await freePort();
    if (port !== 51323) chosen.add(port); // AP30 permanece intocada.
  }
  const [postgres, gotrue, postgrest, site] = [...chosen];
  const ports = { postgres, gotrue, postgrest };
  console.log(JSON.stringify({ phase: 'allocated', ports }));
  const lan = [...new Set(Object.values(os.networkInterfaces()).flat()
    .filter(item => item && !item.internal && item.family === 'IPv4').map(item => item.address))];
  // Só testa os IPs da própria máquina e as três portas exclusivas do smoke.
  // Se houver listener prévio, aborta antes de iniciar ou conectar a qualquer serviço.
  for (const host of lan) for (const port of Object.values(ports)) await addressUnused(host, port);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dz23-ap02-native-smoke-'));
  const dirs = { root, pgdata: path.join(root, 'pgdata'), storage: path.join(root, 'storage') };
  fs.mkdirSync(dirs.pgdata); fs.mkdirSync(dirs.storage);
  let services;
  let stopped = true;
  let passed = false;
  let failed = false;
  const report = { health: false, restart: false, secretsPersisted: false,
    localNetwork: 'NOT_VERIFIED', cleanup: false };
  try {
    services = createNativeServices({ ...input, dirs, ports, siteUrl: `http://127.0.0.1:${site}` });
    stopped = false;
    await services.start();
    const marker = randomUUID();
    await services.withPg(async client => {
      const version = Number((await client.query('show server_version_num')).rows[0].server_version_num);
      if (version < 170000 || version >= 180000) throw new Error('E_VERSION');
      await client.query('create table public.dz23_ap02_smoke (id integer primary key, value text not null)');
      await client.query('insert into public.dz23_ap02_smoke values (1, $1)', [marker]);
    });
    if (!await httpHealthy(`http://127.0.0.1:${gotrue}/health`)
        || !await httpHealthy(`http://127.0.0.1:${postgrest}/`)) throw new Error('E_HEALTH');
    report.health = true;
    const fingerprint = () => createHash('sha256').update(fs.readFileSync(path.join(root, 'secrets.json'))).digest('hex');
    const before = fingerprint();
    await services.stop(); stopped = true;
    await checkPorts(ports);
    stopped = false;
    await services.start();
    const persisted = await services.withPg(async client =>
      (await client.query('select value from public.dz23_ap02_smoke where id = 1')).rows[0]?.value);
    if (persisted !== marker || fingerprint() !== before) throw new Error('E_PERSISTENCE');
    if (!await httpHealthy(`http://127.0.0.1:${gotrue}/health`)
        || !await httpHealthy(`http://127.0.0.1:${postgrest}/`)) throw new Error('E_RESTART_HEALTH');
    report.restart = true; report.secretsPersisted = true;
    const networkResults = [];
    for (const host of lan) for (const port of Object.values(ports)) {
      networkResults.push(await refusesConnection(host, port));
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
    failed = true;
    throw cause;
  } finally {
    if (services && !stopped) { await services.stop(); stopped = true; }
    if (stopped) {
      // Alvo criado por mkdtemp nesta execução; nunca uma pasta recebida por argumento.
      if (path.dirname(root) !== path.resolve(os.tmpdir())
          || !path.basename(root).startsWith('dz23-ap02-native-smoke-')) throw new Error('E_CLEANUP_TARGET');
      fs.rmSync(root, { recursive: true, force: true });
      report.cleanup = !fs.existsSync(root);
    }
    console.log(JSON.stringify({ result: failed ? 'FAIL' : passed && report.cleanup ? 'PASS' : 'PARTIAL', ports, ...report }));
  }
  if (!passed) process.exitCode = 2;
}

if (require.main === module) main(process.argv.slice(2)).catch(cause => {
  const candidate = cause?.code ?? cause?.message;
  const code = typeof candidate === 'string' && /^E_[A-Z_]{1,40}$/.test(candidate) ? candidate : 'E_SMOKE';
  const diagnostic = cause?.diagnostic && JSON.stringify(cause.diagnostic);
  console.error(`Smoke Windows não concluído: ${code}.${diagnostic ? ` Diagnóstico sanitizado: ${diagnostic}.` : ''} Nenhum diagnóstico bruto é publicado.`);
  process.exitCode = 1;
});
module.exports = { main, args, refusesConnection };

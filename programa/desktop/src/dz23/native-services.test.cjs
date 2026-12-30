const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { createNativeServices, validateOptions, netstatListenerOwned } = require('./native-services.cjs');

// Runners sintéticos: estes testes NÃO executam PostgreSQL nem outros binários.
function fixture(t, overrides = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dz23-native-unit-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const bin = path.join(root, 'bin');
  const data = path.join(root, 'data');
  for (const d of [bin, data, path.join(data, 'pgdata'), path.join(data, 'storage'),
    path.join(root, 'migrations')]) fs.mkdirSync(d);
  for (const name of ['postgres.exe', 'initdb.exe', 'pg_ctl.exe', 'gotrue.exe', 'postgrest.exe']) {
    fs.writeFileSync(path.join(bin, name), 'fixture, não executar');
  }
  const options = {
    pgBin: bin, gotrue: path.join(bin, 'gotrue.exe'), postgrest: path.join(bin, 'postgrest.exe'),
    gotrueMigrations: path.join(root, 'migrations'),
    dirs: { root: data, pgdata: path.join(data, 'pgdata'), storage: path.join(data, 'storage') },
    ports: { postgres: 34810, gotrue: 34811, postgrest: 34812 },
    siteUrl: 'http://127.0.0.1:34815', readinessTimeoutMs: 60, pollIntervalMs: 2,
    shutdownTimeoutMs: 250,
  };
  const events = [];
  const launched = [];
  let nextPid = 50000;
  const deps = {
    protectAcl: async () => { events.push('acl'); },
    checkPorts: async () => { events.push('ports'); },
    httpHealthy: async () => true,
    listenerOwned: async () => true,
    bootstrapRoles: async (withPg, password) => {
      events.push('roles');
      assert.ok(password.length > 20);
      await withPg(c => c.query('select 1'));
    },
    Client: class {
      constructor(config) { this.config = config; }
      async connect() { assert.equal(this.config.host, '127.0.0.1'); }
      async query(sql) {
        return { rows: [{ data_directory: options.dirs.pgdata, ready: true }] };
      }
      async end() {}
    },
    spawn: (binary, args, childOptions) => {
      const name = path.basename(binary, '.exe').toLowerCase();
      events.push(name);
      assert.equal(childOptions.logFile, undefined);
      assert.equal(childOptions.variables?.UNRELATED_SECRET, undefined);
      const child = new EventEmitter();
      child.pid = nextPid++;
      child.exitCode = null;
      child.signalCode = null;
      let done;
      const completion = new Promise(resolve => { done = resolve; });
      const finish = (ok = true) => {
        child.exitCode = ok ? 0 : 1;
        done({ ok, exitCode: child.exitCode, signal: null, error: null });
      };
      child.kill = () => { events.push(`stop:${name}`); finish(); return true; };
      launched.push({ name, args, childOptions, child, finish });
      if (name === 'initdb') {
        fs.writeFileSync(path.join(options.dirs.pgdata, 'PG_VERSION'), '17\n');
        queueMicrotask(finish);
      }
      if (name === 'postgres') {
        fs.writeFileSync(path.join(options.dirs.pgdata, 'postmaster.pid'),
          `${child.pid}\n${options.dirs.pgdata}\n`);
      }
      return { child, completion };
    },
    stopPostgres: async () => {
      events.push('stop:postgres');
      launched.filter(p => p.name === 'postgres').at(-1).finish();
      fs.unlinkSync(path.join(options.dirs.pgdata, 'postmaster.pid'));
      return { ok: true };
    },
    ...overrides,
  };
  return { options, deps, events, launched, root };
}

test('valida portas distintas, caminhos explícitos e redirect estritamente local', t => {
  const { options } = fixture(t);
  assert.throws(() => validateOptions({ ...options, ports: { ...options.ports, gotrue: 0 } }));
  assert.throws(() => validateOptions({ ...options, ports: { ...options.ports, gotrue: 34810 } }));
  assert.throws(() => validateOptions({ ...options, siteUrl: 'http://0.0.0.0:34815' }));
  assert.throws(() => validateOptions({ ...options, siteUrl: 'http://127.0.0.1:34815/*' }));
  assert.throws(() => validateOptions({ ...options, gotrue: 'gotrue.exe' }));
});

test('ACL antes de segredos; SCRAM; bootstrap existente; ordem e restart persistente', async t => {
  const f = fixture(t);
  f.deps.protectAcl = async () => {
    assert.equal(fs.existsSync(path.join(f.options.dirs.root, 'secrets.json')), false);
    f.events.push('acl');
  };
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  const secretFile = path.join(f.options.dirs.root, 'secrets.json');
  const first = fs.readFileSync(secretFile, 'utf8');
  assert.ok(f.events.indexOf('acl') < f.events.indexOf('initdb'));
  assert.ok(f.events.indexOf('roles') < f.events.indexOf('gotrue'));
  assert.ok(f.launched[0].args.includes('--auth=scram-sha-256'));
  assert.equal(f.launched.find(p => p.name === 'postgres').args.includes(''), false);
  assert.ok(f.launched.find(p => p.name === 'postgres').args.includes('shared_buffers=32MB'));
  assert.ok(f.launched.find(p => p.name === 'postgres').args.includes('shared_memory_type=windows'));
  assert.ok(f.launched.find(p => p.name === 'postgres').args.includes('dynamic_shared_memory_type=windows'));
  assert.ok(f.launched.find(p => p.name === 'postgres').args.includes('huge_pages=off'));
  assert.equal(f.launched[0].childOptions.variables.COMSPEC,
    path.join(process.env.SystemRoot, 'System32', 'cmd.exe'));
  assert.equal(f.launched.find(p => p.name === 'postgres').childOptions.variables.COMSPEC,
    path.join(process.env.SystemRoot, 'System32', 'cmd.exe'));
  const auth = f.launched.find(p => p.name === 'gotrue').childOptions.variables;
  assert.equal(auth.GOTRUE_API_HOST, '127.0.0.1');
  assert.ok(!auth.GOTRUE_URI_ALLOW_LIST.includes('*'));
  const api = f.launched.find(p => p.name === 'postgrest').childOptions.variables;
  assert.equal(api.PGRST_SERVER_HOST, '127.0.0.1');
  for (const service of ['initdb', 'postgres', 'gotrue', 'postgrest']) {
    const launched = f.launched.find(p => p.name === service);
    assert.equal(launched.childOptions.variables.STORAGE_DRIVER, 'fs');
    assert.equal(launched.childOptions.variables.STORAGE_FS_ROOT, f.options.dirs.storage);
    const probe = path.join(f.options.dirs.storage, `${service}.probe`);
    fs.writeFileSync(probe, `storage-${service}`);
    assert.equal(fs.readFileSync(probe, 'utf8'), `storage-${service}`);
    fs.rmSync(probe);
  }
  await services.stop();
  assert.deepEqual(f.events.filter(e => e.startsWith('stop:')),
    ['stop:postgrest', 'stop:gotrue', 'stop:postgres']);
  f.deps.protectAcl = async () => {};
  const restarted = createNativeServices(f.options, f.deps);
  await restarted.start();
  assert.equal(f.launched.filter(p => p.name === 'initdb').length, 1);
  assert.equal(fs.readFileSync(secretFile, 'utf8'), first);
  await restarted.stop();
});

test('ACL recusada não cria segredos nem processos e não divulga erro bruto', async t => {
  const f = fixture(t, { protectAcl: async () => { throw new Error('SID-e-SEGREDO'); } });
  await assert.rejects(createNativeServices(f.options, f.deps).start(), e =>
    !String(e).includes('SEGREDO') && !String(e).includes('SID-'));
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, 'secrets.json')), false);
  assert.equal(f.launched.length, 0);
});

test('conflito de porta não adota ou encerra serviço alheio', async t => {
  const f = fixture(t, { checkPorts: async () => { throw new Error('ocupada'); } });
  await assert.rejects(createNativeServices(f.options, f.deps).start());
  assert.equal(f.launched.length, 0);
  assert.equal(f.events.some(e => e.startsWith('stop:')), false);
});

test('cluster parcial ou com pidfile nunca é reinicializado nem apagado', async t => {
  for (const name of ['resto-de-initdb', 'postmaster.pid']) {
    const f = fixture(t);
    const existing = path.join(f.options.dirs.pgdata, name);
    fs.writeFileSync(existing, 'preservar');
    await assert.rejects(createNativeServices(f.options, f.deps).start());
    assert.equal(fs.readFileSync(existing, 'utf8'), 'preservar');
    assert.equal(f.launched.length, 0);
  }
});

test('cluster existente sem segredos não recebe credenciais novas', async t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.options.dirs.pgdata, 'PG_VERSION'), '17');
  await assert.rejects(createNativeServices(f.options, f.deps).start());
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, 'secrets.json')), false);
});

test('timeout de prontidão encerra somente os filhos iniciados em ordem inversa', async t => {
  const f = fixture(t, { httpHealthy: async () => false });
  await assert.rejects(createNativeServices(f.options, f.deps).start(), { code: 'E_READINESS' });
  assert.deepEqual(f.events.filter(e => e.startsWith('stop:')), ['stop:gotrue', 'stop:postgres']);
});

test('cancelamento durante readiness não inicia PostgREST', async t => {
  const controller = new AbortController();
  const f = fixture(t, { httpHealthy: async () => { controller.abort(); return false; } });
  const services = createNativeServices(f.options, f.deps);
  await assert.rejects(services.start({ signal: controller.signal }), { code: 'E_CANCELLED' });
  assert.equal(f.launched.some(p => p.name === 'postgrest'), false);
  await services.stop();
});

test('pidfile divergente impede pg_ctl; parada não confirmada mantém exclusão', async t => {
  const f = fixture(t);
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  fs.writeFileSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), '99999\noutro\n');
  await assert.rejects(services.stop(), { code: 'E_STOP' });
  assert.equal(f.events.includes('stop:postgres'), false);
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), true);
});

test('listener alheio nunca é aceito como saúde do serviço iniciado', async t => {
  const f = fixture(t, { listenerOwned: async () => false });
  await assert.rejects(createNativeServices(f.options, f.deps).start(), { code: 'E_READINESS' });
  assert.equal(f.launched.some(p => p.name === 'gotrue'), false);
});

test('fallback netstat aceita estados localizados do Windows e exige o PID correto', () => {
  assert.equal(
    netstatListenerOwned('  TCP    127.0.0.1:34811    0.0.0.0:0    ESCUTANDO       50000\r\n', 50000, 34811),
    true,
  );
  assert.equal(
    netstatListenerOwned('  TCP    127.0.0.1:34811    0.0.0.0:0    LISTENING       50001\r\n', 50000, 34811),
    false,
  );
});

test('dois supervisores para mesma pasta não compartilham segredos em boot concorrente', async t => {
  const f = fixture(t);
  const first = createNativeServices(f.options, f.deps);
  await first.start();
  await assert.rejects(createNativeServices(f.options, f.deps).start(), { code: 'E_BUSY' });
  await first.stop();
});

test('stop durante o boot aguarda cancelamento e não inicia os serviços seguintes', async t => {
  const f = fixture(t, { httpHealthy: async () => false });
  const services = createNativeServices(f.options, f.deps);
  const boot = services.start();
  const rejection = assert.rejects(boot, { code: 'E_CANCELLED' });
  await services.stop();
  await rejection;
  assert.equal(f.launched.some(p => p.name === 'postgrest'), false);
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), false);
});

test('falha assíncrona do filho durante readiness causa cleanup dos filhos próprios', async t => {
  const f = fixture(t);
  const spawn = f.deps.spawn;
  f.deps.spawn = (...args) => {
    const result = spawn(...args);
    if (path.basename(args[0]).toLowerCase() === 'gotrue.exe') {
      queueMicrotask(() => f.launched.at(-1).finish(false));
    }
    return result;
  };
  await assert.rejects(createNativeServices(f.options, f.deps).start(), { code: 'E_CHILD_EXIT' });
  assert.equal(f.events.includes('stop:postgres'), true);
});

test('smoke recusa execução sem liberação explícita antes de criar cluster', () => {
  const { args } = require('../../scripts/dz23/smoke-windows-services.cjs');
  assert.throws(() => args([]), /E_APPROVAL_OR_PATHS_REQUIRED/);
  assert.throws(() => args(['--approved-native-start', '--pg-bin', 'x']), /E_APPROVAL_OR_PATHS_REQUIRED/);
});

 test('smoke distingue recusa confirmada, conexão aceita e timeout sem inventar PASS', async () => {
  const { refusesConnection } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const attempt = event => {
    const socket = new EventEmitter();
    socket.destroy = () => {};
    socket.setTimeout = (_, callback) => {
      queueMicrotask(() => event === 'timeout' ? callback() :
        event === 'connect' ? socket.emit('connect') : socket.emit('error', { code: event }));
    };
    return refusesConnection('192.0.2.1', 34810, () => socket);
  };
  assert.equal(await attempt('ECONNREFUSED'), 'PASS');
  assert.equal(await attempt('connect'), 'FAIL');
  assert.equal(await attempt('timeout'), 'NOT_VERIFIED');
  assert.equal(await attempt('EHOSTUNREACH'), 'NOT_VERIFIED');
});

test('ACL real pode ser reaplicada com descendentes sem privilégio de auditoria', { skip: process.platform !== 'win32' }, async t => {
  const { protectDataAcl } = require('./native-services.cjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dz23-ap02-acl-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  try {
    await protectDataAcl(root);
    fs.mkdirSync(path.join(root, 'data'));
    fs.writeFileSync(path.join(root, 'data', 'synthetic'), 'somente fixture');
    await protectDataAcl(root);
    assert.equal(fs.readFileSync(path.join(root, 'data', 'synthetic'), 'utf8'), 'somente fixture');
  } catch (cause) {
    // GitHub-hosted Windows pode não conceder a política necessária para
    // icacls. Isso não vira PASS silencioso: fica SKIP explícito e a execução
    // local pode exigir a prova com DZ23_REQUIRE_REAL_ACL=1.
    if (cause?.code !== 'E_ACL' || process.env.DZ23_REQUIRE_REAL_ACL === '1') throw cause;
    t.skip('runner sem privilégio de ACL; executar com DZ23_REQUIRE_REAL_ACL=1 em Windows autorizado');
  }
});

test('NATIVE-01: término obrigatório pós-readiness invalida start e acesso ao banco', async t => {
  for (const name of ['postgres', 'gotrue', 'postgrest']) {
    const f = fixture(t);
    const services = createNativeServices(f.options, f.deps);
    await services.start();
    f.launched.find(p => p.name === name).finish(false);
    await assert.rejects(services.start(), { code: 'E_CHILD_EXIT' });
    await assert.rejects(services.withPg(() => assert.fail('não deve consultar')), { code: 'E_NOT_STARTED' });
    if (name === 'postgres') {
      await assert.rejects(services.stop(), { code: 'E_STOP' });
      fs.unlinkSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'));
    }
    await services.stop();
    assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), false);
  }
});

test('NATIVE-01: start recusa enquanto stop aguarda o encerramento de filho', async t => {
  const f = fixture(t);
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  const rest = f.launched.find(p => p.name === 'postgrest');
  rest.child.kill = () => true;
  const stopping = services.stop();
  try {
    await assert.rejects(services.start(), { code: 'E_BUSY' });
    await assert.rejects(services.withPg(() => assert.fail('não deve consultar')), { code: 'E_NOT_STARTED' });
  } finally { rest.finish(); await stopping; }
});

function cancelledBeforePid(t, terminate = true, delayedPid = false) {
  const f = fixture(t);
  const controller = new AbortController();
  const spawn = f.deps.spawn;
  f.deps.spawn = (...args) => {
    const handle = spawn(...args);
    if (path.basename(args[0]).toLowerCase() === 'postgres.exe') {
      const pg = f.launched.at(-1);
      const pidfile = path.join(f.options.dirs.pgdata, 'postmaster.pid');
      fs.unlinkSync(pidfile);
      pg.child.kill = () => { f.events.push('terminate:owned-pg'); if (terminate) pg.finish(); return terminate; };
      if (delayedPid) {
        const timer = setTimeout(() => fs.writeFileSync(pidfile, `${pg.child.pid}\n${f.options.dirs.pgdata}\n`), 5);
        t.after(() => clearTimeout(timer));
      }
      controller.abort();
    }
    return handle;
  };
  return { ...f, controller };
}

test('NATIVE-02: cancelamento antes do pidfile encerra somente filho próprio registrado', async t => {
  const f = cancelledBeforePid(t);
  const services = createNativeServices(f.options, f.deps);
  await assert.rejects(services.start({ signal: f.controller.signal }), { code: 'E_CANCELLED' });
  assert.equal(f.events.filter(e => e === 'terminate:owned-pg').length, 1);
  assert.equal(f.launched.find(p => p.name === 'postgres').child.exitCode, 0);
  assert.equal(f.launched.some(p => p.name === 'gotrue'), false);
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), false);
});

test('NATIVE-02: pidfile próprio tardio permite parada por pg_ctl sem término direto', async t => {
  const f = cancelledBeforePid(t, true, true);
  await assert.rejects(createNativeServices(f.options, f.deps).start({ signal: f.controller.signal }), { code: 'E_CANCELLED' });
  assert.equal(f.events.includes('stop:postgres'), true);
  assert.equal(f.events.includes('terminate:owned-pg'), false);
});

test('NATIVE-02: término não confirmado mantém lock e diagnóstico de limpeza incompleta', async t => {
  const f = cancelledBeforePid(t, false);
  const services = createNativeServices(f.options, f.deps);
  await assert.rejects(services.start({ signal: f.controller.signal }), e => {
    assert.equal(e.code, 'E_STOP');
    assert.deepEqual(e.cleanup, { complete: false, services: ['postgres'] });
    return true;
  });
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), true);
  await assert.rejects(services.start(), { code: 'E_BUSY' });
  f.launched.find(p => p.name === 'postgres').finish();
  await services.stop();
});

test('NATIVE-02: pidfile divergente pré-readiness nunca autoriza fallback direto', async t => {
  const f = fixture(t);
  const controller = new AbortController();
  const spawn = f.deps.spawn;
  f.deps.spawn = (...args) => {
    const handle = spawn(...args);
    if (path.basename(args[0]).toLowerCase() === 'postgres.exe') {
      fs.writeFileSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), '99999\nexterno\n');
      controller.abort();
    }
    return handle;
  };
  await assert.rejects(createNativeServices(f.options, f.deps).start({ signal: controller.signal }), { code: 'E_STOP' });
  assert.equal(f.events.includes('stop:postgres'), false);
  assert.equal(f.launched.find(p => p.name === 'postgres').child.exitCode, null);
  assert.equal(fs.readFileSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), 'utf8'), '99999\nexterno\n');
});

test('NATIVE-02: PG anteriormente pronto não recebe término direto se pidfile desaparecer', async t => {
  const f = fixture(t);
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  fs.rmSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), { force: true });
  assert.equal(fs.existsSync(path.join(f.options.dirs.pgdata, 'postmaster.pid')), false);
  await assert.rejects(services.stop(), { code: 'E_STOP' });
  assert.equal(f.events.includes('stop:postgres'), false);
  assert.equal(f.launched.find(p => p.name === 'postgres').child.exitCode, null);
});

test('NATIVE-02: pidfile surgido no término direto preserva limpeza incompleta até resolução', async t => {
  const f = cancelledBeforePid(t);
  const spawn = f.deps.spawn;
  f.deps.spawn = (...args) => {
    const handle = spawn(...args);
    if (path.basename(args[0]).toLowerCase() === 'postgres.exe') {
      const pg = f.launched.at(-1);
      pg.child.kill = () => {
        fs.writeFileSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), `${pg.child.pid}\n${f.options.dirs.pgdata}\n`);
        pg.finish(); return true;
      };
    }
    return handle;
  };
  const services = createNativeServices(f.options, f.deps);
  await assert.rejects(services.start({ signal: f.controller.signal }), { code: 'E_STOP' });
  await assert.rejects(services.stop(), { code: 'E_STOP' });
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), true);
  assert.equal(fs.existsSync(path.join(f.options.dirs.pgdata, 'postmaster.pid')), true);
  fs.rmSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), { force: true });
  assert.equal(fs.existsSync(path.join(f.options.dirs.pgdata, 'postmaster.pid')), false);
  await services.stop();
});

test('NATIVE-02: postgres encerrado com pidfile residual bloqueia cleanup e restart', async t => {
  const f = fixture(t);
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  f.launched.find(p => p.name === 'postgres').finish(false);
  await assert.rejects(services.start(), { code: 'E_CHILD_EXIT' });
  await assert.rejects(services.stop(), e => {
    assert.equal(e.code, 'E_STOP');
    assert.deepEqual(e.cleanup, { complete: false, services: ['postgres'] });
    return true;
  });
  assert.equal(fs.existsSync(path.join(f.options.dirs.pgdata, 'postmaster.pid')), true);
  assert.equal(fs.existsSync(path.join(f.options.dirs.root, '.native-services.lock')), true);
  fs.unlinkSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'));
  await services.stop();
});

test('NATIVE-02: lock removido durante parada não deixa estado morto em memória', async t => {
  const f = fixture(t);
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  fs.unlinkSync(path.join(f.options.dirs.root, '.native-services.lock'));
  await services.stop();
  await services.start();
  await services.stop();
});

test('NATIVE-02: supervisor sem lock não declara pidfile de outra instância como próprio', async t => {
  const f = fixture(t);
  fs.writeFileSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'), '99999\n' + f.options.dirs.pgdata);
  const services = createNativeServices(f.options, f.deps);
  await services.stop();
  assert.equal(fs.existsSync(path.join(f.options.dirs.pgdata, 'postmaster.pid')), true);
  assert.deepEqual(f.events, []);
});

test('NATIVE-02: saída pós-readiness preserva diagnóstico estruturado no próximo start', async t => {
  const f = fixture(t);
  const services = createNativeServices(f.options, f.deps);
  await services.start();
  f.launched.find(p => p.name === 'gotrue').finish(false);
  await new Promise(resolve => setImmediate(resolve));
  await assert.rejects(services.start(), err => {
    assert.equal(err.code, 'E_CHILD_EXIT');
    assert.ok(Array.isArray(err.diagnostic?.children));
    assert.ok(err.diagnostic.children.some(child => child.name === 'gotrue' && child.exitCode === 1));
    return true;
  });
  await services.stop().catch(() => {});
  const originalSpawn = f.deps.spawn;
  f.deps.spawn = (...args) => {
    const handle = originalSpawn(...args);
    if (path.basename(args[0], '.exe').toLowerCase() === 'postgrest') {
      queueMicrotask(() => f.launched.at(-1).finish(false));
    }
    return handle;
  };
  const restarted = createNativeServices(f.options, f.deps);
  await assert.rejects(restarted.start(), err => {
    assert.equal(err.code, 'E_CHILD_EXIT');
    assert.ok(err.diagnostic.children.some(child => child.name === 'postgrest' && child.exitCode === 1));
    assert.equal(err.diagnostic.children.some(child => child.name === 'gotrue' && child.exitCode === 1), false);
    return true;
  });
  await restarted.stop().catch(() => {});
});

function smokeRetryFixture(t, failures = [], settings = {}) {
  const roots = [], calls = [], output = [];
  let port = 35000;
  const deps = {
    freePort: async () => ++port,
    portSnapshot: async () => ({ status: 'OBSERVED', services: [] }),
    networkInterfaces: () => ({ fixture: [{ internal: false, family: 'IPv4', address: '192.0.2.1' }] }),
    addressUnused: async () => {}, checkPorts: async () => {},
    httpHealthy: async () => true, refusesConnection: async () => settings.network ?? 'PASS',
    emit: value => output.push(value),
    createNativeServices: options => {
      roots.push(options.dirs.root);
      calls.push({ ports: options.ports, siteUrl: options.siteUrl });
      const index = roots.length - 1;
      let starts = 0, marker;
      return {
        start: async () => {
          starts++;
          if (failures[index] && starts === (settings.failOnRestart ? 2 : 1)) throw failures[index];
          fs.writeFileSync(path.join(options.dirs.root, 'secrets.json'), 'fixture persistente');
        },
        stop: async () => { if (settings.stopFailure) throw settings.stopFailure; },
        withPg: async fn => fn({ query: async (sql, params) => {
          if (settings.healthFailure) throw settings.healthFailure;
          if (sql.startsWith('show')) return { rows: [{ server_version_num: '170000' }] };
          if (sql.startsWith('insert')) marker = params[0];
          return { rows: [{ value: marker }] };
        } }),
      };
    },
  };
  t.after(() => { for (const root of roots) {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('dz23-ap02-native-smoke-'));
    fs.rmSync(root, { recursive: true, force: true });
  } });
  return { deps, roots, calls, output };
}
const startupExit = () => Object.assign(new Error('não publicar SEGREDO'), {
  code: 'E_CHILD_EXIT', diagnostic: { stderr: 'SEGREDO', children: [
    { name: 'postgres', exitCode: 1, signal: null, closed: true, active: false, ok: false, raw: 'SEGREDO' },
  ] },
});

test('SMOKE-RETRY: falha de startup limpa antes de repetir; terceira tentativa completa passa', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const f = smokeRetryFixture(t, [startupExit(), startupExit()]);
  const factory = f.deps.createNativeServices;
  f.deps.createNativeServices = options => {
    assert.ok(f.roots.every(root => !fs.existsSync(root)), 'cleanup obrigatório antes da tentativa seguinte');
    return factory(options);
  };
  const result = await runSmoke({}, f.deps);
  assert.equal(result.result, 'PASS'); assert.equal(result.exitCode, 0);
  assert.equal(result.retryCount, 2); assert.equal(result.recovered, true);
  assert.deepEqual(result.attempts.map(a => a.result), ['FAIL', 'FAIL', 'PASS']);
  assert.equal(new Set(f.roots).size, 3);
  assert.equal(new Set(f.calls.flatMap(c => [...Object.values(c.ports), Number(new URL(c.siteUrl).port)])).size, 12);
  assert.ok(f.roots.every(root => !fs.existsSync(root)));
  assert.equal(JSON.stringify(f.output).includes('SEGREDO'), false);
  assert.equal(result.attempts[0].diagnostic.children[0].exitCode, 1);
});

test('SMOKE-RETRY: três falhas encerram FAIL sem quarta tentativa', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const f = smokeRetryFixture(t, [startupExit(), startupExit(), startupExit()]);
  const r = await runSmoke({}, f.deps);
  assert.equal(r.result, 'FAIL'); assert.equal(r.exitCode, 1); assert.equal(r.retryCount, 2);
  assert.equal(f.calls.length, 3); assert.ok(r.attempts.every(a => a.cleanup && a.code === 'E_CHILD_EXIT'));
});

test('SMOKE-RETRY: configuração, ACL, segurança e cancelamento nunca repetem', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  for (const code of ['E_CONFIG', 'E_ACL', 'E_PORT_BUSY', 'E_SECRETS', 'E_CANCELLED', 'E_STOP']) {
    const f = smokeRetryFixture(t, [Object.assign(new Error('SEGREDO'), { code })]);
    const r = await runSmoke({}, f.deps);
    assert.equal(r.result, 'FAIL'); assert.equal(r.retryCount, 0); assert.equal(f.calls.length, 1);
  }
});

test('SMOKE-RETRY: cleanup incompleto bloqueia repetição e preserva pasta', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const f = smokeRetryFixture(t, [startupExit()], { stopFailure: Object.assign(new Error('SEGREDO'), { code: 'E_STOP' }) });
  const r = await runSmoke({}, f.deps);
  assert.equal(r.result, 'FAIL'); assert.equal(r.exitCode, 1); assert.equal(r.retryCount, 0);
  assert.equal(r.cleanup, false); assert.equal(r.cleanupCode, 'E_STOP');
  assert.ok(fs.existsSync(f.roots[0])); assert.equal(f.calls.length, 1);
});

test('SMOKE-RETRY: E_CHILD_EXIT fora de startup e rede inconclusiva não repetem', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const f = smokeRetryFixture(t, [], { healthFailure: startupExit() });
  const failed = await runSmoke({}, f.deps);
  assert.equal(failed.result, 'FAIL'); assert.equal(failed.retryCount, 0);
  const g = smokeRetryFixture(t, [], { network: 'NOT_VERIFIED' });
  const partial = await runSmoke({}, g.deps);
  assert.equal(partial.result, 'PARTIAL'); assert.equal(partial.exitCode, 2); assert.equal(partial.retryCount, 0);
});

test('SMOKE-RETRY: startup do restart também repete o ciclo inteiro', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const f = smokeRetryFixture(t, [startupExit()], { failOnRestart: true });
  const r = await runSmoke({}, f.deps);
  assert.equal(r.result, 'PASS'); assert.equal(r.retryCount, 1);
  assert.equal(r.attempts[0].stage, 'restart-startup'); assert.equal(r.restart, true);
});

test('SMOKE-RETRY: diagnóstico classifica somente categorias conhecidas, sem texto bruto', () => {
  const { sanitizeDiagnosticText, startupCategories } = require('../../scripts/dz23/smoke-windows-services.cjs');
  assert.deepEqual(startupCategories('FATAL: could not bind IPv4 address: Address already in use SEGREDO'), ['port_bind', 'fatal_error']);
  assert.deepEqual(startupCategories('Permission denied SEGREDO'), ['permission_denied']);
  assert.deepEqual(startupCategories('unrecognized configuration parameter SEGREDO'), ['configuration_error']);
  assert.deepEqual(startupCategories('FATAL: could not create shared memory segment SEGREDO'), ['shared_memory_error', 'fatal_error', 'filesystem_error']);
  assert.deepEqual(startupCategories('could not open postmaster.pid SEGREDO'), ['lock_file_error', 'filesystem_error']);
  assert.deepEqual(startupCategories('The code execution cannot proceed because a DLL was not found'), ['runtime_dependency_error']);
  assert.deepEqual(startupCategories('The specified procedure could not be found'), ['runtime_dependency_error']);
  assert.deepEqual(startupCategories('could not access the server configuration file SEGREDO'), ['configuration_error']);
  assert.deepEqual(startupCategories('could not create shared memory segment: error code 1455'), ['shared_memory_error', 'filesystem_error']);
  assert.deepEqual(startupCategories('falha desconhecida SEGREDO'), []);
  const safe = sanitizeDiagnosticText('password=abc123 https://example.test/x C:\\Users\\lmpra\\segredo.txt 1234567890');
  assert.doesNotMatch(safe, /abc123|example\.test|lmpra|segredo\.txt/);
  assert.match(safe, /password=\[REDACTED\]/i);
  const spacedPath = sanitizeDiagnosticText('falha em C:\\Program Files\\PostgreSQL\\17\\bin\\postgres.exe, código 1');
  assert.doesNotMatch(spacedPath, /Program Files|PostgreSQL|postgres\.exe/);
});

test('SMOKE-RETRY: cleanup incompleto declarado na causa não é apagado por stop posterior', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const failure = Object.assign(startupExit(), { cleanup: { complete: false } });
  const f = smokeRetryFixture(t, [failure]);
  const r = await runSmoke({}, f.deps);
  assert.equal(r.retryCount, 0); assert.equal(r.result, 'FAIL');
  assert.equal(r.cleanupCode, 'E_CLEANUP_INCOMPLETE'); assert.ok(fs.existsSync(f.roots[0]));
});

test('SMOKE-RETRY: porta ocupada após falha impede remover pasta e repetir', async t => {
  const { runSmoke } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const f = smokeRetryFixture(t, [startupExit()]);
  let probes = 0;
  f.deps.checkPorts = async () => { if (++probes > 1) throw new Error('E_PORT_BUSY'); };
  const r = await runSmoke({}, f.deps);
  assert.equal(r.retryCount, 0); assert.equal(r.result, 'FAIL');
  assert.equal(r.cleanupCode, 'E_PORT_BUSY'); assert.ok(fs.existsSync(f.roots[0]));
});

test('SMOKE-RETRY: diagnóstico OS real identifica somente listener sintético próprio', { skip: process.platform !== 'win32' }, async t => {
  const net = require('node:net');
  const { portSnapshot } = require('../../scripts/dz23/smoke-windows-services.cjs');
  const servers = [];
  t.after(async () => { await Promise.all(servers.map(s => new Promise(resolve => s.close(resolve)))); });
  const ports = {};
  for (const service of ['postgres', 'gotrue', 'postgrest']) {
    const s = net.createServer(socket => socket.destroy());
    await new Promise((resolve, reject) => { s.once('error', reject); s.listen({ host: '127.0.0.1', port: 0, exclusive: true }, resolve); });
    servers.push(s); ports[service] = s.address().port;
  }
  const result = await portSnapshot(ports, [process.pid]);
  if (result.status === 'NOT_VERIFIED') {
    t.skip('Get-NetTCPConnection indisponível no runner; executar em Windows autorizado');
    return;
  }
  assert.equal(result.status, 'OBSERVED');
  assert.equal(result.services.length, 3);
  for (const service of result.services) {
    assert.equal(service.listeners, 1); assert.equal(service.owned, 1); assert.equal(service.nonLoopback, 0);
  }
  assert.equal(JSON.stringify(result).includes('127.0.0.1'), false);
});

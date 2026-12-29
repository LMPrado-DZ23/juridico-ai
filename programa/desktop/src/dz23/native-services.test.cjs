const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { createNativeServices, validateOptions } = require('./native-services.cjs');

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
  assert.equal(f.launched[0].childOptions.variables.COMSPEC,
    path.join(process.env.SystemRoot, 'System32', 'cmd.exe'));
  assert.equal(f.launched.find(p => p.name === 'postgres').childOptions.variables.COMSPEC,
    path.join(process.env.SystemRoot, 'System32', 'cmd.exe'));
  const auth = f.launched.find(p => p.name === 'gotrue').childOptions.variables;
  assert.equal(auth.GOTRUE_API_HOST, '127.0.0.1');
  assert.ok(!auth.GOTRUE_URI_ALLOW_LIST.includes('*'));
  const api = f.launched.find(p => p.name === 'postgrest').childOptions.variables;
  assert.equal(api.PGRST_SERVER_HOST, '127.0.0.1');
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
  fs.unlinkSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'));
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
  fs.unlinkSync(path.join(f.options.dirs.pgdata, 'postmaster.pid'));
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

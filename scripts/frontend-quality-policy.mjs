export function forbidden(file) {
  const name = file.split('/').at(-1);
  if (/^\.env(?:\.|$)/i.test(name) && !/^\.env\.(example|sample|template)$/i.test(name)) return true;
  return /(?:^|\/)(?:node_modules|dist|\.output|\.tanstack|\.git)(?:\/|$)/i.test(file) ||
    /\.(?:bak|orig|tmp|swp|pem|p12|pfx|key)$/i.test(name) || /^(?:id_rsa|id_ed25519)(?:\.|$)/i.test(name);
}

export function reachableFrom(roots, edges) {
  const pending = [...roots];
  const reachable = new Set();
  while (pending.length) {
    const file = pending.pop();
    if (reachable.has(file)) continue;
    reachable.add(file);
    for (const next of edges.get(file) ?? []) pending.push(next);
  }
  return reachable;
}

export function packageName(specifier) {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
}

export function validatePolicy(policy) {
  const errors = [];
  for (const section of ['files', 'dependencies', 'tooling', 'imports']) {
    const entries = policy?.[section];
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
      errors.push('seção inválida: ' + section);
      continue;
    }
    for (const [key, reason] of Object.entries(entries)) {
      if (!key.trim() || typeof reason !== 'string' || reason.trim().length < 20 ||
          reason.trim().split(/\s+/).length < 4) errors.push('justificativa inválida: ' + section + '/' + key);
    }
  }
  for (const key of Object.keys(policy ?? {})) {
    if (!['files', 'dependencies', 'tooling', 'imports'].includes(key)) errors.push('seção desconhecida: ' + key);
  }
  return errors;
}

export function addedExceptions(policy, baseline) {
  const errors = [];
  for (const section of ['files', 'dependencies', 'tooling', 'imports']) {
    for (const key of Object.keys(policy[section] ?? {})) {
      if (!Object.hasOwn(baseline[section] ?? {}, key)) errors.push('expansão de exceção: ' + section + '/' + key);
    }
  }
  return errors;
}

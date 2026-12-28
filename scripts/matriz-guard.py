"""Verifica integridade da matriz sem alterar estados. Python 3.

Limite de confiança: o runner, o workflow que invoca este guard e a versão
executada deste código devem ser protegidos pelo proprietário. O hash da
referência detecta alteração isolada do JSON, mas não protege contra uma
alteração coordenada do código e do hash. A validação de reviews depende da
API autenticada do GitHub e da integridade da identidade do proprietário.
O guard não atesta a proteção do workflow nem a configuração do repositório.
"""
import argparse
import csv
import io
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
def local_base():
    return git('merge-base', 'HEAD', 'origin/fase/web').decode().strip()


BASE = subprocess.check_output(['git', 'merge-base', 'HEAD', 'origin/fase/web'], cwd=ROOT).decode().strip()
FILES = {'frontend': 'docs/frontend/ACEITE.csv', 'produto': 'docs/MATRIZ_ACEITE.csv'}
GATES = {'G-WEB-1', 'G-WEB-2', 'G-WEB-3', 'G-MOB', 'G-DESK', 'PILOTO',
         'FECHAMENTO_PILOTO', 'G-ESC-1', 'G-ESC-2', 'POS_PILOTO'}
FIELDS = {'frontend': ('prioridade', 'requisito', 'teste', 'portao', 'resultado_esperado'),
          'produto': ('prioridade', 'requisito', 'persona', 'criterio_aceite', 'origem_plano', 'portao')}


def parse(text):
    reader = csv.DictReader(io.StringIO(text.lstrip('\ufeff'), newline=''))
    rows = list(reader)
    if not reader.fieldnames or len(set(reader.fieldnames)) != len(reader.fieldnames):
        raise ValueError('Cabeçalho inválido')
    if any(None in r or any(v is None for v in r.values()) for r in rows):
        raise ValueError('Linha CSV com quantidade inválida de campos')
    ids = [r['id'] for r in rows]
    if len(ids) != len(set(ids)):
        raise ValueError('ID duplicado')
    return {r['id']: r for r in rows}


def baseline():
    raw = subprocess.check_output(['git', 'show', f'{local_base()}:{FILES["frontend"]}'], cwd=ROOT)
    return parse(raw.decode('utf-8-sig'))


def validate(name, rows, reference, original):
    errors = []
    expected = set(reference) | set(original)
    for id_ in sorted(expected - set(rows)):
        errors.append(f'{name}: removido {id_}')
    for id_ in sorted(set(rows) - expected):
        errors.append(f'{name}: adição sem registro explícito {id_}')
    for id_, row in rows.items():
        if row.get('prioridade') not in {'MUST', 'SHOULD', 'COULD'} or row.get('portao') not in (GATES | ({'G-LOCAL'} if name == 'produto' else set())):
            errors.append(f'{name}: prioridade/portão inválido {id_}')
        ref = reference.get(id_, {})
        old = original.get(id_, {})
        for field in FIELDS[name]:
            # O SHA base não possuía portões válidos. A atribuição inicial é registrada no manifesto.
            source = ref if field in ref else old
            if field not in source or row.get(field) != source[field]:
                errors.append(f'{name}: alteração sem autorização registrada {id_}.{field}')
        if id_ not in original and not row.get('origem_plano') and name == 'produto':
            errors.append(f'{name}: origem ausente {id_}')
        if row.get('estado') == 'CI_VERIFIED':
            if not re.fullmatch(r'[0-9a-f]{40}', row.get('sha', '')) or row.get('nivel_ci') not in {'branch', 'portao'} or not run_id(row.get('evidencia', '')):
                errors.append(f'{name}: evidência CI incompleta {id_}')
    return errors


def run_id(evidence):
    urls = run_ids(evidence)
    return urls[0] if urls else None


def run_ids(evidence):
    return list(dict.fromkeys(re.findall(r'https://github\.com/LMPrado-DZ23/juridico-ai/actions/runs/(\d+)(?=[/?#\s),;\]]|$)', evidence, re.I)))


REFERENCE = ROOT / 'scripts/matriz-guard-reference.json'
REFERENCE_HASH = '9e04f59694855c2ef4842ab5567278631d4754431e2f2eeafe17755e6796a97b'
REPOSITORY = 'LMPrado-DZ23/juridico-ai'
CHECKPOINT = ROOT / 'docs/checkpoints/CHECKPOINT.md'
# Aprovações são verificadas exclusivamente por approved_records via API.
# PASS_MANUAL em texto livre não constitui aprovação.
MANUAL_IDS = {'ADV-01b', 'ADV-01c', 'ADV-08b', 'ADV-10b'}

def trusted_reference():
    raw = REFERENCE.read_bytes()
    # Git pode converter finais de linha no checkout.
    raw = raw.replace(b'\r\n', b'\n')
    if hashlib.sha256(raw).hexdigest() != REFERENCE_HASH:
        raise ValueError('Referência confiável alterada')
    return json.loads(raw)

def evidence_reference(value, sha, id_):
    """Exige um arquivo regular versionado no commit imutável informado."""
    if not valid_sha(sha) or not isinstance(value, str):
        return False
    if not re.fullmatch(r'docs/[A-Za-z0-9_/-]+\.md', value):
        return False
    if any(part in {'', '.', '..'} for part in value.split('/')):
        return False
    try:
        entry = git('ls-tree', sha, '--', value).decode().strip()
        if not re.fullmatch(r'100(?:644|755) blob [0-9a-f]{40}\t' + re.escape(value), entry):
            return False
        content = git('show', f'{sha}:{value}').decode('utf-8-sig')
        lines = content.splitlines()
        return (lines.count(f'REQUISITO: {id_}') == 1
                and lines.count('RESULTADO: PASS') == 1
                and sum(line.startswith('REQUISITO:') for line in lines) == 1
                and sum(line.startswith('RESULTADO:') for line in lines) == 1)
    except (subprocess.CalledProcessError, UnicodeError):
        return False


def manual_ok(id_, evidence=None, sha=None, delivered=None):
    """Valida o arquivo. A aprovação do delta completo é exigida separadamente."""
    return (id_ in MANUAL_IDS and valid_sha(sha) and valid_sha(delivered)
            and equivalent_inputs(sha, delivered) and evidence_reference(evidence, sha, id_))


def git_ancestor(sha, delivered):
    if not all(re.fullmatch(r'[0-9a-f]{40}', x or '') for x in (sha, delivered)):
        return False
    return subprocess.run(['git', 'merge-base', '--is-ancestor', sha, delivered],
                          cwd=ROOT, capture_output=True).returncode == 0

def equivalent_inputs(sha, delivered):
    """Somente metadados de aceite podem mudar após o run; código e demais entradas devem coincidir."""
    if not git_ancestor(sha, delivered):
        return False
    allowed = [*FILES.values(), 'docs/checkpoints/CHECKPOINT.md']
    return subprocess.run(
        ['git', 'diff', '--quiet', sha, delivered, '--', '.',
         *[f':(exclude){path}' for path in allowed]],
        cwd=ROOT, capture_output=True).returncode == 0


def verify_run(data, run, sha, level, branch=None, delivered=None, ancestor=git_ancestor, jobs=(), requirement=None, equivalent=equivalent_inputs):
    if (str(data.get('id')) != run or data.get('head_sha') != sha
            or data.get('status') != 'completed' or data.get('conclusion') != 'success'):
        return False
    if not branch or data.get('head_branch') != branch or not re.match(r'^(fase|fatia)/', branch):
        return False
    if (data.get('repository', {}).get('full_name', '').casefold() != REPOSITORY.casefold()
            or data.get('head_repository', {}).get('full_name', '').casefold() != REPOSITORY.casefold()):
        return False
    if data.get('event') not in {'push', 'workflow_dispatch'} or not ancestor(sha, delivered) or not equivalent(sha, delivered):
        return False
    # O portão protegido exige atestado de aprovação humana verificável.
    if level != 'branch':
        return False
    # A associação é explícita e fechada por requisito. O nome do workflow e
    # o passo executado devem corresponder ao contrato registrado abaixo.
    rule = CI_RULES.get(requirement)
    if not rule or data.get('path', '').split('@')[0] != rule[0]:
        return False
    required_steps = (rule[2],) if isinstance(rule[2], str) else rule[2]
    return any(job.get('name') == rule[1] and job.get('conclusion') == 'success'
               and job.get('head_sha') == sha
               and all(any(step.get('name') == name and step.get('conclusion') == 'success'
                           for step in job.get('steps', [])) for name in required_steps)
               for job in jobs)

# Somente verificações automatizadas com passo identificável são elegíveis.
CI_RULES = {
    'FE-01-01': ('.github/workflows/frontend.yml', 'Web — typecheck, testes e build', 'Install dependencies'),
    'FE-01-02': ('.github/workflows/frontend.yml', 'Web — typecheck, testes e build', 'Production build'),
    'FE-01-03': ('.github/workflows/frontend.yml', 'Web — typecheck, testes e build', 'Frontend lint — Web, Mobile e Desktop'),
    'FE-01-04': ('.github/workflows/frontend.yml', 'Web — typecheck, testes e build', 'Typecheck'),
    'FE-01-05': ('.github/workflows/frontend.yml', 'Web — typecheck, testes e build', 'Unit and contract tests'),
    'FE-01-07': ('.github/workflows/frontend.yml', 'Web — typecheck, testes e build',
                 ('Typecheck', 'Unit and contract tests', 'Frontend lint — Web, Mobile e Desktop', 'Production build')),
}

def plan_table(plan, start, end):
    def heading(number):
        return list(re.finditer(r'^### ' + re.escape(number) + r' [^\r\n]+', plan, re.M))
    a, b = heading(start), heading(end)
    if len(a) != 1 or len(b) != 1 or a[0].end() >= b[0].start():
        raise ValueError('Seção do plano inválida')
    result = {}
    for line in plan[a[0].end():b[0].start()].splitlines():
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if line.startswith('|') and re.fullmatch(r'(RQ|ADV)-[0-9]{2}[a-z]?', cells[0]):
            if cells[0] in result:
                raise ValueError('ID duplicado no plano')
            result[cells[0]] = cells
    if not result:
        raise ValueError('Tabela vazia no plano')
    return result

def plan_errors(reference, plan):
    adv = plan_table(plan, '30.2', '30.3')
    rq = plan_table(plan, '31.4', '31.5')
    errors = []
    for id_, cells in adv.items():
        row = reference['produto'].get(id_, {})
        if row.get('prioridade') != cells[6] or row.get('portao') != cells[5].split()[0]:
            errors.append(f'Plano §30.2 diverge {id_}')
    for id_, cells in rq.items():
        row = reference['produto'].get(id_, {})
        if row.get('prioridade') != cells[3] or row.get('portao') != cells[4]:
            errors.append(f'Plano §31.4 diverge {id_}')
    if {k for k in reference['produto'] if k.startswith('ADV-')} != set(adv):
        errors.append('IDs ADV divergem do plano §30.2')
    return errors

def report(name, rows, sha, date):
    groups = {}
    platforms = {}
    for row in rows.values():
        key = (row.get('portao', ''), row.get('prioridade', ''))
        counts = groups.setdefault(key, [0, 0])
        counts[1] += 1
        counts[0] += row.get('estado') in {'CI_VERIFIED', 'PASS'}
        gate = row.get('portao', '')
        platform = ('Mobile' if gate == 'G-MOB' else 'Desktop' if gate == 'G-DESK'
                    else 'Web' if gate.startswith('G-WEB-') else 'Produto')
        if name == 'frontend' and re.match(r'FE-15-', row.get('id', '')):
            platform = 'Mobile'
        if name == 'frontend' and re.match(r'FE-18-', row.get('id', '')):
            platform = 'Desktop'
        if row.get('prioridade') == 'MUST':
            counts_platform = platforms.setdefault(platform, [0, 0])
            counts_platform[1] += 1
            counts_platform[0] += row.get('estado') in {'CI_VERIFIED', 'PASS'}
    must = [v for (gate, priority), v in groups.items() if priority == 'MUST']
    print(f'{name} SHA {sha} data {date}: {sum(v[0] for v in must)}/{sum(v[1] for v in must)} MUST')
    for platform, (done, total) in sorted(platforms.items()):
        print(f'  {platform} MUST: {done}/{total} SHA {sha} data {date}')
    for (gate, priority), (done, total) in sorted(groups.items()):
        print(f'  {gate} {priority}: {done}/{total}')

def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)


def valid_sha(value):
    return isinstance(value, str) and bool(re.fullmatch(r'[0-9a-f]{40}', value)) and value != '0' * 40


def authorized_pr(base, head):
    """Somente fatias internas podem propor mudanças à fase web."""
    def internal(branch):
        repo = branch.get('repo') or {}
        return (repo.get('full_name') or '').casefold() == REPOSITORY.casefold()

    return (internal(base) and internal(head)
            and base.get('ref') == 'fase/web'
            and bool(re.fullmatch(r'fatia/[^/]+(?:/[^/]+)*', head.get('ref') or '')))


def ci_base(event_name, event, head, ref):
    """Recebe o evento fornecido pelo runner e o HEAD efetivamente em checkout."""
    if event.get('repository', {}).get('full_name', '').casefold() != REPOSITORY.casefold():
        raise ValueError('Repositório do evento inválido')
    if event_name == 'pull_request':
        pr = event['pull_request']
        if (not authorized_pr(pr.get('base') or {}, pr.get('head') or {})
                or pr['head']['sha'] != head):
            raise ValueError('PR fora da branch ou do repositório autorizado, ou checkout divergente')
        base = pr['base']['sha']
    elif event_name == 'push':
        if not re.fullmatch(r'refs/heads/(?:fase/web|fatia/[^/]+(?:/[^/]+)*)', ref or '') or event.get('ref') != ref or event.get('after') != head:
            raise ValueError('Push fora de fase/web ou fatia, ou checkout divergente')
        base = event.get('before')
        if base == '0' * 40 and event.get('created') is True and ref.startswith('refs/heads/fatia/'):
            # Primeira publicação da fatia exige ancestralidade com a base conhecida.
            base = git('merge-base', head, 'origin/fase/web').decode().strip()
    else:
        raise ValueError('Evento CI sem base confiável')
    if not valid_sha(base) or not valid_sha(head):
        raise ValueError('SHA base ou HEAD inválido')
    if not git_ancestor(base, head) and git('rev-parse', '--is-shallow-repository').strip() == b'true':
        # checkout usa profundidade 1 por padrão. Obtém histórico do origin
        # configurado pelo runner e volta a verificar a ancestralidade.
        subprocess.run(['git', 'fetch', '--no-tags', '--no-write-fetch-head',
                        '--unshallow', 'origin', base, head], cwd=ROOT, check=True)
    if not git_ancestor(base, head):
        raise ValueError('Base ausente, inválida ou sem ancestralidade; obtenha o histórico completo')
    if event_name == 'push' and ref.startswith('refs/heads/fatia/'):
        phase = git('merge-base', head, 'origin/fase/web').decode().strip()
        if not valid_sha(phase) or not git_ancestor(phase, base):
            raise ValueError('Fatia sem base de fase verificável')
        return phase
    return base


def base_file(sha, path):
    # ls-tree distingue arquivo inexistente de falha de leitura do commit.
    if not git('ls-tree', '--name-only', sha, '--', path).strip():
        return None
    return git('show', f'{sha}:{path}').decode('utf-8-sig')


PROTECTED = {
    'frontend': ('prioridade', 'requisito', 'teste', 'portao', 'resultado_esperado'),
    'produto': FIELDS['produto'],
}
RECORD = re.compile(r'^APROVACAO_DONO_MATRIZ_V2: (\{[^\r\n]+\})\s*$', re.M)


def projection(rows, fields):
    return {key: {field: row[field] for field in fields if field in row} for key, row in rows.items()}


def changes(name, before, after):
    """Cada registro cobre exatamente os campos alterados. Inclusões e exclusões usam a linha inteira."""
    result = []
    for key in sorted(set(before) | set(after)):
        old, new = before.get(key), after.get(key)
        if old == new:
            continue
        fields = sorted(set(old or {}) | set(new or {}))
        if old is not None and new is not None:
            fields = [f for f in fields if old.get(f) != new.get(f)]
        result.append({'matriz': name, 'id': key,
                       'antes': None if old is None else {f: old[f] for f in fields if f in old},
                       'depois': None if new is None else {f: new[f] for f in fields if f in new}})
    return result


def record_key(record):
    return json.dumps(record, sort_keys=True, ensure_ascii=False, separators=(',', ':'))


def records(text):
    found = {}
    for match in RECORD.finditer(text):
        record = json.loads(match[1])
        if (not isinstance(record, dict) or set(record) != {'registro', 'pr', 'matriz', 'id', 'antes', 'depois'}
                or not isinstance(record['registro'], str) or not record['registro']
                or type(record['pr']) is not int or record['pr'] <= 0):
            raise ValueError('Registro de aprovação inválido')
        key = record['registro']
        if key in found:
            raise ValueError('Registro de aprovação duplicado')
        found[key] = record
    return found


def approved_records(checkpoint, reviews_by_pr, head):
    """A review vem da API autenticada; texto local ou identidade declarada não autoriza."""
    approved = set()
    for record in records(checkpoint).values():
        reviews = reviews_by_pr.get(record['pr'], [])
        owner = [r for r in reviews if r.get('user', {}).get('login', '').casefold() == 'lmprado-dz23'
                 and r.get('state') in {'APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'}]
        if not owner:
            continue
        latest = max(owner, key=lambda r: (r.get('submitted_at') or '', r.get('id') or 0))
        reviewed = latest.get('commit_id')
        if latest.get('state') != 'APPROVED' or not valid_sha(head) or reviewed != head:
            continue
        # O corpo precisa vincular o registro inteiro, inclusive PR e valores.
        if any(record_key(r) == record_key(record) for r in records(latest.get('body') or '').values()):
            payload = {k: v for k, v in record.items() if k not in {'registro', 'pr'}}
            approved.add(record_key(payload))
    return approved


def api_json(path, paginate=False):
    command = ['gh', 'api']
    if paginate:
        command += ['--paginate', '--slurp']
    return json.loads(subprocess.check_output([*command, path], cwd=ROOT, stderr=subprocess.PIPE))


def fetch_reviews(checkpoint, head):
    result = {}
    for record in records(checkpoint).values():
        pr = record['pr']
        if pr in result:
            continue
        info = api_json(f'repos/{REPOSITORY}/pulls/{pr}')
        if (not (info.get('state') == 'open' or info.get('merged') is True)
                or info.get('head', {}).get('sha') != head
                or not authorized_pr(info.get('base') or {}, info.get('head') or {})):
            result[pr] = []
            continue
        pages = api_json(f'repos/{REPOSITORY}/pulls/{pr}/reviews?per_page=100', True)
        result[pr] = [review for page in pages for review in page]
    return result


def plan_table_325(plan):
    inicio = list(re.finditer(r'^### 32\.5 Requisitos[^\r\n]*', plan, re.M))
    fim = list(re.finditer(r'^### 32\.6(?:\s|$)[^\r\n]*', plan, re.M))
    if not inicio and not fim:
        return {}
    if len(inicio) != 1 or len(fim) != 1 or inicio[0].end() >= fim[0].start():
        raise ValueError('Seção §32.5 inválida')
    section = plan[inicio[0].end():fim[0].start()]
    result = {}
    for line in section.splitlines():
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if line.startswith('|') and cells[0].startswith('RQ-'):
            if (not re.fullmatch(r'RQ-[0-9]{2}', cells[0])
                    or len(cells) != 6 or cells[0] in result):
                raise ValueError('Tabela §32.5 inválida')
            result[cells[0]] = cells
    if set(result) != {f'RQ-{n}' for n in range(48, 53)}:
        raise ValueError('IDs §32.5 inválidos')
    return result


def bootstrap_errors(rows, plan, candidate=False):
    """Confere os IDs e campos de produto que o plano define explicitamente."""
    extra = plan_table_325(plan)
    if not extra and candidate:
        extra = {}  # O candidato ainda depende da ratificação na base.
    errors = []
    for key, cells in extra.items():
        if key not in rows:
            continue
        row = rows.get(key, {})
        expected = dict(requisito=cells[1], persona=cells[2], prioridade=cells[3],
                        portao=cells[4], criterio_aceite=cells[5])
        if any(row.get(k) != v for k, v in expected.items()):
            errors.append(f'Produto diverge do plano §32.5 {key}')
    if extra and set(extra) != {f'RQ-{n}' for n in range(48, 53)}:
        raise ValueError('IDs §32.5 inválidos')
    if candidate and not extra:
        extra = {k: None for k in rows if k in {f'RQ-{n}' for n in range(48, 53)}}
    remaining = {k: v for k, v in rows.items() if k not in extra}
    tables = (plan_table(plan, '30.2', '30.3'), plan_table(plan, '31.4', '31.5'))
    rq12 = {}
    start = re.search(r'^## 12\. [^\r\n]+', plan, re.M)
    end = re.search(r'^## 13\. [^\r\n]+', plan, re.M)
    if not start or not end or start.end() >= end.start():
        raise ValueError('Seção 12 do plano inválida')
    for line in plan[start.end():end.start()].splitlines():
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if line.startswith('|') and re.fullmatch(r'RQ-[0-9]{2}[a-z]?', cells[0]):
            if cells[0] in rq12:
                raise ValueError('ID duplicado no plano')
            rq12[cells[0]] = cells
    adv, rq = tables
    if not rq12 or set(rq12) & set(rq) or set(rq12) & set(adv) or set(rq) & set(adv):
        raise ValueError('Tabelas do plano inválidas')
    for key, row in remaining.items():
        if key in adv:
            c = adv[key]
            ok = (row['requisito'] == c[1] and row['persona'] == '' and row['prioridade'] == c[6]
                  and row['portao'] == c[5].split()[0] and c[3] in row['criterio_aceite']
                  and c[4] in row['criterio_aceite'])
        elif key in rq:
            c = rq[key]
            ok = (row['requisito'] == c[1] and row['persona'] == c[2] and row['prioridade'] == c[3]
                  and row['portao'] == c[4] and c[5] in row['criterio_aceite'])
        elif key in rq12:
            c = rq12[key]
            gate = re.search(r'portão (G-[A-Z-]+[0-9]?)', c[4])
            expected = gate[1] if gate else ('G-WEB-1' if key == 'RQ-14' else 'G-WEB-2')
            ok = (row['requisito'] == c[1] and row['persona'] == c[2] and row['prioridade'] == 'MUST'
                  and row['portao'] == expected and c[4] in row['criterio_aceite'])
        else:
            ok = False
        if not ok:
            errors.append(f'Produto diverge do plano base {key}')
    return errors


def official_addition(key, row, plan):
    """Aceita somente campos literais de uma tabela da base ratificada."""
    for section in ('32.5', '31.4'):
        table = plan_table_325(plan) if section == '32.5' else plan_table(plan, '31.4', '31.5')
        if key in table:
            c = table[key]
            origin = f'Plano Mestre consolidado 2.0 §{section}'
            return all(row.get(k) == v for k, v in dict(
                requisito=c[1], persona=c[2], prioridade=c[3], portao=c[4],
                criterio_aceite=c[5], origem_plano=origin).items())
    return False


def bootstrap_projection(name, before, reference, plan, candidate=False):
    """Construção inicial limitada à referência fixada no código e ao plano."""
    seed = reference[name]
    if name == 'produto':
        errors = bootstrap_errors(seed, plan, candidate)
        if errors:
            raise ValueError('; '.join(errors))
        return projection(seed, PROTECTED[name])
    # A coluna resultado_esperado ainda não existia no CSV histórico.
    # Seu valor inicial para os IDs históricos é o requisito original.
    result = projection(before, PROTECTED[name])
    for key, fields in seed.items():
        if key in before:
            old = before[key]
            # A base histórica não tinha portões válidos. Apenas esse campo
            # pode receber a atribuição inicial; os demais continuam protegidos.
            if old.get('portao') not in GATES:
                result[key]['portao'] = fields['portao']
        elif key.startswith('FE-ADV-'):
            product = reference['produto'].get(key.removeprefix('FE-'))
            if not product:
                raise ValueError('ADV frontend sem correspondência no plano: ' + key)
            expected = product['criterio_aceite'].replace('\n', ' ') + ' (plano §30.2, ' + key.removeprefix('FE-') + ')'
            if (fields['prioridade'] != product['prioridade'] or fields['portao'] != product['portao']
                    or fields['resultado_esperado'] != expected):
                raise ValueError('ADV frontend diverge do produto: ' + key)
            result[key] = {field: fields[field] for field in PROTECTED[name] if field in fields}
        else:
            raise ValueError('Adição inicial frontend sem origem reconhecida: ' + key)
    return result


LEGACY_PLAN_SHA = '3cace461728eab635ce80094bacacdbb06964cef'
PLAN_PATH = 'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md'


def legacy_plan(plan, head):
    """O guard legado valida seu contrato histórico contra o plano imutável.
    O plano novo é conferido pelo verificador próprio da PC-10.
    """
    if '### 32.5 Janela do programa' not in plan:
        return plan
    if not git_ancestor(LEGACY_PLAN_SHA, head):
        raise ValueError('Plano histórico fora do histórico autorizado')
    return git('show', f'{LEGACY_PLAN_SHA}:{PLAN_PATH}').decode('utf-8-sig')


def secure_main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--ci', action='store_true')
    args = parser.parse_args()
    try:
        head = git('rev-parse', 'HEAD').decode().strip()
        if args.ci:
            if os.environ.get('GITHUB_ACTIONS') != 'true':
                raise ValueError('--ci requer GitHub Actions')
            event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text(encoding='utf-8'))
            checkout = head
            if os.environ['GITHUB_EVENT_NAME'] == 'pull_request':
                head = event['pull_request']['head']['sha']
            base = ci_base(os.environ['GITHUB_EVENT_NAME'], event, head, os.environ.get('GITHUB_REF'))
            if os.environ['GITHUB_EVENT_NAME'] == 'pull_request':
                pr = event['pull_request']
                pr_head = pr['head']['sha']
                if not valid_sha(pr_head):
                    raise ValueError('SHA do PR inválido')
                if checkout != pr_head:
                    # checkout padrão de PR pode usar o merge sintético. Os arquivos
                    # verificados precisam coincidir com o commit revisado.
                    parents = git('show', '-s', '--format=%P', checkout).decode().split()
                    paths = [*FILES.values(), 'docs/checkpoints/CHECKPOINT.md',
                             'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md',
                             'scripts/matriz-guard.py', 'scripts/matriz-guard-reference.json']
                    if (parents != [pr['base']['sha'], pr_head] or subprocess.run(
                            ['git', 'diff', '--quiet', pr_head, checkout, '--', *paths],
                            cwd=ROOT).returncode != 0):
                        raise ValueError('Merge sintético diverge do commit revisado')
        else:
            base = local_base()
            if not git_ancestor(base, head):
                raise ValueError('Base local ausente ou fora do histórico')
        checkpoint = CHECKPOINT.read_text(encoding='utf-8')
        all_changes, current, errors, runs = [], {}, [], {}
        plan = base_file(base, 'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md')
        if plan is None:
            raise ValueError('Plano ausente na base')
        plan = legacy_plan(plan, head)
        # A ausência de um arquivo no evento não determina o bootstrap.
        # A referência inicial e o plano pertencem à base fixa da fase.
        reference = trusted_reference()
        candidate = not args.ci and not plan_table_325(plan)
        for name, path in FILES.items():
            raw = base_file(base, path)
            before = parse(raw) if raw is not None else {}
            if raw is None and name == 'frontend':
                raise ValueError('CSV frontend ausente na base')
            rows = parse((ROOT / path).read_text(encoding='utf-8-sig'))
            current[name] = rows
            if name == 'produto' and raw is not None:
                protected_before = projection(before, PROTECTED[name])
            else:
                protected_before = bootstrap_projection(name, before, reference, plan, candidate)
            protected_after = projection(rows, PROTECTED[name])
            if name == 'frontend':
                # A coluna nova pode repetir literalmente o requisito histórico.
                # Qualquer outro conteúdo continua sendo um delta sujeito a review.
                for key in before.keys() & protected_after.keys():
                    if ('resultado_esperado' not in before[key]
                            and protected_after[key].get('resultado_esperado') == before[key]['requisito']):
                        protected_after[key].pop('resultado_esperado', None)
            if name == 'produto':
                official = plan_table_325(plan)
                for key in {f'RQ-{n}' for n in range(48, 53)} & rows.keys():
                    if key not in official and not candidate:
                        errors.append(f'Plano da base sem §32.5 ratificada para {key}')
                for key, cells in official.items():
                    expected = dict(requisito=cells[1], persona=cells[2], prioridade=cells[3],
                                    portao=cells[4], criterio_aceite=cells[5])
                    if key in rows and any(rows[key].get(k) != v for k, v in expected.items()):
                        errors.append(f'Produto diverge do plano §32.5 {key}')
            delta = changes(name, protected_before, protected_after)
            if name == 'produto':
                # Inclusões literais do plano ratificado dispensam aprovação por linha.
                delta = [d for d in delta if not (d['antes'] is None and d['id'] in rows
                         and official_addition(d['id'], rows[d['id']], plan))]
            all_changes.extend(delta)
            for key, row in rows.items():
                if row['prioridade'] not in {'MUST', 'SHOULD', 'COULD'} or row['portao'] not in (GATES | ({'G-LOCAL'} if name == 'produto' else set())):
                    errors.append(f'{name}: prioridade/portão inválido {key}')
                if row.get('portao') == 'G-LOCAL' and row.get('estado') != 'NOT_VERIFIED':
                    errors.append(f'G-LOCAL preliminar sem execução autorizada {key}')
                if row.get('estado') not in {'NOT_VERIFIED', 'NOT_RUN', 'PARTIAL', 'LOCAL_VERIFIED',
                                             'STATIC_VERIFIED', 'CI_VERIFIED', 'PASS', 'FAIL',
                                             'BLOCKED_BY_BACKEND', 'BLOCKED_BY_OWNER'}:
                    errors.append(f'{name}: estado inválido {key}')
                if row.get('estado') == 'PASS':
                    if not manual_ok(key, row.get('evidencia'), row.get('sha'), head):
                        errors.append(f'{name}: PASS manual inválido {key}')
                    # O aceite manual é uma decisão distinta da política do ID.
                    # A review autenticada deve aprovar este conteúdo exato.
                    all_changes.append({'matriz': name, 'id': key, 'antes': None,
                                        'depois': {field: row.get(field, '') for field in
                                                   ('estado', 'sha', 'nivel_ci', 'evidencia')}})
                if row.get('estado') == 'CI_VERIFIED':
                    if (not valid_sha(row.get('sha')) or row.get('nivel_ci') not in {'branch', 'portao'}
                            or not run_id(row.get('evidencia', '')) or not git_ancestor(row['sha'], head)):
                        errors.append(f'{name}: evidência CI inválida {key}')
                    elif args.ci:
                        for run in run_ids(row['evidencia']):
                            if run not in runs:
                                data = api_json(f'repos/{REPOSITORY}/actions/runs/{run}')
                                pages = api_json(f'repos/{REPOSITORY}/actions/runs/{run}/jobs?per_page=100', True)
                                runs[run] = data, [j for p in pages for j in p['jobs']]
                            data, jobs = runs[run]
                            branch = os.environ.get('GITHUB_HEAD_REF') or os.environ.get('GITHUB_REF_NAME')
                            if not verify_run(data, run, row['sha'], row['nivel_ci'], branch, head,
                                              jobs=jobs, requirement=key):
                                errors.append(f'{name}: run/SHA/branch/job não confirmado {key}')
        reviews = fetch_reviews(checkpoint, head) if all_changes and args.ci else {}
        authorized = approved_records(checkpoint, reviews, head)
        for change in all_changes:
            if record_key(change) not in authorized:
                errors.append('Mudança sem review APPROVED do dono no HEAD: ' + record_key(change))
        for error in errors:
            print(error, file=sys.stderr)
        return int(bool(errors))
    except (OSError, ValueError, KeyError, TypeError, IndexError, subprocess.CalledProcessError) as exc:
        print(f'Guard bloqueado: {exc}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(secure_main())

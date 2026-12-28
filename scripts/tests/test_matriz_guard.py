import importlib.util
from pathlib import Path
import unittest

SPEC = importlib.util.spec_from_file_location('matriz_guard', Path(__file__).resolve().parents[1] / 'matriz-guard.py')
guard = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(guard)


class MatrixGuardTests(unittest.TestCase):
    def setUp(self):
        self.sha = 'a' * 40
        self.run = {'id': 123, 'head_sha': self.sha, 'status': 'completed',
                    'conclusion': 'success', 'event': 'push', 'head_branch': 'fase/web',
                    'repository': {'full_name': guard.REPOSITORY},
                    'head_repository': {'full_name': guard.REPOSITORY},
                    'path': '.github/workflows/frontend.yml'}
        self.job = {'name': 'Web — typecheck, testes e build', 'head_sha': self.sha,
                    'conclusion': 'success', 'steps': [{'name': 'Typecheck', 'conclusion': 'success'}]}

    def verify(self, run=None, **kwargs):
        opts = dict(branch='fase/web', delivered=self.sha, ancestor=lambda a, b: True,
                    jobs=[self.job], requirement='FE-01-04', equivalent=lambda a, b: True)
        opts.update(kwargs)
        return guard.verify_run(run or self.run, '123', self.sha, 'branch', **opts)

    def test_run_boundaries(self):
        self.assertTrue(self.verify())
        for key, value in [('id', 124), ('head_sha', 'b'*40), ('head_branch', 'fase/outra'),
                           ('status', 'in_progress'), ('conclusion', 'failure'),
                           ('head_repository', {'full_name': 'fork/juridico-ai'}),
                           ('repository', {'full_name': 'fork/juridico-ai'}),
                           ('path', '.github/workflows/backend.yml'), ('event', 'pull_request')]:
            with self.subTest(key=key):
                self.assertFalse(self.verify({**self.run, key: value}))
        self.assertFalse(self.verify(ancestor=lambda a, b: False))
        self.assertFalse(self.verify(requirement='RQ-01'))
        self.assertFalse(self.verify(jobs=[]))
        self.assertFalse(self.verify(jobs=[{**self.job, 'steps': []}]))
        self.assertFalse(self.verify(jobs=[{**self.job, 'head_sha': 'b'*40}]))
        self.assertFalse(self.verify(jobs=[{**self.job, 'conclusion': 'skipped'}]))

    def test_web_required_ci_steps(self):
        cases = {
            'FE-01-01': ['Install dependencies'],
            'FE-01-05': ['Unit and contract tests'],
            'FE-01-07': ['Typecheck', 'Unit and contract tests',
                         'Frontend lint — Web, Mobile e Desktop', 'Production build'],
        }
        for requirement, names in cases.items():
            steps = [{'name': name, 'conclusion': 'success'} for name in names]
            job = {**self.job, 'steps': steps}
            with self.subTest(requirement=requirement):
                self.assertTrue(self.verify(requirement=requirement, jobs=[job]))
                self.assertFalse(self.verify(requirement=requirement,
                                             jobs=[{**job, 'head_sha': 'b' * 40}]))
                for index in range(len(steps)):
                    missing = steps[:index] + steps[index + 1:]
                    with self.subTest(missing=names[index]):
                        self.assertFalse(self.verify(requirement=requirement,
                                                     jobs=[{**job, 'steps': missing}]))
                        failed = [dict(step) for step in steps]
                        failed[index]['conclusion'] = 'skipped'
                        self.assertFalse(self.verify(requirement=requirement,
                                                     jobs=[{**job, 'steps': failed}]))
                self.assertFalse(self.verify(requirement=requirement,
                                             jobs=[{**job, 'name': 'Outro job'}]))

    def test_web_required_steps_must_share_one_job(self):
        names = ['Typecheck', 'Unit and contract tests',
                 'Frontend lint — Web, Mobile e Desktop', 'Production build']
        jobs = [{**self.job, 'steps': [{'name': name, 'conclusion': 'success'}]}
                for name in names]
        self.assertFalse(self.verify(requirement='FE-01-07', jobs=jobs))

    def test_reference_and_approval(self):
        reference = guard.trusted_reference()
        self.assertTrue(reference['produto'])
        self.assertFalse(guard.approved_records('APROVACAO_DONO_MATRIZ: ADV-01a | decisão 123', {}, self.sha))
        original = {'A': {'prioridade': 'MUST', 'requisito': 'A', 'teste': 'B'}}
        ref = {'A': {'portao': 'G-WEB-1', 'resultado_esperado': 'A'}}
        rows = {'A': {**original['A'], **ref['A'], 'estado': 'NOT_VERIFIED'}}
        self.assertEqual(guard.validate('frontend', rows, ref, original), [])
        for field, value in [('prioridade', 'SHOULD'), ('teste', 'C'), ('portao', 'G-WEB-2')]:
            with self.subTest(field=field):
                changed = {'A': {**rows['A'], field: value}}
                self.assertTrue(guard.validate('frontend', changed, ref, original))
        with self.assertRaises(ValueError):
            guard.parse('id,prioridade\nA,MUST\nA,SHOULD\n')

    def test_bootstrap_preserves_protected_fields(self):
        plan = guard.legacy_plan((guard.ROOT / guard.PLAN_PATH).read_text(encoding='utf8'), guard.git('rev-parse', 'HEAD').decode().strip())
        reference = guard.trusted_reference()
        before = guard.baseline()
        # A matriz de produto ainda pode não existir no checkout da fase.
        frontend = guard.bootstrap_projection('frontend', before, reference, plan)
        produto = guard.projection(reference['produto'], guard.PROTECTED['produto'])
        for name, rows, old in [('frontend', frontend, before), ('produto', produto, {})]:
            seed = guard.bootstrap_projection(name, old, reference, plan, candidate=True)
            self.assertEqual(guard.changes(name, seed, guard.projection(rows, guard.PROTECTED[name])), [])
            rows = {k: {**r, 'prioridade': r['prioridade']} for k, r in rows.items()}
            key = next(k for k, r in rows.items() if r['prioridade'] == 'MUST')
            for field, value in [('prioridade', 'SHOULD'), ('portao', 'G-WEB-3')]:
                if rows[key][field] == value:
                    value = 'G-MOB'
                changed = {**rows, key: {**rows[key], field: value}}
                delta = guard.changes(name, seed, guard.projection(changed, guard.PROTECTED[name]))
                self.assertTrue(delta)
                self.assertNotIn(guard.record_key(delta[0]), guard.approved_records('', {}, self.sha))
            self.assertTrue(guard.changes(name, seed, guard.projection(
                {k: v for k, v in rows.items() if k != key}, guard.PROTECTED[name])))
        altered = {**before, next(iter(before)): {**next(iter(before.values())), 'prioridade': 'SHOULD'}}
        seed = guard.bootstrap_projection('frontend', altered, reference, plan)
        self.assertEqual(seed[next(iter(before))]['prioridade'], 'SHOULD')

    def test_pr_branch_pair_and_repositories(self):
        from unittest.mock import patch
        repo = {'full_name': guard.REPOSITORY}
        base = {'ref': 'fase/web', 'repo': repo, 'sha': 'b' * 40}
        head = {'ref': 'fatia/w1-matriz', 'repo': repo, 'sha': self.sha}
        event = {'repository': repo, 'pull_request': {'base': base, 'head': head}}
        with patch.object(guard, 'git_ancestor', return_value=True):
            self.assertEqual(guard.ci_base('pull_request', event, self.sha, None), base['sha'])
            cases = [
                ({**base, 'ref': 'main'}, head),
                ({**base, 'ref': 'fase/mobile'}, head),
                (head, base),
                (base, {**head, 'ref': 'main'}),
                (base, {**head, 'ref': 'bugfix/interna'}),
                (base, {**head, 'ref': 'fase/web'}),
                (base, {**head, 'ref': 'fatia/'}),
                (base, {**head, 'repo': {'full_name': 'fork/projeto'}}),
                ({**base, 'repo': {'full_name': 'fork/projeto'}}, head),
                (base, {**head, 'repo': None}),
                (base, {**head, 'sha': 'c' * 40}),
            ]
            for target, source in cases:
                with self.subTest(target=target, source=source), self.assertRaises(ValueError):
                    guard.ci_base('pull_request', {**event, 'pull_request':
                                  {'base': target, 'head': source}}, self.sha, None)

    def test_fetch_reviews_rejects_unauthorized_pairs_before_reviews(self):
        import json
        from unittest.mock import patch
        repo = {'full_name': guard.REPOSITORY}
        base = {'ref': 'fase/web', 'repo': repo}
        head = {'ref': 'fatia/w1-matriz', 'repo': repo, 'sha': self.sha}
        info = {'state': 'open', 'base': base, 'head': head}
        checkpoint = 'APROVACAO_DONO_MATRIZ_V2: ' + json.dumps(
            {'registro': 'r1', 'pr': 12, 'matriz': 'frontend', 'id': 'A',
             'antes': {}, 'depois': {}})
        with patch.object(guard, 'api_json', side_effect=[info, [[{'id': 1}]]]) as api:
            self.assertEqual(guard.fetch_reviews(checkpoint, self.sha), {12: [{'id': 1}]})
            self.assertEqual(api.call_count, 2)
        cases = [
            ({**base, 'ref': 'main'}, head),
            (head, base),
            (base, {**head, 'ref': 'feature/interna'}),
            (base, {**head, 'ref': 'fase/web'}),
            (base, {**head, 'repo': {'full_name': 'fork/projeto'}}),
            ({**base, 'repo': None}, head),
            (base, {**head, 'sha': 'c' * 40}),
        ]
        for target, source in cases:
            with self.subTest(target=target, source=source), patch.object(
                    guard, 'api_json', return_value={**info, 'base': target, 'head': source}) as api:
                self.assertEqual(guard.fetch_reviews(checkpoint, self.sha), {12: []})
                self.assertEqual(api.call_count, 1)

    def test_event_base_and_squash_maintenance(self):
        import subprocess
        from tempfile import TemporaryDirectory
        from unittest.mock import patch
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, stderr=subprocess.PIPE).decode().strip()
            git('init', '-q')
            git('config', 'user.name', 'Teste')
            git('config', 'user.email', 'teste@example.invalid')
            (root / 'plan.md').write_text('base', encoding='utf8')
            git('add', '.')
            git('commit', '-qm', 'base')
            base = git('rev-parse', 'HEAD')
            git('checkout', '-qb', 'feature')
            (root / 'plan.md').write_text('ratificado', encoding='utf8')
            git('commit', '-qam', 'proposta')
            proposal = git('rev-parse', 'HEAD')
            git('checkout', '-qb', 'fase', base)
            git('merge', '--squash', 'feature')
            git('commit', '-qm', 'squash')
            squash = git('rev-parse', 'HEAD')
            self.assertNotEqual(proposal, squash)
            with patch.object(guard, 'ROOT', root):
                self.assertFalse(guard.git_ancestor(proposal, squash))
                self.assertTrue(guard.git_ancestor(base, squash))
                ref = 'refs/heads/fase/web'
                event = {'repository': {'full_name': guard.REPOSITORY}, 'ref': ref,
                         'before': base, 'after': squash}
                self.assertEqual(guard.ci_base('push', event, squash, ref), base)
                (root / 'plan.md').write_text('alterado', encoding='utf8')
                git('commit', '-qam', 'manutencao')
                head = git('rev-parse', 'HEAD')
                self.assertEqual(guard.ci_base('push', {**event, 'before': squash, 'after': head},
                                               head, ref), squash)
                self.assertEqual(guard.base_file(squash, 'plan.md'), 'ratificado')
                before = {'A': {'prioridade': 'MUST'}}
                after = {'A': {'prioridade': 'SHOULD'}}
                self.assertTrue(guard.changes('produto', before, after))
                git('update-ref', 'refs/remotes/origin/fase/web', base)
                fatia = 'refs/heads/fatia/teste'
                event = {'repository': {'full_name': guard.REPOSITORY}, 'ref': fatia,
                         'before': squash, 'after': head}
                self.assertEqual(guard.ci_base('push', event, head, fatia), base)

    def test_guard_bootstrap_and_maintenance_after_squash(self):
        import csv
        import subprocess
        import sys
        from tempfile import TemporaryDirectory
        from unittest.mock import patch
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, stderr=subprocess.PIPE).decode().strip()
            git('init', '-q')
            git('config', 'user.name', 'Teste')
            git('config', 'user.email', 'teste@example.invalid')
            plan_path = 'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md'
            for path in [plan_path, guard.FILES['frontend'], 'scripts/matriz-guard-reference.json']:
                (root / path).parent.mkdir(parents=True, exist_ok=True)
                (root / path).write_bytes((guard.ROOT / path).read_bytes())
            (root / plan_path).write_bytes(guard.git('show', f'{guard.LEGACY_PLAN_SHA}:{plan_path}'))
            fixture = (guard.ROOT / 'scripts/tests/fixtures/plan-325-candidato.md').read_text(encoding='utf8')
            original = (root / plan_path).read_text(encoding='utf8').split('\n## 32. ', 1)[0]
            front = root / guard.FILES['frontend']
            with front.open(encoding='utf8', newline='') as f:
                reader = csv.DictReader(f)
                fields, rows = reader.fieldnames, list(reader)
            for row in rows:
                row.update(estado='NOT_VERIFIED', sha='', nivel_ci='', evidencia='')
            with front.open('w', encoding='utf8', newline='') as f:
                writer = csv.DictWriter(f, fields)
                writer.writeheader()
                writer.writerows(rows)
            git('add', '.')
            git('commit', '-qm', 'base')
            base = git('rev-parse', 'HEAD')
            git('checkout', '-qb', 'proposta')
            (root / plan_path).write_text(original + '\n' + fixture, encoding='utf8')
            git('commit', '-qam', 'proposta')
            proposal = git('rev-parse', 'HEAD')
            git('checkout', '-qb', 'fase', base)
            git('merge', '--squash', 'proposta')
            git('commit', '-qm', 'ratificacao squash')
            git('update-ref', 'refs/remotes/origin/fase/web', 'HEAD')
            self.assertNotEqual(proposal, git('rev-parse', 'HEAD'))
            product = root / guard.FILES['produto']
            product.write_bytes((guard.ROOT / guard.FILES['produto']).read_bytes())
            checkpoint = root / 'checkpoint.md'
            checkpoint.write_text('', encoding='utf8')
            with patch.object(guard, 'ROOT', root), patch.object(guard, 'CHECKPOINT', checkpoint), \
                 patch.object(guard, 'REFERENCE', root / 'scripts/matriz-guard-reference.json'), \
                 patch.object(sys, 'argv', ['guard']):
                self.assertEqual(guard.secure_main(), 0)
                git('add', '.')
                git('commit', '-qm', 'matriz')
                git('update-ref', 'refs/remotes/origin/fase/web', 'HEAD')
                text = product.read_text(encoding='utf8')
                # Uma alteração em MUST existente deve continuar exigindo review.
                with product.open(encoding='utf8', newline='') as f:
                    reader = csv.DictReader(f)
                    fields, rows = reader.fieldnames, list(reader)
                target = next(r for r in rows if r['id'] == 'RQ-48')
                original_requirement = target['requisito']
                target['requisito'] = original_requirement + ' alterado'
                with product.open('w', encoding='utf8', newline='') as f:
                    writer = csv.DictWriter(f, fields)
                    writer.writeheader()
                    writer.writerows(rows)
                self.assertEqual(guard.secure_main(), 1)
                target['requisito'] = original_requirement
                target['prioridade'] = 'SHOULD'
                with product.open('w', encoding='utf8', newline='') as f:
                    writer = csv.DictWriter(f, fields)
                    writer.writeheader()
                    writer.writerows(rows)
                self.assertEqual(guard.secure_main(), 1)

    def test_owner_review_bound_to_head_and_payload(self):
        import json
        record = {'registro': 'r1', 'pr': 12, 'matriz': 'frontend', 'id': 'FE-01-01',
                  'antes': {'prioridade': 'MUST'}, 'depois': {'prioridade': 'SHOULD'}}
        checkpoint = 'APROVACAO_DONO_MATRIZ_V2: ' + json.dumps(record)
        review = {'user': {'login': 'LMPrado-DZ23'}, 'state': 'APPROVED',
                  'commit_id': self.sha, 'body': checkpoint, 'id': 1}
        self.assertEqual(len(guard.approved_records(checkpoint, {12: [review]}, self.sha)), 1)
        for bad in [{**review, 'commit_id': 'b'*40}, {**review, 'state': 'DISMISSED'},
                    {**review, 'user': {'login': 'executor'}}, {**review, 'body': ''}]:
            self.assertFalse(guard.approved_records(checkpoint, {12: [bad]}, self.sha))
        self.assertFalse(guard.approved_records(checkpoint, {12: [review, {**review, 'id': 2, 'state': 'CHANGES_REQUESTED'}]}, self.sha))

    def test_owner_approval_must_cover_current_head(self):
        import json
        from unittest.mock import patch
        record = {'registro': 'r1', 'pr': 12, 'matriz': 'frontend', 'id': 'FE-01-01',
                  'antes': {'prioridade': 'MUST'}, 'depois': {'prioridade': 'SHOULD'}}
        body = 'APROVACAO_DONO_MATRIZ_V2: ' + json.dumps(record)
        review = {'user': {'login': 'LMPrado-DZ23'}, 'state': 'APPROVED',
                  'commit_id': 'b' * 40, 'body': body, 'id': 1}
        with patch.object(guard, 'git_ancestor', return_value=True):
            self.assertFalse(guard.approved_records(body, {12: [review]}, self.sha))
            self.assertTrue(guard.approved_records(body, {12: [{**review, 'commit_id': self.sha}]}, self.sha))

    def test_reference_tampering_rejected(self):
        from unittest.mock import patch
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as tmp:
            fake = Path(tmp) / 'reference.json'
            fake.write_text('{"frontend": {}, "produto": {}}', encoding='utf8')
            with patch.object(guard, 'REFERENCE', fake), self.assertRaises(ValueError):
                guard.trusted_reference()

    def test_manual_requires_authenticated_exact_evidence(self):
        from unittest.mock import patch
        import json
        path = 'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md'
        self.assertFalse(guard.evidence_reference(path, guard.BASE, 'ADV-01b'))
        self.assertFalse(guard.manual_ok('ADV-01b', path, guard.BASE, guard.BASE))
        def evidence_git(*args):
            if args[0] == 'ls-tree':
                return f'100644 blob {"a"*40}\t{path}'.encode()
            return b'REQUISITO: ADV-01b\nRESULTADO: PASS\n'
        with patch.object(guard, 'git', side_effect=evidence_git):
            self.assertTrue(guard.manual_ok('ADV-01b', path, guard.BASE, guard.BASE))
            self.assertFalse(guard.manual_ok('ADV-01c', path, guard.BASE, guard.BASE))
        for bad in ['https://example.org/evidencia', 'docs/../GOAL.md',
                    'docs/inexistente.md', 'docs/x.md extra', 'docs//x.md',
                    'docs/checkpoints/CHECKPOINT.md:other']:
            with self.subTest(path=bad):
                self.assertFalse(guard.manual_ok('ADV-01b', bad, guard.BASE, guard.BASE))
        self.assertFalse(guard.manual_ok('FE-01-02', path, guard.BASE, guard.BASE))
        self.assertFalse(guard.manual_ok('ADV-01b', path, 'a'*40, guard.BASE))
        change = {'matriz': 'produto', 'id': 'ADV-01b', 'antes': None,
                  'depois': {'estado': 'PASS', 'sha': guard.BASE, 'nivel_ci': '', 'evidencia': path}}
        record = {'registro': 'manual-1', 'pr': 12, **change}
        checkpoint = ('PASS_MANUAL: ADV-01b | executor | revisor | ' + path + ' | motivo\n'
                      + 'APROVACAO_DONO_MATRIZ_V2: ' + json.dumps(record))
        self.assertNotIn(guard.record_key(change), guard.approved_records(checkpoint, {}, self.sha))
        review = {'user': {'login': 'LMPrado-DZ23'}, 'state': 'APPROVED',
                  'commit_id': self.sha, 'body': checkpoint, 'id': 1}
        self.assertIn(guard.record_key(change), guard.approved_records(checkpoint, {12: [review]}, self.sha))
        for field, value in [('sha', self.sha), ('evidencia', 'docs/outro.md'), ('estado', 'CI_VERIFIED')]:
            altered = {**change, 'depois': {**change['depois'], field: value}}
            self.assertNotIn(guard.record_key(altered), guard.approved_records(checkpoint, {12: [review]}, self.sha))
        self.assertFalse(guard.approved_records(checkpoint, {12: [{**review, 'user': {'login': 'executor'}}]}, self.sha))
        with patch.object(guard, 'git_ancestor', return_value=False):
            self.assertFalse(guard.manual_ok('ADV-01b', path, guard.BASE, self.sha))

    def test_expected_result_is_protected(self):
        self.assertIn('resultado_esperado', guard.PROTECTED['frontend'])
        before = {'FE-01-01': {'resultado_esperado': 'original'}}
        after = {'FE-01-01': {'resultado_esperado': 'qualquer resultado'}}
        delta = guard.changes('frontend', before, after)
        self.assertEqual(delta[0]['depois'], {'resultado_esperado': 'qualquer resultado'})
        self.assertFalse(guard.approved_records('', {}, self.sha))

    def test_real_historical_csv_without_expected_result(self):
        raw = guard.base_file(guard.BASE, guard.FILES['frontend'])
        before = guard.parse(raw)
        self.assertNotIn('resultado_esperado', next(iter(before.values())))
        seed = guard.bootstrap_projection('frontend', before, guard.trusted_reference(), '')
        self.assertNotIn('resultado_esperado', next(iter(seed.values())))
        historical = {key: seed[key] for key in before}
        self.assertEqual(guard.changes('frontend', historical, historical), [])
        key = next(iter(historical))
        altered = {**historical, key: {**historical[key], 'requisito': 'adulterado'}}
        delta = guard.changes('frontend', historical, altered)
        self.assertEqual(len(delta), 1)
        self.assertNotIn(guard.record_key(delta[0]), guard.approved_records('', {}, self.sha))
        added = {**historical, key: {**historical[key], 'resultado_esperado': 'inventado'}}
        self.assertEqual(guard.changes('frontend', historical, added)[0]['depois'],
                         {'resultado_esperado': 'inventado'})

    def test_ancestor_inputs_a_b(self):
        from unittest.mock import patch
        import subprocess
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, stderr=subprocess.PIPE).decode().strip()
            git('init', '-q')
            git('config', 'user.name', 'Teste')
            git('config', 'user.email', 'teste@example.invalid')
            (root / 'app.py').write_text('A', encoding='utf8')
            git('add', '.')
            git('commit', '-qm', 'A')
            a = git('rev-parse', 'HEAD')
            (root / 'app.py').write_text('B', encoding='utf8')
            git('add', '.')
            git('commit', '-qm', 'B')
            b = git('rev-parse', 'HEAD')
            (root / 'docs/frontend').mkdir(parents=True)
            (root / 'docs/frontend/ACEITE.csv').write_text('metadados', encoding='utf8')
            git('add', '.')
            git('commit', '-qm', 'metadados')
            c = git('rev-parse', 'HEAD')
            with patch.object(guard, 'ROOT', root):
                self.assertTrue(guard.git_ancestor(a, b))
                self.assertFalse(guard.equivalent_inputs(a, b))
                self.assertTrue(guard.equivalent_inputs(b, c))
                self.assertFalse(guard.manual_ok('ADV-01b', 'docs/x.md', a, b))

    def test_result_change_requires_exact_owner_delta(self):
        import json
        before = {'FE-01-01': {'resultado_esperado': 'Original'}}
        after = {'FE-01-01': {'resultado_esperado': 'Alterado'}}
        delta = guard.changes('frontend', before, after)[0]
        record = {'registro': 'resultado-1', 'pr': 12, **delta}
        checkpoint = 'APROVACAO_DONO_MATRIZ_V2: ' + json.dumps(record)
        review = {'user': {'login': 'LMPrado-DZ23'}, 'state': 'APPROVED',
                  'commit_id': self.sha, 'body': checkpoint, 'id': 1}
        approved = guard.approved_records(checkpoint, {12: [review]}, self.sha)
        self.assertIn(guard.record_key(delta), approved)
        altered = {'FE-01-01': {'resultado_esperado': 'Outro'}}
        self.assertNotIn(guard.record_key(guard.changes('frontend', before, altered)[0]), approved)
        self.assertFalse(guard.approved_records(checkpoint, {12: [review]}, 'b'*40))

    def test_manual_evidence_rejects_wrong_content_and_nonregular_files(self):
        from unittest.mock import patch
        path = 'docs/evidencias/teste.md'
        def check(tree, content):
            def fake_git(*args):
                return tree if args[0] == 'ls-tree' else content
            with patch.object(guard, 'git', side_effect=fake_git):
                return guard.evidence_reference(path, guard.BASE, 'ADV-01b')
        regular = f'100644 blob {"a"*40}\t{path}'.encode()
        self.assertTrue(check(regular, b'REQUISITO: ADV-01b\nRESULTADO: PASS\n'))
        self.assertFalse(check(regular, b'REQUISITO: ADV-01c\nRESULTADO: PASS\n'))
        self.assertFalse(check(regular, b'REQUISITO: ADV-01b\nRESULTADO: FAIL\n'))
        self.assertFalse(check(regular, b'REQUISITO: ADV-01b\nRESULTADO: PASS\nRESULTADO: FAIL\n'))
        self.assertFalse(check(regular.replace(b'100644', b'120000'), b'REQUISITO: ADV-01b\nRESULTADO: PASS\n'))

    def test_pr6_requirements_literal_and_preliminary(self):
        rows = guard.parse((guard.ROOT / guard.FILES['produto']).read_text(encoding='utf-8-sig'))
        fixture = (guard.ROOT / 'scripts/tests/fixtures/plan-325-candidato.md').read_text(encoding='utf8')
        table = guard.plan_table_325(fixture)
        self.assertEqual(set(table), {f'RQ-{n}' for n in range(48, 53)})
        for key, cells in table.items():
            with self.subTest(id=key):
                row = rows[key]
                self.assertEqual([row[f] for f in ('requisito', 'persona', 'prioridade',
                                                    'portao', 'criterio_aceite')], cells[1:])
                self.assertEqual(row['origem_plano'], 'Plano Mestre consolidado 2.0 §32.5')
                self.assertEqual(row['estado'], 'NOT_VERIFIED')
                self.assertTrue(guard.official_addition(key, row, fixture))
                self.assertFalse(guard.official_addition(key, {**row, 'origem_plano': 'origem falsa'}, fixture))
        plan = guard.legacy_plan((guard.ROOT / guard.PLAN_PATH).read_text(encoding='utf8'), guard.git('rev-parse', 'HEAD').decode().strip())
        reference = guard.trusted_reference()
        plan = plan.split('\n## 32. ', 1)[0] + '\n' + fixture
        self.assertEqual(guard.bootstrap_errors(reference['produto'], plan), [])
        reference['produto']['RQ-50']['criterio_aceite'] = 'alterado'
        self.assertTrue(guard.bootstrap_errors(reference['produto'], plan))

    def test_pr6_section_must_be_unique_and_complete(self):
        fixture = (guard.ROOT / 'scripts/tests/fixtures/plan-325-candidato.md').read_text(encoding='utf8')
        self.assertEqual(guard.plan_table_325('plano sem a seção'), {})
        for invalid in (fixture + '\n' + fixture,
                        fixture.replace('### 32.6', '### 32.7'),
                        fixture.replace('| RQ-52 |', '| RQ-52x |'),
                        '\n'.join(line for line in fixture.splitlines() if not line.startswith('| RQ-52 |'))):
            with self.subTest(invalid=invalid[-80:]), self.assertRaises(ValueError):
                guard.plan_table_325(invalid)

    def test_legacy_plan_requires_pinned_history(self):
        from unittest.mock import patch
        plan = (guard.ROOT / guard.PLAN_PATH).read_text(encoding='utf8')
        if '### 32.5 Janela do programa' not in plan:
            self.skipTest('Plano histórico já ativo')
        with patch.object(guard, 'git_ancestor', return_value=False):
            with self.assertRaises(ValueError):
                guard.legacy_plan(plan, guard.BASE)
        historic = guard.legacy_plan(plan, guard.git('rev-parse', 'HEAD').decode().strip())
        self.assertTrue(guard.plan_table_325(historic))
        self.assertFalse('### 32.5 Janela do programa' in historic)

    def test_plan_tables_are_authoritative(self):
        plan = guard.legacy_plan((guard.ROOT / guard.PLAN_PATH).read_text(encoding='utf8'), guard.git('rev-parse', 'HEAD').decode().strip())
        ref = guard.trusted_reference()
        self.assertEqual(guard.plan_errors(ref, plan), [])
        import copy
        for id_ in ('ADV-12', 'ADV-13a', 'ADV-17', 'RQ-31', 'RQ-34'):
            with self.subTest(id=id_):
                altered = copy.deepcopy(ref)
                altered['produto'][id_]['portao'] = 'G-WEB-1'
                self.assertTrue(guard.plan_errors(altered, plan))


if __name__ == '__main__':
    unittest.main()

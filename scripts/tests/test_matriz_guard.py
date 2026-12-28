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
                    jobs=[self.job], requirement='FE-01-04')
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

    def test_reference_and_approval(self):
        reference = guard.trusted_reference()
        self.assertTrue(reference['produto'])
        self.assertEqual(guard.approvals('APROVACAO_DONO_MATRIZ: ADV-01a, RQ-01 | decisão 123'),
                         {'ADV-01a', 'RQ-01'})
        self.assertFalse(guard.approvals('Executor aprovou ADV-01a'))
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
        plan = (guard.ROOT / 'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md').read_text(encoding='utf8')
        reference = guard.trusted_reference()
        before = guard.baseline()
        frontend = guard.parse((guard.ROOT / guard.FILES['frontend']).read_text(encoding='utf-8-sig'))
        produto = guard.parse((guard.ROOT / guard.FILES['produto']).read_text(encoding='utf-8-sig'))
        for name, rows, old in [('frontend', frontend, before), ('produto', produto, {})]:
            seed = guard.bootstrap_projection(name, old, reference, plan)
            self.assertEqual(guard.changes(name, seed, guard.projection(rows, guard.PROTECTED[name])), [])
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

    def test_fatia_push_and_first_push(self):
        from unittest.mock import patch
        ref = 'refs/heads/fatia/fe-01'
        event = {'repository': {'full_name': guard.REPOSITORY}, 'ref': ref,
                 'before': 'b'*40, 'after': self.sha}
        with patch.object(guard, 'git_ancestor', return_value=True):
            self.assertEqual(guard.ci_base('push', event, self.sha, ref), guard.BASE)
            first = {**event, 'before': '0'*40, 'created': True}
            self.assertEqual(guard.ci_base('push', first, self.sha, ref), guard.BASE)
            with self.assertRaises(ValueError):
                guard.ci_base('push', {**first, 'created': False}, self.sha, ref)
            with self.assertRaises(ValueError):
                guard.ci_base('push', event, self.sha, 'refs/heads/main')
            with self.assertRaises(ValueError):
                guard.ci_base('push', event, 'c'*40, ref)
        with patch.object(guard, 'git_ancestor', return_value=False), patch.object(guard, 'git', return_value=b'false'):
            with self.assertRaises(ValueError):
                guard.ci_base('push', first, self.sha, ref)
        self.assertTrue(self.verify(branch='fatia/fe-01', run={**self.run, 'head_branch': 'fatia/fe-01'}))

    def test_push_cannot_promote_unapproved_previous_commit_to_baseline(self):
        from unittest.mock import patch
        ref = 'refs/heads/fase/web'
        event = {'repository': {'full_name': guard.REPOSITORY}, 'ref': ref,
                 'before': 'b'*40, 'after': self.sha}
        # O commit anterior já contém a alteração indevida. Ela continua no delta.
        with patch.object(guard, 'git_ancestor', return_value=True):
            self.assertEqual(guard.ci_base('push', event, self.sha, ref), guard.BASE)
        with patch.object(guard, 'git_ancestor', side_effect=lambda a, b: a != guard.BASE):
            with self.assertRaises(ValueError):
                guard.ci_base('push', event, self.sha, ref)
        before = {'A': {'prioridade': 'MUST'}}
        after = {'A': {'prioridade': 'SHOULD'}}
        delta = guard.changes('frontend', before, after)
        self.assertEqual(delta[0]['antes'], {'prioridade': 'MUST'})
        self.assertNotIn(guard.record_key(delta[0]), guard.approved_records('', {}, self.sha))

    def test_pr_base_cannot_replace_phase_anchor(self):
        from unittest.mock import patch
        pr = {'base': {'repo': {'full_name': guard.REPOSITORY}, 'ref': 'fase/web', 'sha': 'b'*40},
              'head': {'repo': {'full_name': guard.REPOSITORY}, 'ref': 'fatia/a', 'sha': self.sha}}
        event = {'repository': {'full_name': guard.REPOSITORY}, 'pull_request': pr}
        with patch.object(guard, 'git_ancestor', return_value=True):
            self.assertEqual(guard.ci_base('pull_request', event, self.sha, ''), guard.BASE)
        with patch.object(guard, 'git_ancestor', side_effect=lambda a, b: a != guard.BASE):
            with self.assertRaises(ValueError):
                guard.ci_base('pull_request', event, self.sha, '')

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

    def test_reference_tampering_rejected(self):
        from unittest.mock import patch
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as tmp:
            fake = Path(tmp) / 'reference.json'
            fake.write_text('{"frontend": {}, "produto": {}}', encoding='utf8')
            with patch.object(guard, 'REFERENCE', fake), self.assertRaises(ValueError):
                guard.trusted_reference()

    def test_manual_requires_distinct_reviewer(self):
        from unittest.mock import patch
        self.assertFalse(guard.manual_ok('FE-01-02', 'PASS_MANUAL: FE-01-02 | a | b | https://example.org/evidencia | motivo'))
        self.assertFalse(guard.manual_ok('ADV-01b', 'PASS_MANUAL: ADV-01b | a | a | https://example.org/evidencia | motivo'))
        record = 'PASS_MANUAL: ADV-01b | a | b | docs/evidence/relatorio.md | motivo'
        evidence = 'docs/evidence/relatorio.md ' + self.sha
        self.assertFalse(guard.manual_ok('ADV-01b', record))
        self.assertFalse(guard.manual_ok('ADV-01b', record, evidence, self.sha, self.sha))
        with patch.object(guard, 'git_ancestor', return_value=True), patch.object(guard, 'evidence_reference', return_value=True):
            self.assertTrue(guard.manual_ok('ADV-01b', record, evidence, self.sha, self.sha))
            self.assertFalse(guard.manual_ok('ADV-01b', record, 'outro ' + self.sha, self.sha, self.sha))
        self.assertFalse(guard.evidence_reference('https://example.org/evidencia', self.sha))

    def test_expected_result_is_protected(self):
        self.assertIn('resultado_esperado', guard.PROTECTED['frontend'])
        before = {'FE-01-01': {'resultado_esperado': 'original'}}
        after = {'FE-01-01': {'resultado_esperado': 'qualquer resultado'}}
        delta = guard.changes('frontend', before, after)
        self.assertEqual(delta[0]['depois'], {'resultado_esperado': 'qualquer resultado'})
        self.assertFalse(guard.approved_records('', {}, self.sha))

    def test_plan_tables_are_authoritative(self):
        plan = (guard.ROOT / 'docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md').read_text(encoding='utf8')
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

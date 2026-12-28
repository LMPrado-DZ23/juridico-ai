import csv
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PLAN = ROOT / "docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md"
MATRIX = ROOT / "docs/MATRIZ_ACEITE.csv"
GATES = {"G-WEB-1", "G-WEB-2", "G-WEB-3", "G-MOB", "G-DESK", "PILOTO",
         "FECHAMENTO_PILOTO", "G-ESC-1", "G-ESC-2", "POS_PILOTO"}


def section_between(plan, level, start, end):
    """Extrai uma seção delimitada por cabeçalhos únicos e ordenados."""
    def heading(number):
        return re.compile(
            rf"^{'#' * level} {re.escape(number)}[ \t]+[^\r\n]+\r?$", re.MULTILINE
        )

    starts = list(heading(start).finditer(plan))
    ends = list(heading(end).finditer(plan))
    if len(starts) != 1 or len(ends) != 1:
        raise ValueError(f"Cabeçalhos ausentes ou duplicados: {start}, {end}")
    if starts[0].end() >= ends[0].start():
        raise ValueError(f"Ordem inválida dos cabeçalhos: {start}, {end}")
    section = plan[starts[0].end():ends[0].start()]
    if re.search(rf"^#{{1,{level}}}[ \t]+", section, re.MULTILINE):
        raise ValueError(f"Cabeçalho intermediário inesperado: {start}, {end}")
    return section


def table(section):
    result = {}
    for line in section.splitlines():
        if not line.startswith("| "):
            continue
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if cells and re.fullmatch(r"(RQ|ADV)-[0-9]{2}[a-z]?", cells[0]):
            if cells[0] in result:
                raise ValueError("ID duplicado no plano")
            result[cells[0]] = cells
    return result


class MatrizProdutoTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with MATRIX.open(encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f)
            cls.fields = reader.fieldnames
            cls.rows = list(reader)
        plan = PLAN.read_text(encoding="utf-8")
        cls.rq12 = table(section_between(plan, 2, "12.", "13."))
        cls.adv = table(section_between(plan, 3, "30.2", "30.3"))
        cls.rq31 = table(section_between(plan, 3, "31.4", "31.5"))

    def test_ids_and_columns(self):
        expected = {f"RQ-{n:02}" for n in range(1, 43)} | {
            "RQ-05b", "RQ-13b", "RQ-13c", "RQ-18b", "RQ-30a", "RQ-30b"}
        expected.discard("RQ-30")
        expected |= {f"ADV-{n:02}" for n in range(1, 22)} - {
            "ADV-01", "ADV-07", "ADV-08", "ADV-10", "ADV-13", "ADV-15", "ADV-17"}
        expected |= {"ADV-01a", "ADV-01b", "ADV-01c", "ADV-07a", "ADV-07b",
                     "ADV-08a", "ADV-08b", "ADV-10a", "ADV-10b", "ADV-10c",
                     "ADV-13a", "ADV-13b", "ADV-15a", "ADV-15b", "ADV-17", "ADV-17b"}
        ids = [r["id"] for r in self.rows]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(set(ids), expected)
        self.assertEqual(set(ids), set(self.rq12) | set(self.rq31) | set(self.adv))
        self.assertFalse(set(self.rq12) & set(self.rq31))
        self.assertFalse(set(self.rq12) & set(self.adv))
        self.assertFalse(set(self.rq31) & set(self.adv))
        self.assertEqual(self.fields, ["id", "requisito", "persona", "prioridade",
                         "criterio_aceite", "origem_plano", "estado", "evidencia",
                         "bloqueio", "portao", "sha", "nivel_ci"])

    def test_plan_mapping(self):
        # RQ-14 é verificado em W-1 pelo passo de estados da interface.
        # Os demais portões explícitos vêm da própria tabela do plano.
        special = {"RQ-14": "G-WEB-1"}
        for row in self.rows:
            id_ = row["id"]
            with self.subTest(id=id_):
                if id_ in self.rq12:
                    c = self.rq12[id_]
                    self.assertEqual(row["requisito"], c[1])
                    self.assertEqual(row["persona"], c[2])
                    self.assertEqual(row["prioridade"], "MUST")
                    self.assertIn(c[4], row["criterio_aceite"])
                    explicit_gate = re.search(r"portão (G-[A-Z-]+[0-9]?)", c[4])
                    expected_gate = explicit_gate.group(1) if explicit_gate else special.get(id_, "G-WEB-2")
                    self.assertEqual(row["portao"], expected_gate)
                elif id_ in self.rq31:
                    c = self.rq31[id_]
                    self.assertEqual(row["requisito"], c[1])
                    self.assertEqual(row["persona"], c[2])
                    self.assertEqual(row["prioridade"], c[3])
                    self.assertEqual(row["portao"], c[4])
                    self.assertIn(c[5], row["criterio_aceite"])
                else:
                    c = self.adv[id_]
                    self.assertEqual(row["requisito"], c[1])
                    # A tabela §30.2 não define uma persona para os achados ADV.
                    self.assertEqual(row["persona"], "")
                    self.assertEqual(row["prioridade"], c[6])
                    self.assertEqual(row["portao"], c[5].split()[0])
                    self.assertIn(c[3], row["criterio_aceite"])
                    self.assertIn(c[4], row["criterio_aceite"])

    def test_evidence_and_states(self):
        for row in self.rows:
            with self.subTest(id=row["id"]):
                self.assertIn(row["portao"], GATES)
                self.assertIn(row["prioridade"], {"MUST", "SHOULD", "COULD"})
                self.assertTrue(row["criterio_aceite"])
                self.assertTrue(row["origem_plano"])
                self.assertIn(row["estado"], {"NOT_VERIFIED", "NOT_RUN", "PARTIAL",
                              "LOCAL_VERIFIED", "STATIC_VERIFIED", "CI_VERIFIED",
                              "PASS", "FAIL", "BLOCKED_BY_BACKEND", "BLOCKED_BY_OWNER"})
                if row["estado"] in {"PASS", "CI_VERIFIED"}:
                    self.assertTrue(row["evidencia"])
                    self.assertRegex(row["sha"], r"^[0-9a-f]{40}$")
                    self.assertFalse(row["bloqueio"])
                if row["estado"] in {"LOCAL_VERIFIED", "STATIC_VERIFIED", "PARTIAL", "FAIL"}:
                    self.assertTrue(row["evidencia"])
                if row["estado"].startswith("BLOCKED_BY_"):
                    self.assertTrue(row["bloqueio"])
                    self.assertTrue(row["evidencia"])
                if row["estado"] in {"NOT_VERIFIED", "NOT_RUN"}:
                    self.assertFalse(row["sha"])
                    self.assertFalse(row["evidencia"])
                    self.assertFalse(row["nivel_ci"])
                    # O campo bloqueio pode registrar uma dependência futura,
                    # ainda sem tentativa de verificação do requisito.
                if row["estado"] == "CI_VERIFIED":
                    self.assertRegex(row["evidencia"], r"actions/runs/[0-9]+")
                    self.assertIn(row["nivel_ci"], {"branch", "portao"})

"""Compara contratos declarados em TypeScript com as rotas OpenAPI da API configurada."""

import re
from pathlib import Path

from dz23_api.main import app

ROOT = Path(__file__).resolve().parents[2]


def normalize(path: str) -> str:
    return re.sub(r"\{[^}]+\}", "{}", path)


def main() -> None:
    source = (ROOT / "web/src/contracts/index.ts").read_text(encoding="utf-8")
    declared = re.findall(
        r'id: "([^"]+)",\s*method: "([A-Z]+)",\s*path: "([^"]+)"', source
    )
    routes = {
        (method.upper(), normalize(path))
        for path, methods in app.openapi()["paths"].items()
        for method in methods
    }
    print("Contrato | Método | Caminho | Rota OpenAPI")
    print("--- | --- | --- | ---")
    for identifier, method, path in declared:
        found = (method, normalize(path)) in routes
        print(f"{identifier} | {method} | {path} | {'presente' if found else 'ausente'}")
    print("A presença de rota não comprova schemas, autorização ou integração funcional.")


if __name__ == "__main__":
    main()

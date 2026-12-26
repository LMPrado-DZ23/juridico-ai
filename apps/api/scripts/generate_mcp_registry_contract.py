from __future__ import annotations

import argparse
from pathlib import Path

from dz23_api.mcp_contract import render_mcp_registry_contract


def main() -> None:
    parser = argparse.ArgumentParser(description="Gera o contrato TypeScript do registry MCP.")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(render_mcp_registry_contract(), encoding="utf-8")


if __name__ == "__main__":
    main()

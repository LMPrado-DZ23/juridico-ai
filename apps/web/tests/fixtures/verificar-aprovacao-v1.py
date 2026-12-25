"""Verifica os vetores fixos com Python, sem importar codigo de producao."""
import hashlib
import json
import unicodedata
from pathlib import Path


def normalize(value):
    if isinstance(value, str):
        return unicodedata.normalize("NFC", value)
    if isinstance(value, list):
        return [normalize(item) for item in value]
    if isinstance(value, dict):
        return {key: normalize(item) for key, item in value.items()}
    return value


def main():
    vectors = json.loads(Path(__file__).with_name("approval-canonical-v1.json").read_text(encoding="utf-8"))
    for index, vector in enumerate(vectors):
        payload = normalize(vector["payload"])
        payload["decisao_humana"]["teses_descartadas"].sort()
        canonical = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        digest = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
        if canonical != vector["json"] or digest != vector["sha256"]:
            raise ValueError(f"Vetor divergente: {index}")
    print(f"PASS: {len(vectors)} vetores")


if __name__ == "__main__":
    main()

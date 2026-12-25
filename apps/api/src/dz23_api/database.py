from __future__ import annotations

from collections.abc import Generator
from typing import Annotated

import psycopg
from fastapi import Depends

from .config import Settings, get_settings


class DatabaseUnavailable(Exception):
    """A API não conseguiu abrir uma conexão com o banco configurado."""


def get_connection(
    settings: Annotated[Settings, Depends(get_settings)],
) -> Generator[psycopg.Connection, None, None]:
    if not settings.database_url:
        raise DatabaseUnavailable("Banco de dados não configurado")
    try:
        connection = psycopg.connect(settings.database_url)
    except psycopg.Error as exc:
        raise DatabaseUnavailable("Banco de dados indisponível") from exc
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()

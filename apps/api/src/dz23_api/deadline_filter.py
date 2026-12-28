from datetime import date


def confirmed_deadline_bounds(
    start: str | None, end: str | None
) -> tuple[date | None, date | None]:
    """Valida limites civis inclusivos, sem conversão de fuso horário."""

    def parse(value: str | None) -> date | None:
        if value is None:
            return None
        if len(value) != 10:
            raise ValueError("Data civil inválida.")
        try:
            parsed = date.fromisoformat(value)
        except ValueError:
            raise ValueError("Data civil inválida.") from None
        if parsed.isoformat() != value:
            raise ValueError("Data civil inválida.")
        return parsed

    lower, upper = parse(start), parse(end)
    if lower is not None and upper is not None and lower > upper:
        raise ValueError("Intervalo de prazo inválido.")
    return lower, upper

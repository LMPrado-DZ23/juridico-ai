from dz23_api.inventory import evaluate_inventory_gate


def test_inventory_gate_allows_only_complete_inventory_with_ready_page():
    result = evaluate_inventory_gate(
        arquivos_contabilizados=2,
        arquivos_total=2,
        paginas_contabilizadas=3,
        paginas_total=3,
        paginas_prontas=3,
        paginas_pendentes=0,
        paginas_processando=0,
        paginas_falhas=0,
    )
    assert result.pode_liberar_ato is True
    assert result.bloqueios == []


def test_inventory_gate_explains_incomplete_and_failed_pages():
    result = evaluate_inventory_gate(
        arquivos_contabilizados=1,
        arquivos_total=2,
        paginas_contabilizadas=1,
        paginas_total=3,
        paginas_prontas=0,
        paginas_pendentes=1,
        paginas_processando=1,
        paginas_falhas=1,
    )
    assert result.pode_liberar_ato is False
    assert result.arquivos_nao_lidos == 1
    assert result.paginas_nao_contabilizadas == 2
    assert len(result.bloqueios) == 5

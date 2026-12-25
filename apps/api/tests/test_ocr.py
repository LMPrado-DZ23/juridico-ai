from dz23_api.ocr import parse_tesseract_tsv


def test_parse_tesseract_tsv_returns_text_confidence_and_boxes():
    payload = (
        "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n"
        "5\t1\t1\t1\t1\t1\t10\t20\t30\t40\t80.0\tpetição\n"
        "5\t1\t1\t1\t1\t2\t45\t20\t20\t40\t60.0\tinicial\n"
    )

    result = parse_tesseract_tsv(payload)

    assert result.text == "petição inicial"
    assert result.confidence == 0.7
    assert result.boxes[0].left == 10
    assert result.boxes[1].width == 20

from pathlib import Path

import pandas as pd
from docx import Document
from openpyxl import load_workbook
from pptx import Presentation
from PyPDF2 import PdfReader


def parse_pdf(file_path: str | Path) -> str:
    """解析 PDF 文件中的文字内容。"""
    reader = PdfReader(str(file_path))
    texts: list[str] = []

    for page_index, page in enumerate(reader.pages, start=1):
        page_text = page.extract_text() or ""
        if page_text.strip():
            texts.append(f"--- 第 {page_index} 页 ---\n{page_text.strip()}")

    return "\n\n".join(texts)


def parse_pptx(file_path: str | Path) -> str:
    """解析 PPTX 文件中各页幻灯片的文字内容。"""
    presentation = Presentation(str(file_path))
    texts: list[str] = []

    for slide_index, slide in enumerate(presentation.slides, start=1):
        slide_texts: list[str] = []

        for shape in slide.shapes:
            if hasattr(shape, "text") and shape.text.strip():
                slide_texts.append(shape.text.strip())

        if slide_texts:
            texts.append(f"--- 第 {slide_index} 页幻灯片 ---\n" + "\n".join(slide_texts))

    return "\n\n".join(texts)


def parse_docx(file_path: str | Path) -> str:
    """解析 DOCX 文件中的段落和表格文字。"""
    document = Document(str(file_path))
    texts: list[str] = []

    for paragraph in document.paragraphs:
        paragraph_text = paragraph.text.strip()
        if paragraph_text:
            texts.append(paragraph_text)

    for table_index, table in enumerate(document.tables, start=1):
        rows: list[str] = []
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells]
            row_text = "\t".join(cells).strip()
            if row_text:
                rows.append(row_text)

        if rows:
            texts.append(f"--- 表格 {table_index} ---\n" + "\n".join(rows))

    return "\n\n".join(texts)


def parse_xlsx(file_path: str | Path) -> str:
    """
    解析 XLSX 文件中的工作表内容。

    使用 openpyxl 读取单元格显示值，再用 pandas 生成规整文本，便于后续 AI 工作流使用。
    """
    workbook = load_workbook(filename=str(file_path), data_only=True, read_only=True)
    texts: list[str] = []

    for sheet_name in workbook.sheetnames:
        worksheet = workbook[sheet_name]
        rows = list(worksheet.iter_rows(values_only=True))

        cleaned_rows = [
            ["" if cell is None else str(cell) for cell in row]
            for row in rows
            if any(cell is not None and str(cell).strip() for cell in row)
        ]

        if not cleaned_rows:
            continue

        dataframe = pd.DataFrame(cleaned_rows)
        sheet_text = dataframe.to_csv(index=False, header=False, sep="\t").strip()
        texts.append(f"--- 工作表：{sheet_name} ---\n{sheet_text}")

    workbook.close()
    return "\n\n".join(texts)


def parse_file(file_path: str | Path) -> str:
    """根据文件扩展名自动选择对应的解析函数。"""
    path = Path(file_path)
    suffix = path.suffix.lower()

    if suffix == ".pdf":
        return parse_pdf(path)
    if suffix == ".pptx":
        return parse_pptx(path)
    if suffix == ".docx":
        return parse_docx(path)
    if suffix == ".xlsx":
        return parse_xlsx(path)

    raise ValueError(f"暂不支持的文件类型：{suffix}")

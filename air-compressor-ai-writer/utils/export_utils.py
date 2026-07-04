from io import BytesIO

from docx import Document


def markdown_to_text(markdown_text: str) -> str:
    """将简单 Markdown 转为纯文本，便于 TXT 下载。"""
    lines: list[str] = []

    for line in (markdown_text or "").splitlines():
        cleaned = line.strip()
        if cleaned.startswith("#"):
            cleaned = cleaned.lstrip("#").strip()
        if cleaned.startswith("- "):
            cleaned = cleaned[2:].strip()
        lines.append(cleaned)

    return "\n".join(lines).strip()


def markdown_to_docx_bytes(markdown_text: str) -> bytes:
    """
    将 Markdown 文章转换为 Word 文件字节。

    当前版本支持常见标题、项目符号和普通段落，适合内部下载后继续编辑。
    """
    document = Document()

    for raw_line in (markdown_text or "").splitlines():
        line = raw_line.strip()

        if not line:
            continue

        if line.startswith("# "):
            document.add_heading(line.replace("# ", "", 1).strip(), level=1)
        elif line.startswith("## "):
            document.add_heading(line.replace("## ", "", 1).strip(), level=2)
        elif line.startswith("### "):
            document.add_heading(line.replace("### ", "", 1).strip(), level=3)
        elif line.startswith("- "):
            document.add_paragraph(line.replace("- ", "", 1).strip(), style="List Bullet")
        else:
            document.add_paragraph(line)

    buffer = BytesIO()
    document.save(buffer)
    return buffer.getvalue()

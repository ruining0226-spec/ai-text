from io import BytesIO
from pathlib import Path

from docx import Document


def markdown_to_text(markdown_text: str) -> str:
    """Convert simple Markdown to plain text for TXT export."""
    lines: list[str] = []

    for line in (markdown_text or "").splitlines():
        cleaned = line.strip()
        if cleaned.startswith("#"):
            cleaned = cleaned.lstrip("#").strip()
        if cleaned.startswith("- "):
            cleaned = cleaned[2:].strip()
        lines.append(cleaned)

    return "\n".join(lines).strip()


def markdown_to_txt(markdown_text: str) -> str:
    """Compatibility wrapper with explicit TXT naming."""
    return markdown_to_text(markdown_text)


def markdown_to_docx_bytes(markdown_text: str) -> bytes:
    """Convert simple Markdown to Word document bytes."""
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


def markdown_to_docx(markdown_text: str) -> bytes:
    """Compatibility wrapper with explicit DOCX naming."""
    return markdown_to_docx_bytes(markdown_text)


def save_article_exports(markdown_text: str, output_dir: Path, filename_prefix: str) -> dict[str, Path]:
    """Save Markdown, TXT, and Word exports for an article."""
    output_dir.mkdir(parents=True, exist_ok=True)

    paths = {
        "markdown_path": output_dir / f"{filename_prefix}.md",
        "txt_path": output_dir / f"{filename_prefix}.txt",
        "docx_path": output_dir / f"{filename_prefix}.docx",
    }
    paths["markdown_path"].write_text(markdown_text or "", encoding="utf-8")
    paths["txt_path"].write_text(markdown_to_txt(markdown_text), encoding="utf-8")
    paths["docx_path"].write_bytes(markdown_to_docx(markdown_text))
    return paths

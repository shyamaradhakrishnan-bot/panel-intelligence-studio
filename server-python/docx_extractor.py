"""Extract text from .docx files (ZIP + XML parsing)."""

import io
import re
import zipfile


def extract_text_from_docx(buf: bytes) -> str:
    """Extract plain text from a .docx file buffer.

    Uses python-zipfile to decompress and parses word/document.xml for <w:t> elements.
    """
    try:
        zf = zipfile.ZipFile(io.BytesIO(buf))
    except zipfile.BadZipFile:
        raise ValueError("Not a valid ZIP/docx file")

    if "word/document.xml" not in zf.namelist():
        raise ValueError("word/document.xml not found in .docx archive")

    xml = zf.read("word/document.xml").decode("utf-8")
    zf.close()

    lines = []
    para_re = re.compile(r"<w:p[\s>][\s\S]*?</w:p>")
    t_re = re.compile(r"<w:t[^>]*>([^<]*)</w:t>")

    for pm in para_re.finditer(xml):
        line = ""
        for tm in t_re.finditer(pm.group(0)):
            line += tm.group(1)
        if line.strip():
            lines.append(line.strip())

    if not lines:
        stripped = re.sub(r"<[^>]+>", " ", xml)
        stripped = re.sub(r"\s+", " ", stripped).strip()
        if stripped:
            return stripped

    return "\n".join(lines)

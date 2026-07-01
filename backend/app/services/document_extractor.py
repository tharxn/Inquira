import os
import fitz
from docx import Document
from pptx import Presentation
import pandas as pd
from fastapi import HTTPException

SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".pptx", ".csv"}


def get_file_extension(filename: str) -> str:
    return os.path.splitext(filename)[1].lower()


def is_supported_file(filename: str) -> bool:
    return get_file_extension(filename) in SUPPORTED_EXTENSIONS


def _extract_pdf_text(file_path: str) -> str:
    pdf = fitz.open(file_path)
    text = ""
    for page in pdf:
        text += page.get_text()
    pdf.close()
    return text


def _extract_docx_text(file_path: str) -> str:
    doc = Document(file_path)
    paragraphs = [para.text for para in doc.paragraphs]

    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    paragraphs.append(cell.text)

    return "\n\n".join(paragraphs)


def _extract_txt_text(file_path: str) -> str:
    with open(file_path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()


def _extract_pptx_text(file_path: str) -> str:
    prs = Presentation(file_path)
    slides_text = []

    for i, slide in enumerate(prs.slides, start=1):
        parts = [f"Slide {i}:"]
        for shape in slide.shapes:
            if hasattr(shape, "text") and shape.text.strip():
                parts.append(shape.text.strip())
        if len(parts) > 1:
            slides_text.append("\n".join(parts))

    return "\n\n".join(slides_text)


def _extract_csv_text(file_path: str) -> str:
    df = pd.read_csv(file_path)
    # Convert to a readable string representation
    # Include shape info so the LLM knows the dataset size
    header = f"CSV file with {len(df)} rows and {len(df.columns)} columns.\n"
    header += f"Columns: {', '.join(df.columns.tolist())}\n\n"
    return header + df.to_string(index=False)


def extract_text(file_path: str, filename: str) -> str:
    extension = get_file_extension(filename)

    if extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported file type '{extension}'. "
                f"Supported types: PDF, Word (.docx), plain text (.txt), "
                f"PowerPoint (.pptx), and CSV (.csv)."
            ),
        )

    try:
        if extension == ".pdf":
            text = _extract_pdf_text(file_path)
        elif extension == ".docx":
            text = _extract_docx_text(file_path)
        elif extension == ".txt":
            text = _extract_txt_text(file_path)
        elif extension == ".pptx":
            text = _extract_pptx_text(file_path)
        elif extension == ".csv":
            text = _extract_csv_text(file_path)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=422,
            detail=(
                f"Could not read this {extension} file — it may be corrupted "
                f"or not a valid {extension} file. ({e})"
            ),
        )

    if not text.strip():
        raise HTTPException(
            status_code=422,
            detail="No readable text was found in this file.",
        )

    return text
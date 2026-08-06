from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, UploadFile, File
import os
import time
import uuid
import requests
from typing import List
from fastapi import HTTPException

from pydantic import BaseModel

from app.services.summarizer import summarize_document
from app.storage.document_store import save_document
from app.storage.document_store import get_document
from app.storage.document_store import get_all_documents
from app.services.question_answer import answer_question
from app.services.chunker import chunk_text
from app.services.embedding_service import generate_embedding, generate_embeddings_batch
from app.services.pinecone_service import add_chunk
from app.services.document_extractor import extract_text, is_supported_file, SUPPORTED_EXTENSIONS
from app.services.research_analyzer import analyze_research_paper
from app.storage.document_store import save_analysis
from app.services.ats_analyzer import analyze_resume

from fastapi.middleware.cors import CORSMiddleware

app= FastAPI()

ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

class QuestionRequest(BaseModel):
    document_id: str
    question: str

class AnalyzeRequest(BaseModel):
    document_id: str

@app.get("/")
def Home():
    return {
        "message": "Multi-Document RAG Research Assistant"
    }

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not is_supported_file(file.filename):
        supported = ", ".join(sorted(SUPPORTED_EXTENSIONS))
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Supported types: {supported}",
        )

    file_path = os.path.join(UPLOAD_FOLDER,file.filename)

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    text = extract_text(file_path, file.filename)

    chunks = chunk_text(text)

    print(f"Created {len(chunks)} chunks")

    document_id = str(uuid.uuid4())

    # --- batched embedding call instead of one request per chunk ---
    try:
        embeddings = generate_embeddings_batch(chunks)
    except requests.exceptions.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Embedding service is waking up (free-tier cold start). Please retry in ~20 seconds."
        )

    for index, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
        chunk_id = f"{document_id}_chunk_{index}"
        add_chunk(chunk_id=chunk_id, text=chunk, embedding=embedding, document_id=document_id)

    start = time.time()

    summary = summarize_document(text)

    end = time.time()

    save_document(
        document_id,
        file.filename,
        text,
        summary
    )

    return {
        "document_id": document_id,
        "filename": file.filename,
        "processing_time": round(end - start, 2),
        "summary": summary
    }


@app.get("/documents")
def list_documents():
    return get_all_documents()

@app.get("/documents/{document_id}")
def get_document_by_id(document_id: str):
    document = get_document(document_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )
    
    return document

@app.post("/upload-multiple")
async def upload_multiple_documents(files: List[UploadFile] = File(...)):

    results = []

    overall_start = time.time()

    for file in files:

        unique_filename = (f"{uuid.uuid4()}_{file.filename}")

        file_path = os.path.join(UPLOAD_FOLDER,unique_filename)

        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        if not is_supported_file(file.filename):
            results.append({
                "filename": file.filename,
                "error": "Unsupported file type. Supported types: .pdf, .docx, .txt",
            })
            continue

        try:
            text = extract_text(file_path, file.filename)
        except HTTPException as e:
            results.append({
                "filename": file.filename,
                "error": e.detail,
            })
            continue

        summary = summarize_document(text)

        document_id = str(uuid.uuid4())

        save_document(
            document_id,
            file.filename,
            text,
            summary
        )

        results.append({
            "document_id": document_id,
            "filename": file.filename,
            "summary": summary
        })

    overall_end = time.time()

    return {
        "success": True,
        "documents": results,
        "processing_time": round(overall_end - overall_start,2),
    }


@app.post("/ask")
def ask_question(request: QuestionRequest):

    document = get_document(request.document_id)

    if document is None:
        raise HTTPException(status_code=404,
                            detail="Document not Found"
        )
    
    response = answer_question(request.document_id,request.question)

    return {
        "document_id": request.document_id,
        "question": request.question,
        "answer": response["answer"]
    }

@app.post("/analyze")
def analyze_document(request: AnalyzeRequest):

    document = get_document(request.document_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not Found"
        )

    analysis = analyze_research_paper(document["text"])

    save_analysis(request.document_id, analysis)

    return {
        "document_id": request.document_id,
        "analysis": analysis
    }

@app.post("/analyze-resume")
async def analyze_resume_endpoint(file: UploadFile = File(...)):

    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    text = extract_text(file_path, file.filename)

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from document. Make sure it's not a scanned image."
        )
    
    try:
        result = analyze_resume(text)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )
    
    return {
        "filename": file.filename,
        "score": result["score"],
        "sections": result["sections"],
        "issues": result["issues"],
        "suggestions": result["suggestions"],
        "keywords_found": result.get("keywords_found", []),
        "keywords_missing": result.get("keywords_missing", [])
    }
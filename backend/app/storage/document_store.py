documents = {}

def save_document(
        document_id,
        filename,
        text,
        summary
):
    documents[document_id] = {
        "filename": filename,
        "text": text,
        "summary": summary,
        "analysis": None
    }

def get_document(document_id):
    return documents.get(document_id)

def get_all_documents():
    return documents

def save_analysis(document_id, analysis):
    if document_id in documents:
        documents[document_id]["analysis"] = analysis
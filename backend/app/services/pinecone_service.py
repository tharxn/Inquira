import os
from pinecone import Pinecone, ServerlessSpec

PINECONE_API_KEY = os.environ["PINECONE_API_KEY"]
INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "inquira-documents")
EMBEDDING_DIM = 384  # all-MiniLM-L6-v2 output size

pc = Pinecone(api_key=PINECONE_API_KEY)

# Create the index once, if it doesn't already exist
existing_indexes = [idx["name"] for idx in pc.list_indexes()]

if INDEX_NAME not in existing_indexes:
    pc.create_index(
        name=INDEX_NAME,
        dimension=EMBEDDING_DIM,
        metric="cosine",
        spec=ServerlessSpec(
            cloud="aws",
            region="us-east-1"
        )
    )

index = pc.Index(INDEX_NAME)


def add_chunk(
        chunk_id,
        text,
        embedding,
        document_id
):
    index.upsert(
        vectors=[
            {
                "id": chunk_id,
                "values": embedding,
                "metadata": {
                    "document_id": document_id,
                    "text": text
                }
            }
        ]
    )


def search_chunks(
    embedding,
    n_results=3
):
    results = index.query(
        vector=embedding,
        top_k=n_results,
        include_metadata=True
    )
    return _format_results(results)


def search_document_chunks(
        embedding,
        document_id,
        n_results=3
):
    results = index.query(
        vector=embedding,
        top_k=n_results,
        include_metadata=True,
        filter={
            "document_id": {"$eq": document_id}
        }
    )
    return _format_results(results)


def _format_results(results):
    """
    Reshape Pinecone's response into the same
    {"documents": [[...]]} shape the old ChromaDB
    code expected, so question_answer.py needs no changes.
    """
    documents = [
        match["metadata"]["text"]
        for match in results.get("matches", [])
    ]
    return {
        "documents": [documents]
    }
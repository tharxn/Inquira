import chromadb

client = chromadb.PersistentClient(
    path="chroma_db"
)

collection = client.get_or_create_collection(
    name="documents"
)

def add_chunk(
        chunk_id,
        text,
        embedding,
        document_id
):
    collection.add(
        ids=[chunk_id],
        embeddings=[embedding],
        documents=[text],
        metadatas=[
            {
                "document_id": document_id
            }
        ]
    )

def search_chunks(
    embedding,
    n_results=3
):
    return collection.query(
        query_embeddings=[embedding],
        n_results=n_results
    )

def search_document_chunks(
        embedding,
        document_id,
        n_results = 3
):
    return collection.query(
        query_embeddings=[embedding],
        n_results=n_results,
        where={
            "document_id": document_id
        }
    )
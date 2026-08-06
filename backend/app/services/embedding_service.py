import os
import time
import requests

HF_EMBEDDING_URL = os.environ["HF_EMBEDDING_URL"]  # e.g. https://your-username-inquira-embeddings.hf.space/embed
HF_EMBEDDING_BATCH_URL = HF_EMBEDDING_URL.replace("/embed", "/embed-batch")
HF_API_TOKEN = os.getenv("HF_API_TOKEN")  # same value as API_TOKEN secret set on the Space


def _headers():
    headers = {}
    if HF_API_TOKEN:
        headers["Authorization"] = f"Bearer {HF_API_TOKEN}"
    return headers


def generate_embedding(text: str, input_type: str = "passage"):
    """Single embedding - used for question embedding in Q&A (one-off, low volume)."""
    return _call_with_retry(
        url=HF_EMBEDDING_URL,
        payload={"text": text, "input_type": input_type},
        key="embedding",
    )


def generate_embeddings_batch(texts: list[str], input_type: str = "passage"):
    """Batch embeddings - use for document upload/chunking to cut round trips."""
    return _call_with_retry(
        url=HF_EMBEDDING_BATCH_URL,
        payload={"texts": texts, "input_type": input_type},
        key="embeddings",
    )


def _call_with_retry(url, payload, key, retries=2, timeout=60):
    last_error = None

    for attempt in range(retries + 1):
        try:
            response = requests.post(url, json=payload, headers=_headers(), timeout=timeout)
            response.raise_for_status()
            return response.json()[key]
        except requests.exceptions.RequestException as e:
            last_error = e
            if attempt < retries:
                time.sleep(3 * (attempt + 1))  # 3s, then 6s backoff

    raise last_error
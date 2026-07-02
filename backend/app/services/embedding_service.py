import os
import requests

HF_EMBEDDING_URL = os.environ["HF_EMBEDDING_URL"]  # e.g. https://your-username-inquira-embeddings.hf.space/embed
HF_API_TOKEN = os.getenv("HF_API_TOKEN")  # same value as API_TOKEN secret set on the Space


def generate_embedding(text: str, input_type: str = "passage"):
    headers = {}
    if HF_API_TOKEN:
        headers["Authorization"] = f"Bearer {HF_API_TOKEN}"

    response = requests.post(
        HF_EMBEDDING_URL,
        json={"text": text, "input_type": input_type},
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()["embedding"]
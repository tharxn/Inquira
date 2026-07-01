from openai import OpenAI
from dotenv import load_dotenv
import os

from groq import Groq

from app.services.embedding_service import generate_embedding
from app.services.pinecone_service import search_document_chunks
from app.storage.chat_store import save_message, get_history

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def answer_question(
    document_id: str,
    question: str
):

    # Generate embedding for the question
    question_embedding = generate_embedding(question)

    # Search relevant chunks from ChromaDB
    results = search_document_chunks(
        embedding=question_embedding,
        document_id=document_id,
        n_results=5
    )

    # Combine retrieved chunks
    relevant_chunks = "\n\n".join(
        results["documents"][0]
    )

    # Get previous conversation history
    history = get_history(
        document_id
    )

    # Build messages for the LLM
    messages = [
        {
            "role": "system",
            "content": """
            You are a document assistant.

            Answer ONLY using the provided context.

            If the answer is not available in the context,
            say:

            'The document does not contain this information.'
            """
        }
    ]

    # Add previous conversation
    messages.extend(history)

    # Add current question and retrieved context
    messages.append(
        {
            "role": "user",
            "content": f"""
            CONTEXT:

            {relevant_chunks}

            QUESTION:

            {question}
            """
        }
    )

    # Generate answer
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages
    )

    answer = response.choices[0].message.content

    # Save conversation history
    save_message(
        document_id,
        "user",
        question
    )

    save_message(
        document_id,
        "assistant",
        answer
    )

    return {
        "answer": answer
    }
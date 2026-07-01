import os
import time
from openai import OpenAI
from app.services.chunker import chunk_text
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def summarize_document(text: str):

    text = text[:15000]

    chunks = chunk_text(text)

    chunk_summaries = []

    for chunk in chunks:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": """
                    Summarize this section
                    of the document in detail.
                    """
                },
                {
                    "role": "user",
                    "content": chunk
                }
            ]
        )

        chunk_summaries.append(response.choices[0].message.content)
        time.sleep(10)
    
    combined_summary = "\n".join(chunk_summaries)

    try:
        final_response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": """
                    Create a detailed final summary with:

                    1. Overview
                    2. Key Points
                    3. Important Findings
                    4. Conclusion
                    """
                },
                {
                    "role": "user",
                    "content": combined_summary
                }
            ]
        )
        return final_response.choices[0].message.content

    except Exception as e:
        print("OPENROUTER ERROR:")
        print(e)
        raise
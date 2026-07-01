import os
import time
from groq import Groq
from dotenv import load_dotenv
from app.services.chunker import chunk_text

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

CHUNK_EXTRACTION_PROMPT = """
You are analyzing a section of an academic research paper.

Extract any information relevant to these research-paper categories,
ONLY if present in this text:

- Abstract / Research Objective
- Methodology / Approach
- Key Findings / Results
- Data / Experiments
- Limitations
- Conclusion / Future Work

For each category you find content for, write it clearly under that
category's label. Skip categories with no relevant content in this chunk.
Be specific and preserve numbers, metrics, and technical terms exactly.
"""

FINAL_STRUCTURE_PROMPT = """
You are building a structured research paper breakdown from extracted notes.

Organize the content into EXACTLY this markdown format:

## Abstract
(What the paper is about and its research objective)

## Methodology
(How the research was conducted - methods, data, approach)

## Key Findings
(The main results and discoveries, as a bulleted list)

## Limitations
(Any limitations the authors mention)

## Conclusion
(Final takeaways and future work suggestions)

Rules:
- Use ONLY the information provided below. Do not invent details.
- If a section has no information available, write:
  "Not explicitly stated in the document."
- Keep findings specific - include numbers, metrics, and comparisons where present.
- Do not add a title or any text outside the five sections above.
"""

def analyze_research_paper(text:str):

    text = text[:15000]

    chunks = chunk_text(text)

    print(f"Analyzing {len(chunks)} chunks")

    chunk_extractions = []

    for chunk in chunks:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": CHUNK_EXTRACTION_PROMPT},
                {"role": "user", "content": chunk}
            ]
        )
        chunk_extractions.append(response.choices[0].message.content)
        time.sleep(5)
    
    combined_extractions = "\n\n".join(chunk_extractions)

    try:
        final_response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": FINAL_STRUCTURE_PROMPT},
                {"role": "user", "content": combined_extractions}
            ]
        )
        return final_response.choices[0].message.content
    
    except Exception as e:
        print("RESEARCH ANALYZER ERROR:")
        print(e)
        raise
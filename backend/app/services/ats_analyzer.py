import json
import os
from groq import Groq

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def analyze_resume(text: str) -> dict:
    prompt = f"""
You are an expert ATS (Applicant Tracking System) resume analyzer.

Analyze the resume below and respond ONLY with a valid JSON object.
No markdown, no explanation, no extra text — just the raw JSON.

Use this exact structure:
{{
  "score": <integer 0-100>,
  "sections": {{
    "contact_info": true or false,
    "summary": true or false,
    "experience": true or false,
    "education": true or false,
    "skills": true or false
  }},
  "issues": [
    "issue 1",
    "issue 2"
  ],
  "suggestions": [
    "suggestion 1",
    "suggestion 2"
  ],
  "keywords_found": ["keyword1", "keyword2"],
  "keywords_missing": ["keyword1", "keyword2"]
}}

Score the resume based on:
- Presence of key sections (contact, summary, experience, education, skills)
- Use of strong action verbs (led, built, improved, reduced, etc.)
- Quantified achievements (numbers, percentages, metrics)
- No ATS-unfriendly formatting (tables, columns, images, headers/footers)
- Keyword density relevant to common job descriptions
- Clean, consistent formatting

RESUME:
{text}
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]

    raw = raw.strip()
    result = json.loads(raw)
    return result
# AI Service

FastAPI service for the UkilApa legal assistant. It ranks supplied resource passages by keyword/TF-IDF matching (English and Bangla) and returns the matched passage with source citations, or a safety fallback when no verified source matches. Questions are not stored or logged.

## Run

```bash
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

`POST /ask` accepts:

```json
{
  "question": "...",
  "resources": [
    {
      "title": "...",
      "url": "https://...",
      "date": "YYYY-MM-DD",
      "topic": "...",
      "content": "..."
    }
  ]
}
```

and returns `{ "answer": "...", "sources": [{ "title": "...", "url": "...", "date": "..." }] }`.

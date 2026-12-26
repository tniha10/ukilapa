# AI Service

FastAPI service for the UkilApa legal assistant. It uses simple English and
Bangla keyword matching (with topic synonyms) over the approved resources
supplied by the server, looking at `lawName`, `topic`, `textEn` and `textBn`.
No embeddings, models, or external AI APIs are used.

The response contains exact stored text as a quote with its source. Questions
are not stored or logged. If nothing matches, a safety fallback is returned.

## Run

```bash
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

`POST /ask` accepts:

```json
{
  "question": "...",
  "lang": "en",
  "resources": [
    {
      "id": "resource-id",
      "title": "...",
      "url": "https://...",
      "date": "YYYY-MM-DD",
      "topic": "...",
      "lawName": "...",
      "section": "...",
      "textBn": "...",
      "textEn": "..."
    }
  ]
}
```

`lang` is `"en"` or `"bn"` and controls which stored text is quoted. The
response is:

```json
{
  "answer": "exact stored quote",
  "language": "en",
  "results": [
    {
      "resourceId": "resource-id",
      "lawName": "...",
      "section": "...",
      "quote": "exact stored quote"
    }
  ],
  "sources": [{ "title": "...", "url": "...", "date": "YYYY-MM-DD" }]
}
```

from fastapi import FastAPI
from pydantic import BaseModel, Field

from matching import answer_question

app = FastAPI(title="UkilApa Legal Assistant")


class ResourceInput(BaseModel):
    title: str = ""
    url: str = ""
    date: str | None = None
    topic: str | None = None
    content: str | None = None


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    resources: list[ResourceInput] = Field(default_factory=list)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/ask")
def ask(payload: AskRequest):
    return answer_question(
        payload.question,
        [resource.model_dump() for resource in payload.resources],
    )

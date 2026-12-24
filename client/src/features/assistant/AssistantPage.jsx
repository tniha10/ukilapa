import { useState } from "react";
import { askAssistant } from "../../shared/api.js";
import { useLanguage } from "../../shared/LanguageContext.jsx";

function formatDate(value) {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

export default function AssistantPage() {
  const { language } = useLanguage();
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const normalizedQuestion = question.trim();
    if (!normalizedQuestion || loading) return;

    setLoading(true);
    setError("");
    try {
      const data = await askAssistant(normalizedQuestion, language);
      setHistory((previous) => [
        ...previous,
        {
          id: `${Date.now()}-${previous.length}`,
          question: normalizedQuestion,
          answer: data.answer || "",
          results: data.results || [],
          sources: data.sources || [],
        },
      ]);
      setQuestion("");
    } catch (err) {
      setError(err.message || "Could not get an answer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card wide-card">
        <p className="eyebrow">Legal assistant</p>
        <h1>Ask a question</h1>
        <p className="lead">
          Describe your situation in English or Bangla. The assistant explains which approved
          laws may be relevant, using passages from verified sources only.
        </p>

        <div className="notice-box" role="note">
          <p><strong>This is preliminary information, not legal advice or a substitute for a lawyer.</strong></p>
          <p>
            Questions are sent to an external AI service. Do not include names, phone numbers or
            addresses.
          </p>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Describe what is happening</span>
            <textarea
              rows={4}
              required
              maxLength={2000}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Describe what is happening, without names, phone numbers or addresses"
            />
          </label>
          <div className="actions-row">
            <button className="button secondary-button" type="submit" disabled={loading}>
              {loading ? "Searching..." : "Ask"}
            </button>
          </div>
        </form>

        {loading && <p className="muted" role="status">Searching approved sources...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="section-block">
          <h2 className="subsection-title">Conversation</h2>
          {history.length === 0 && !loading && (
            <p className="muted">No questions yet.</p>
          )}
          {history.length > 0 && (
            <div className="report-list">
              {history.map((item) => (
                <article key={item.id} className="report-item">
                  <p className="small-text"><strong>Describe what is happening:</strong> {item.question}</p>
                  <p className="summary-text">{item.answer}</p>
                  {item.results.length > 0 ? (
                    <div className="section-block">
                      {item.results.map((result, index) => (
                        <div key={`${result.resourceId}-${index}`} className="section-block">
                          <p className="small-text">
                            {result.lawName && <><strong>Law:</strong> {result.lawName} </>}
                            {result.section && <><strong>Section:</strong> {result.section}</>}
                            {!result.lawName && !result.section && <strong>Relevant legal source</strong>}
                          </p>
                          <blockquote className="summary-text">“{result.quote}”</blockquote>
                          <p className="summary-text">{result.explanation}</p>
                          <p className="small-text">
                            {result.url ? (
                              <a href={result.url} target="_blank" rel="noopener noreferrer">
                                {result.title || result.url}
                              </a>
                            ) : (
                              result.title || "Untitled source"
                            )}
                            {" "}— {formatDate(result.date)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : item.sources.length > 0 ? (
                    <div className="section-block">
                      <p className="small-text"><strong>Sources</strong></p>
                      <ul className="source-list">
                        {item.sources.map((source, index) => (
                          <li key={`${source.url}-${index}`} className="small-text">
                            {source.url ? (
                              <a href={source.url} target="_blank" rel="noopener noreferrer">
                                {source.title || source.url}
                              </a>
                            ) : (
                              source.title || "Untitled source"
                            )}
                            {" "}— {formatDate(source.date)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="small-text muted">No sources cited.</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

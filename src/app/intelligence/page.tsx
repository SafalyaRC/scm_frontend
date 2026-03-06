"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import type { RagResponse } from "@/lib/types";

export default function IntelligencePage() {
  const [question, setQuestion] = useState("");
  const [topK, setTopK] = useState(5);
  const [lastOnly, setLastOnly] = useState(false);
  const [result, setResult] = useState<RagResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await api.queryRag({
        question,
        top_k: topK,
        use_only_last_document: lastOnly,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "RAG request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-wrap">
      <section className="page-hero">
        <h1>Knowledge Intelligence</h1>
        <p>Query indexed documents and augmented inventory context from the same panel.</p>
      </section>

      {error ? <p className="banner banner-danger">{error}</p> : null}
      {loading ? <p className="banner">Generating grounded answer...</p> : null}

      <section className="page-grid grid-2">
        <article className="card">
          <h3>Ask Question</h3>
          <form className="stack" onSubmit={onSubmit}>
            <textarea
              rows={6}
              placeholder="Ask about shipment delays, stock risk, supplier insights..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <div className="row-wrap">
              <input
                className="input"
                type="number"
                min={1}
                max={20}
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value || 5))}
              />
              <label className="muted">
                <input
                  type="checkbox"
                  checked={lastOnly}
                  onChange={(e) => setLastOnly(e.target.checked)}
                  style={{ marginRight: 8 }}
                />
                Restrict to last document
              </label>
            </div>
            <button className="button" type="submit">Run Query</button>
          </form>
        </article>

        <article className="card">
          <h3>Answer</h3>
          {!result ? <p className="muted">Submit a question to view answer and source evidence.</p> : null}
          {result ? (
            <div className="stack">
              <p>{result.answer}</p>
              <div className="kv"><span>Filtered to Last Document</span><strong>{result.filtered_to_last_document ? "Yes" : "No"}</strong></div>
              <div className="kv"><span>Source Count</span><strong>{result.sources?.length ?? 0}</strong></div>
            </div>
          ) : null}
        </article>
      </section>

      <section className="card">
        <h3>Source Chunks</h3>
        {!result?.sources?.length ? <p className="muted">No sources returned yet.</p> : null}
        <div className="list">
          {result?.sources?.map((s, idx) => (
            <div className="item" key={`${s.source}-${idx}`}>
              <div className="kv"><span>Source</span><strong>{s.source || "unknown"}</strong></div>
              <div className="kv"><span>Page</span><strong>{String(s.page || "-")}</strong></div>
              <p className="muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

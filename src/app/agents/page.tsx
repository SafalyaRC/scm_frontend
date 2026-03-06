"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import type { AgentAction, AgentRequest, AgentResponse } from "@/lib/types";

const actions: AgentAction[] = [
  "analyze_inventory",
  "select_supplier",
  "track_shipment",
  "generate_report",
  "ask_document",
  "full_assessment",
];

export default function AgentsPage() {
  const [action, setAction] = useState<AgentAction>("analyze_inventory");
  const [productId, setProductId] = useState("");
  const [shipmentId, setShipmentId] = useState("");
  const [query, setQuery] = useState("");
  const [quantity, setQuantity] = useState(100);
  const [urgency, setUrgency] = useState("normal");
  const [result, setResult] = useState<AgentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload: AgentRequest = {
      action,
      quantity,
      urgency,
    };

    if (action === "analyze_inventory") payload.product_id = productId;
    if (action === "track_shipment") payload.shipment_id = shipmentId;
    if (action === "ask_document") payload.query = query;

    try {
      const response = await api.runAgentAction(payload);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Agent request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-wrap">
      <section className="page-hero">
        <h1>Multi-Agent Orchestration</h1>
        <p>Execute cross-functional actions for inventory, supplier, shipment, and executive reporting.</p>
      </section>

      {error ? <p className="banner banner-danger">{error}</p> : null}
      {loading ? <p className="banner">Executing agent workflow...</p> : null}

      <section className="page-grid grid-2">
        <article className="card">
          <h3>Run Agent Action</h3>
          <form className="stack" onSubmit={onSubmit}>
            <select value={action} onChange={(e) => setAction(e.target.value as AgentAction)}>
              {actions.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>

            <input placeholder="product_id" value={productId} onChange={(e) => setProductId(e.target.value)} />
            <input placeholder="shipment_id" value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} />
            <input placeholder="query" value={query} onChange={(e) => setQuery(e.target.value)} />

            <div className="row-wrap">
              <input
                className="input"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value || 100))}
              />
              <select value={urgency} onChange={(e) => setUrgency(e.target.value)}>
                <option value="normal">normal</option>
                <option value="urgent">urgent</option>
                <option value="immediate">immediate</option>
              </select>
            </div>

            <button className="button" type="submit">Execute Action</button>
            <a className="button button-ghost" href={api.reportPdfUrl} target="_blank" rel="noreferrer">
              Download Report PDF
            </a>
          </form>
        </article>

        <article className="card">
          <h3>Result Payload</h3>
          {!result ? <p className="muted">Run an action to inspect the structured agent output.</p> : null}
          {result ? <pre className="code">{JSON.stringify(result, null, 2)}</pre> : null}
        </article>
      </section>
    </main>
  );
}

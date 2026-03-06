"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { InventoryAnalysis, InventoryItem } from "@/lib/types";
import { statusClass } from "@/lib/ui";

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [analysis, setAnalysis] = useState<InventoryAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await api.getInventory();
      setItems(list);
      if (!selectedProduct && list.length > 0) setSelectedProduct(list[0].product_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, [selectedProduct]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  async function runAnalysis() {
    if (!selectedProduct) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.analyzeInventoryItem(selectedProduct);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-wrap">
      <section className="page-hero">
        <h1>Inventory Intelligence</h1>
        <p>Analyze stock health, reorder posture, and exposure by SKU.</p>
      </section>

      {error ? <p className="banner banner-danger">{error}</p> : null}
      {loading ? <p className="banner">Processing...</p> : null}

      <section className="page-grid grid-2">
        <article className="card">
          <h3>Run Product Analysis</h3>
          <div className="stack">
            <select value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)}>
              <option value="">Select product</option>
              {items.map((i) => (
                <option value={i.product_id} key={i.product_id}>
                  {i.product_id} - {i.product_name}
                </option>
              ))}
            </select>
            <div className="row-wrap">
              <button className="button" type="button" onClick={() => void runAnalysis()}>
                Analyze SKU
              </button>
              <button className="button button-ghost" type="button" onClick={() => void loadInventory()}>
                Reload Inventory
              </button>
            </div>
          </div>

          {analysis ? (
            <div className="stack" style={{ marginTop: 12 }}>
              <div className="row">
                <strong>{analysis.product_name}</strong>
                <span className={statusClass(analysis.status)}>{analysis.status}</span>
              </div>
              <div className="kv"><span>Days Until Stockout</span><strong>{analysis.days_until_stockout}</strong></div>
              <div className="kv"><span>EOQ</span><strong>{analysis.eoq}</strong></div>
              <div className="kv"><span>Safety Stock</span><strong>{analysis.safety_stock}</strong></div>
              <div className="kv"><span>Estimated Order Cost</span><strong>${analysis.estimated_cost}</strong></div>
              <p className="muted">{analysis.recommended_action}</p>
              <p className="muted">{analysis.reasoning}</p>
            </div>
          ) : null}
        </article>

        <article className="card">
          <h3>Inventory Snapshot</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Stock</th>
                  <th>Threshold</th>
                  <th>Warehouse</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.product_id}>
                    <td>{i.product_name}</td>
                    <td>{i.quantity_in_stock}</td>
                    <td>{i.reorder_threshold}</td>
                    <td>{i.warehouse ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </main>
  );
}

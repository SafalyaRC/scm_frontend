"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { CommitResult, ConflictItem, FileRecord, UploadPreviewResponse } from "@/lib/types";

export default function UploadsPage() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [pdfFiles, setPdfFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState<UploadPreviewResponse | null>(null);
  const [commitResult, setCommitResult] = useState<CommitResult | null>(null);
  const [pdfResult, setPdfResult] = useState("");
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadMeta() {
    try {
      const [fileRows, conflictRows] = await Promise.all([api.listUploadedFiles(), api.listConflicts()]);
      setFiles(fileRows);
      setConflicts(conflictRows);
    } catch {
      // keep page functional even when metadata fetch fails
    }
  }

  useEffect(() => {
    void loadMeta();
  }, []);

  async function onCsvPreview(e: FormEvent) {
    e.preventDefault();
    if (!csvFile) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.previewCsv(csvFile);
      setPreview(result);
      setCommitResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV preview failed");
    } finally {
      setLoading(false);
    }
  }

  async function onCsvCommit() {
    if (!preview) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.commitCsv({ file_id: preview.file_id });
      setCommitResult(result);
      await loadMeta();
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV commit failed");
    } finally {
      setLoading(false);
    }
  }

  async function onPdfUpload(e: FormEvent) {
    e.preventDefault();
    if (pdfFiles.length === 0) return;
    setLoading(true);
    setError("");
    try {
      const result = await api.uploadPdf(pdfFiles);
      setPdfResult(`Indexed ${result.chunks_added} chunks.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-wrap">
      <section className="page-hero">
        <h1>Data Ingestion</h1>
        <p>Process structured CSVs and index document PDFs for downstream analysis.</p>
      </section>

      {error ? <p className="banner banner-danger">{error}</p> : null}
      {loading ? <p className="banner">Running upload workflow...</p> : null}
      {commitResult ? <p className="banner banner-success">{commitResult.message}</p> : null}
      {pdfResult ? <p className="banner banner-success">{pdfResult}</p> : null}

      <section className="page-grid grid-2">
        <article className="card">
          <h3>CSV Preview and Commit</h3>
          <form className="stack" onSubmit={onCsvPreview}>
            <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)} />
            <button className="button" type="submit">Preview CSV</button>
          </form>

          {preview ? (
            <div className="stack" style={{ marginTop: 12 }}>
              <div className="kv"><span>File Type</span><strong>{preview.file_type}</strong></div>
              <div className="kv"><span>Total Rows</span><strong>{preview.total_rows}</strong></div>
              <p className="muted">{preview.message}</p>
              <button className="button button-ghost" type="button" onClick={() => void onCsvCommit()}>
                Commit Upload
              </button>
            </div>
          ) : null}
        </article>

        <article className="card">
          <h3>PDF Indexing</h3>
          <form className="stack" onSubmit={onPdfUpload}>
            <input type="file" multiple accept=".pdf" onChange={(e) => setPdfFiles(Array.from(e.target.files ?? []))} />
            <button className="button" type="submit">Index PDF Files</button>
          </form>
        </article>
      </section>

      <section className="page-grid grid-2">
        <article className="card">
          <h3>Upload History</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Type</th>
                  <th>Rows</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {files.slice(0, 15).map((f) => (
                  <tr key={f.file_id}>
                    <td>{f.filename}</td>
                    <td>{f.file_type}</td>
                    <td>{f.row_count}</td>
                    <td>{f.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="card">
          <h3>Conflict Log</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Field</th>
                  <th>Resolution</th>
                </tr>
              </thead>
              <tbody>
                {conflicts.slice(0, 15).map((c) => (
                  <tr key={c.id}>
                    <td>{c.product_name}</td>
                    <td>{c.field}</td>
                    <td>{c.resolution ?? "pending"}</td>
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

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { PageLayout } from "../components/PageLayout.jsx";
import { EmptyState, StatusBadge, formatDate } from "../utils.jsx";

export default function History() {
  const navigate = useNavigate();
  const [all, setAll] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    api.listAnalyses()
      .then(setAll)
      .catch((e) => {
        setError(e.message);
        setAll([]);
      });
  }, []);

  const rows = all?.filter((analysis) =>
    filter === "all" || analysis.prediction.predictedClass === filter,
  );

  return (
    <PageLayout activePage="history">
      <div className="page-head">
        <div>
          <h1>Analysis history</h1>
          <p className="subtitle">Every analysis run on a patient assigned to you, newest first.</p>
        </div>
        <div className="history-filter">
          <label htmlFor="filter">Result filter</label>
          <select
            id="filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All results</option>
            <option value="preictal">Preictal only</option>
            <option value="interictal">Interictal only</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Patient</th><th>Result</th><th>Confidence</th><th>Windows</th><th>File</th></tr>
          </thead>
          <tbody>
            {all === null ? (
              <tr><td colSpan="6" className="table-message">Loading…</td></tr>
            ) : error ? (
              <tr><td colSpan="6" className="table-message">{error}</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan="6"><EmptyState title="Nothing to show">No analyses match this filter.</EmptyState></td></tr>
            ) : rows.map((analysis) => (
              <tr className="clickable" key={analysis.id} onClick={() => navigate(`/result.html?id=${analysis.id}`)}>
                <td className="muted"><Link className="record-link" to={`/result.html?id=${analysis.id}`} onClick={(event) => event.stopPropagation()}>{formatDate(analysis.createdAt)}</Link></td>
                <td><strong>{analysis.patientName}</strong></td>
                <td><StatusBadge status={analysis.prediction.status} /></td>
                <td>{(analysis.prediction.confidence * 100).toFixed(1)}%</td>
                <td>{analysis.windowsAnalysed}</td>
                <td className="muted">{analysis.csvFileName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageLayout>
  );
}

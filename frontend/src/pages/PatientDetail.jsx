import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { PageLayout } from "../components/PageLayout.jsx";
import { Alert, EmptyState, StatusBadge, formatDate } from "../utils.jsx";

export default function PatientDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const id = searchParams.get("id");
  const [patient, setPatient] = useState(null);
  const [analyses, setAnalyses] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("No patient specified.");
      return;
    }

    async function load() {
      try {
        const [patientRow, analysisRows] = await Promise.all([
          api.getPatient(id),
          api.listAnalyses(id),
        ]);
        setPatient(patientRow);
        setAnalyses(analysisRows);
      } catch (e) {
        setError(e.message);
      }
    }
    load();
  }, [id]);

  async function deletePatient() {
    if (!window.confirm("Delete this patient and all their analyses? This cannot be undone.")) return;
    try {
      await api.deletePatient(id);
      navigate("/patients.html");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <PageLayout activePage="patients">
      <div className="page-head">
        <div>
          <div className="eyebrow">Patient record</div>
          <h1>{patient?.name || "Loading…"}</h1>

        </div>
        {id
          ? <Link className="btn" to={`/upload.html?patient=${id}`}>Upload EEG</Link>
          : <a className="btn" href="#">Upload EEG</a>}
      </div>

      {patient && (
        <dl className="patient-facts">
          <div><dt>Age</dt><dd>{patient.age} years</dd></div>
          <div><dt>Sex</dt><dd>{patient.sex}</dd></div>
          <div><dt>City</dt><dd>{patient.city}</dd></div>
          <div><dt>Analyses</dt><dd>{patient.analysesCount}</dd></div>
        </dl>
      )}

      <Alert hidden={!error}>{error}</Alert>

      <h2 className="table-title">Analysis history</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Result</th><th>Confidence</th><th>Windows</th><th>File</th></tr>
          </thead>
          <tbody>
            {analyses === null ? (
              <tr><td colSpan="5" className="table-message">Loading…</td></tr>
            ) : analyses.length === 0 ? (
              <tr><td colSpan="5"><EmptyState title="No analyses yet">Upload an EEG recording to run the model.</EmptyState></td></tr>
            ) : analyses.map((analysis) => (
              <tr className="clickable" key={analysis.id} onClick={() => navigate(`/result.html?id=${analysis.id}`)}>
                <td className="muted"><Link className="record-link" to={`/result.html?id=${analysis.id}`} onClick={(event) => event.stopPropagation()}>{formatDate(analysis.createdAt)}</Link></td>
                <td><StatusBadge status={analysis.prediction.status} /></td>
                <td>{(analysis.prediction.confidence * 100).toFixed(1)}%</td>
                <td>{analysis.windowsAnalysed}</td>
                <td className="muted">{analysis.csvFileName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="record-actions">
        <button className="btn secondary" id="delete" onClick={deletePatient}>Delete patient</button>
      </p>
    </PageLayout>
  );
}

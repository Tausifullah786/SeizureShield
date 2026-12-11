import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { PageLayout } from "../components/PageLayout.jsx";
import { Alert } from "../utils.jsx";

export default function Upload() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const presetPatient = searchParams.get("patient");
  const [patients, setPatients] = useState(null);
  const [patientId, setPatientId] = useState("Loading…");
  const [patientError, setPatientError] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const rows = await api.listPatients();
        setPatients(rows);
        if (!rows.length) {
          setPatientId("");
          return;
        }
        const preset = presetPatient
          ? (rows.some((patient) => patient.id === presetPatient) ? presetPatient : "")
          : rows[0].id;
        setPatientId(preset);
      } catch (e) {
        setPatientError(e.message);
        setPatientId("");
      }
    }
    load();
  }, [presetPatient]);

  async function runAnalysis() {
    setError("");
    if (!patientId) return setError("Select a patient first.");
    if (!file) return setError("Choose a CSV file.");
    if (!file.name.toLowerCase().endsWith(".csv")) return setError("File must be a .csv");

    setBusy(true);
    try {
      const result = await api.uploadAnalysis(patientId, file);
      navigate(`/result.html?id=${result.id}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <PageLayout activePage="dashboard">
      <div className="eyebrow">New analysis</div>
      <h1>Upload EEG</h1>

      <div className="upload-layout">
        <section className="upload-form" aria-label="EEG submission">
          <Alert hidden={!error}>{error}</Alert>
          <Alert kind="info" hidden={!busy}>Running the model and computing explainability… this takes a few seconds.</Alert>

          <div className="field">
            <label htmlFor="patient">Patient</label>
            <select id="patient" value={patientId} onChange={(event) => setPatientId(event.target.value)}>
              {patients === null ? (
                patientError ? <option value="">{patientError}</option> : <option value="Loading…">Loading…</option>
              ) : patients.length === 0 ? (
                <option value="">No patients — add one first</option>
              ) : patients.map((patient) => (
                <option value={patient.id} key={patient.id}>{patient.name} — {patient.age}/{patient.sex}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="file">EEG CSV file</label>
            <input id="file" type="file" accept=".csv" onChange={(event) => setFile(event.target.files?.[0] || null)} />
          </div>

          <button className="btn" id="run" disabled={busy} onClick={runAnalysis}>Run analysis</button>
        </section>
        <aside className="file-guide">
          <h2>Recording requirements</h2>
          <dl>
            <div><dt>File format</dt><dd>CSV</dd></div>
            <div><dt>Channels</dt><dd>23 bipolar</dd></div>
            <div><dt>Window length</dt><dd>4 seconds</dd></div>
            <div><dt>Rows per window</dt><dd>1024</dd></div>
          </dl>
        </aside>
      </div>
    </PageLayout>
  );
}

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { PageLayout } from "../components/PageLayout.jsx";
import { EmptyState, StatusBadge, formatDate } from "../utils.jsx";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ patients: "–", preictal: "–", interictal: "–", analyses: "–" });
  const [patients, setPatients] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [patientRows, analyses] = await Promise.all([
          api.listPatients(),
          api.listAllAnalyses(),
        ]);

        const latest = {};
        let preictal = 0;
        let interictal = 0;
        for (const analysis of analyses) {
          if (!latest[analysis.patientId]) latest[analysis.patientId] = analysis;
          const state = analysis.prediction.predictedClass;
          if (state === "preictal") preictal++;
          if (state === "interictal") interictal++;
        }

        setStats({
          patients: patientRows.length,
          analyses: analyses.length,
          preictal,
          interictal,
        });
        setPatients(patientRows.map((patient) => ({
          ...patient,
          latestAnalysis: latest[patient.id],
        })));
      } catch (e) {
        setError(e.message);
        setPatients([]);
      }
    }
    load();
  }, []);

  return (
    <PageLayout activePage="dashboard">
      <div className="page-head">
        <div>
          <h1>Clinical overview</h1>
          <p className="subtitle">Patients assigned to you, and their most recent analysis.</p>
        </div>
        <a href="/upload.html" className="btn">Upload EEG</a>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="value">{stats.patients}</div>
          <div className="label">Patients under your care</div>
        </div>
        <div className="stat">
          <div className="value warn">{stats.preictal}</div>
          <div className="label">Preictal analyses</div>
        </div>
        <div className="stat">
          <div className="value">{stats.interictal}</div>
          <div className="label">Interictal analyses</div>
        </div>
        <div className="stat">
          <div className="value">{stats.analyses}</div>
          <div className="label">Analyses run</div>
        </div>
      </div>

      <h2 className="table-title">Patient roster</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Patient</th><th>Age / Sex</th><th>Latest status</th><th>Confidence</th><th>Last analysed</th></tr>
          </thead>
          <tbody>
            {patients === null ? (
              <tr><td colSpan="5" className="table-message">Loading…</td></tr>
            ) : error ? (
              <tr><td colSpan="5" className="table-message">{error}</td></tr>
            ) : patients.length === 0 ? (
              <tr><td colSpan="5"><EmptyState title="No patients yet">Add a patient from the Patients page to start running analyses.</EmptyState></td></tr>
            ) : patients.map((patient) => {
              const analysis = patient.latestAnalysis;
              return (
                <tr
                  className="clickable"
                  key={patient.id}
                  onClick={() => navigate(`/patient-detail.html?id=${patient.id}`)}
                >
                  <td><Link className="record-link" to={`/patient-detail.html?id=${patient.id}`} onClick={(event) => event.stopPropagation()}>{patient.name}</Link></td>
                  <td>{patient.age} / {patient.sex}</td>
                  <td><StatusBadge status={analysis ? analysis.prediction.status : null} /></td>
                  <td>{analysis ? `${(analysis.prediction.confidence * 100).toFixed(1)}%` : "—"}</td>
                  <td className="muted">{analysis ? formatDate(analysis.createdAt) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PageLayout>
  );
}

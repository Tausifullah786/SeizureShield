import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { PageLayout } from "../components/PageLayout.jsx";
import { EmptyState, StatusBadge } from "../utils.jsx";

export default function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState(null);
  const [listError, setListError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("M");
  const [city, setCity] = useState("");

  async function load() {
    try {
      setPatients(await api.listPatients());
      setListError("");
    } catch (e) {
      setListError(e.message);
      setPatients([]);
    }
  }

  useEffect(() => { load(); }, []);

  function closeModal() {
    setModalOpen(false);
    setModalError("");
  }

  async function savePatient() {
    setModalError("");
    setSaving(true);
    try {
      await api.createPatient({
        name: name.trim(),
        age: Number.parseInt(age, 10),
        sex,
        city: city.trim(),
      });
      closeModal();
      setName("");
      setAge("");
      setCity("");
      await load();
    } catch (e) {
      setModalError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageLayout activePage="patients">
      <div className="page-head">
        <div>
          <h1>Patients</h1>
          <p className="subtitle">Only the patients assigned to you are listed here.</p>
        </div>
        <button className="btn" onClick={() => setModalOpen(true)}>Add patient</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Patient</th><th>Age</th><th>Sex</th><th>City</th><th>Latest status</th><th>Analyses</th></tr>
          </thead>
          <tbody>
            {patients === null ? (
              <tr><td colSpan="6" className="table-message">Loading…</td></tr>
            ) : listError ? (
              <tr><td colSpan="6" className="table-message">{listError}</td></tr>
            ) : patients.length === 0 ? (
              <tr><td colSpan="6"><EmptyState title="No patients yet">Add your first patient to start uploading recordings.</EmptyState></td></tr>
            ) : patients.map((patient) => (
              <tr
                className="clickable"
                key={patient.id}
                onClick={() => navigate(`/patient-detail.html?id=${patient.id}`)}
              >
                <td><Link className="record-link" to={`/patient-detail.html?id=${patient.id}`} onClick={(event) => event.stopPropagation()}>{patient.name}</Link></td>
                <td>{patient.age}</td>
                <td>{patient.sex}</td>
                <td>{patient.city}</td>
                <td><StatusBadge status={patient.latestStatus} /></td>
                <td>{patient.analysesCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`modal-bg${modalOpen ? " open" : ""}`} id="modal">
        <div className="modal" role="dialog" aria-modal="true" aria-label="Add patient">
          <h2>Add patient</h2>
          <div className={`alert error${modalError ? "" : " hidden"}`} id="modal-error">{modalError}</div>

          <div className="field">
            <label htmlFor="p-name">Full name</label>
            <input id="p-name" type="text" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="p-age">Age</label>
              <input
                id="p-age"
                type="number"
                min="0"
                max="120"
                value={age}
                onChange={(event) => setAge(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="p-sex">Sex</label>
              <select id="p-sex" value={sex} onChange={(event) => setSex(event.target.value)}>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="p-city">City</label>
            <input id="p-city" type="text" value={city} onChange={(event) => setCity(event.target.value)} />
          </div>

          <div className="modal-actions">
            <button className="btn secondary" onClick={closeModal}>Cancel</button>
            <button className="btn" id="save" disabled={saving} onClick={savePatient}>Save patient</button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

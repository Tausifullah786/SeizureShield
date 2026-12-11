import { Brand } from "../components/Brand.jsx";
import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, auth } from "../api.js";
import { Alert } from "../utils.jsx";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("Neurology");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (auth.token()) return <Navigate to="/dashboard.html" replace />;

  async function createAccount() {
    setError("");
    setSubmitting(true);
    try {
      const data = await api.signup({
        name: name.trim(),
        specialty: specialty.trim() || "Neurology",
        email: email.trim(),
        password,
      });
      auth.save(data.access_token, data.doctor);
      navigate("/dashboard.html");
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-wrap">
      <header className="auth-header"><Brand /></header>
      <div className="auth-box">
        <h1>Create clinician account</h1>

        <Alert hidden={!error}>{error}</Alert>

        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" type="text" value={name} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="specialty">Specialty</label>
          <input id="specialty" type="text" value={specialty} onChange={(event) => setSpecialty(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <small className="muted">At least 6 characters.</small>
        </div>

        <button className="btn" id="submit" disabled={submitting} onClick={createAccount}>
          Create account
        </button>

        <p className="auth-foot">Already registered? <Link to="/login.html">Sign in</Link></p>
      </div>
    </main>
  );
}

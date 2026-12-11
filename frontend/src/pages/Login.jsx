import { Brand } from "../components/Brand.jsx";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, auth } from "../api.js";
import { Alert } from "../utils.jsx";

const GOOGLE_CLIENT_ID =
  "573188191346-dj4uvl3an6eurad7u50rhbjdc9l8sflq.apps.googleusercontent.com";
const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

export default function Login() {
  const navigate = useNavigate();
  const googleButton = useRef(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleLogin = useCallback(async (response) => {
    try {
      const data = await api.google(response.credential);
      auth.save(data.access_token, data.doctor);
      navigate("/dashboard.html");
    } catch (e) {
      setError(e.message);
    }
  }, [navigate]);

  useEffect(() => {
    window.handleGoogleLogin = handleGoogleLogin;

    const renderButton = () => {
      const google = window.google?.accounts?.id;
      if (!google || !googleButton.current) return;
      google.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => window.handleGoogleLogin?.(response),
      });
      google.renderButton(googleButton.current, {
        type: "standard",
        width: Math.min(400, googleButton.current.clientWidth),
        text: "signin_with",
        shape: "rectangular",
      });
    };

    if (window.google?.accounts?.id) {
      renderButton();
    } else {
      let script = document.querySelector(`script[src="${GOOGLE_SCRIPT}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = GOOGLE_SCRIPT;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", renderButton, { once: true });
    }

    return () => {
      if (window.handleGoogleLogin === handleGoogleLogin) {
        delete window.handleGoogleLogin;
      }
    };
  }, [handleGoogleLogin]);

  if (auth.token()) return <Navigate to="/dashboard.html" replace />;

  async function doLogin() {
    setError("");
    setSubmitting(true);
    try {
      const data = await api.login({ email: email.trim(), password });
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
        <h1>Clinician sign in</h1>

        <Alert hidden={!error}>{error}</Alert>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") doLogin();
            }}
          />
        </div>

        <button className="btn" id="submit" disabled={submitting} onClick={doLogin}>
          Sign in
        </button>

        <div className="divider">or</div>
        <div ref={googleButton} id="google-sign-in" />

        <p className="auth-foot">No account? <Link to="/signup.html">Create one</Link></p>
      </div>
    </main>
  );
}

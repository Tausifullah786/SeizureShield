import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../api.js";
import { Brand } from "./Brand.jsx";

const links = [
  { href: "/dashboard.html", label: "Dashboard", key: "dashboard" },
  { href: "/patients.html", label: "Patients", key: "patients" },
  { href: "/history.html", label: "History", key: "history" },
];

function WorkspaceHeader({ activePage }) {
  const navigate = useNavigate();
  const doctor = auth.doctor() || { name: "Doctor", specialty: "" };

  function signOut() {
    auth.clear();
    navigate("/login.html");
  }

  return (
    <header className="workspace-header">
      <div className="header-inner">
        <Brand />
        <nav className="nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.key}
              to={link.href}
              className={link.key === activePage ? "active" : ""}
              aria-current={link.key === activePage ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="account">
          <div>
            <div className="name">{doctor.name}</div>
            <div className="role">{doctor.specialty || ""}</div>
          </div>
          <button onClick={signOut}>Sign out</button>
        </div>
      </div>
    </header>
  );
}

export function PageLayout({ activePage, children }) {
  return (
    <div className="layout">
      <WorkspaceHeader activePage={activePage} />
      <main className="main">{children}</main>
    </div>
  );
}

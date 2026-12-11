import React, { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { auth } from "./api.js";
import Dashboard from "./pages/Dashboard.jsx";
import History from "./pages/History.jsx";
import Login from "./pages/Login.jsx";
import PatientDetail from "./pages/PatientDetail.jsx";
import Patients from "./pages/Patients.jsx";
import Result from "./pages/Result.jsx";
import Signup from "./pages/Signup.jsx";
import Upload from "./pages/Upload.jsx";

const pages = [
  { path: "/login.html", title: "Sign in", Component: Login, publicPage: true },
  { path: "/signup.html", title: "Create account", Component: Signup, publicPage: true },
  { path: "/dashboard.html", title: "Dashboard", Component: Dashboard },
  { path: "/patients.html", title: "Patients", Component: Patients },
  { path: "/patient-detail.html", title: "Patient", Component: PatientDetail },
  { path: "/history.html", title: "History", Component: History },
  { path: "/result.html", title: "Analysis result", Component: Result },
  { path: "/upload.html", title: "Upload EEG", Component: Upload },
];

function HomeRedirect() {
  return <Navigate to={auth.token() ? "/dashboard.html" : "/login.html"} replace />;
}

function Page({ page }) {
  const { Component, title, publicPage } = page;
  useEffect(() => {
    document.title = `${title} · SeizureShield`;
  }, [title]);

  if (!publicPage && !auth.token()) return <Navigate to="/login.html" replace />;
  return <Component />;
}

export default function App() {
  return (
    <Routes>
      {pages.map((page) => (
        <Route key={page.path} path={page.path} element={<Page page={page} />} />
      ))}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

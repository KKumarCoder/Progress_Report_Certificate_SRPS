import React, { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";

export default function PublicMarksheet() {
  const [admissionNo, setAdmissionNo] = useState("");
  const [dob, setDob] = useState("");
  const [session, setSession] = useState("2025-26");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const sessions = ["2024-25", "2025-26", "2026-27"];

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const res = await fetch("/api/public/board-marksheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admissionNo: admissionNo.trim(),
          dob: dob.trim(),
          session,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Unable to fetch marksheet.");
      setResult(json);
    } catch (err) {
      setError(err.message || "Unable to fetch marksheet.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="verify-page" style={{ minHeight: "100vh", padding: "24px 14px" }}>
      <div className="verify-card" style={{ maxWidth: 680, margin: "0 auto" }}>
        <div className="verify-header">
          <div className="verify-school-brand">
            <img src="/srps-crest-logo.jpg" alt="SRPS Logo" className="verify-logo" />
            <div>
              <span className="verify-school-eyebrow">STUDENT MARKSHEET PORTAL</span>
              <h1 className="verify-school-name">Shree Ram Public School</h1>
              <p className="verify-school-sub">Kanhra-Badhra (Charkhi Dadri), Haryana · CBSE Aff. No. 532046</p>
            </div>
          </div>
          <a href="/login" className="btn" style={{ textDecoration: "none", fontSize: 12.5 }}>
            <ArrowLeft size={14} /> Staff Login
          </a>
        </div>

        <form onSubmit={submit} style={{ display: "grid", gap: 14, marginTop: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
                <User size={13} /> Admission Number
              </span>
              <input
                required
                value={admissionNo}
                onChange={(e) => setAdmissionNo(e.target.value)}
                placeholder="e.g. 508"
                style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #cbd5e1" }}
              />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
                <Calendar size={13} /> Date of Birth
              </span>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #cbd5e1" }}
              />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
                <GraduationCap size={13} /> Academic Session
              </span>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                style={{ padding: "10px 12px", borderRadius: 10, border: "1.5px solid #cbd5e1" }}
              >
                {sessions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>

          <button type="submit" className="btn primary" disabled={busy} style={{ justifyContent: "center", padding: "12px 18px" }}>
            <Search size={16} /> {busy ? "Searching Marksheet…" : "Get My Marksheet"}
          </button>
        </form>

        {error && (
          <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 12, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", fontSize: 13, fontWeight: 600 }}>
            {error}
          </div>
        )}

        {result && (
          <div style={{ marginTop: 20, display: "grid", gap: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 14, borderRadius: 12, background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {result.student.photo && (
                  <img
                    src={result.student.photo}
                    alt={result.student.name}
                    style={{ width: 48, height: 48, borderRadius: 10, objectFit: "cover" }}
                  />
                )}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#15803d", fontSize: 11.5, fontWeight: 800 }}>
                    <CheckCircle2 size={14} /> OFFICIAL CBSE BOARD MARKSHEET FOUND
                  </div>
                  <b style={{ fontSize: 16 }}>{result.student.name}</b>
                  <div style={{ fontSize: 12, color: "#475569" }}>
                    Adm No: <b>{result.student.admissionNo}</b> · Class {result.student.className} - {result.student.section} · Session {result.session}
                  </div>
                </div>
              </div>
              <a
                href={result.marksheet.downloadUrl}
                className="btn primary"
                style={{ textDecoration: "none" }}
              >
                <Download size={16} /> Download Marksheet
              </a>
            </div>

            <div style={{ border: "1px solid #cbd5e1", borderRadius: 12, overflow: "hidden", background: "#f8fafc" }}>
              {result.marksheet.fileType === "pdf" ? (
                <iframe
                  src={result.marksheet.previewUrl}
                  title="CBSE Board Marksheet PDF"
                  style={{ width: "100%", height: 520, border: 0 }}
                />
              ) : (
                <img
                  src={result.marksheet.previewUrl}
                  alt="CBSE Board Marksheet"
                  style={{ width: "100%", display: "block", objectFit: "contain", maxHeight: 650 }}
                />
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#64748b" }}>
              <ShieldCheck size={15} />
              <span>Official record uploaded by Shree Ram Public School ({result.marksheet.fileName}).</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";

export default function PublicMarksheet() {
  const [admissionNo, setAdmissionNo] = useState("");
  const [dob, setDob] = useState("");
  const [session, setSession] = useState("2026-27");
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
    <div
      style={{
        minHeight: "100vh",
        padding: "28px 14px 40px",
        background: "linear-gradient(155deg, #0b2536 0%, #13465f 55%, #0f3649 100%)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 760,
          borderRadius: 22,
          overflow: "hidden",
          background: "#ffffff",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
        }}
      >
        {/* Top School Banner */}
        <div
          style={{
            padding: "22px 24px",
            background: "linear-gradient(135deg, #0f3d56 0%, #1b6282 100%)",
            color: "#ffffff",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            borderBottom: "3px solid #c59b52",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img
              src="/srps-crest-logo.jpg"
              alt="SRPS Logo"
              style={{
                width: 60,
                height: 60,
                borderRadius: 14,
                objectFit: "contain",
                background: "#ffffff",
                padding: 4,
                boxShadow: "0 6px 16px rgba(0,0,0,0.2)",
              }}
            />
            <div style={{ display: "grid", gap: 3 }}>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.09em",
                  color: "#fde68a",
                }}
              >
                CLASS 10 &amp; 12 · CBSE BOARD MARKSHEET PORTAL
              </span>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
                Shree Ram Public School
              </h1>
              <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.82)" }}>
                Kanhra-Badhra (Charkhi Dadri), Haryana · CBSE Affiliation No. 532046
              </p>
            </div>
          </div>

          <a
            href="/login"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 10,
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "#ffffff",
              fontSize: 12.5,
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={14} /> Staff Login
          </a>
        </div>

        {/* Form Body */}
        <div style={{ padding: "24px" }}>
          <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 14,
              }}
            >
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#13465f", display: "flex", alignItems: "center", gap: 6 }}>
                  <User size={14} /> Admission Number
                </span>
                <input
                  required
                  value={admissionNo}
                  onChange={(e) => setAdmissionNo(e.target.value)}
                  placeholder="Enter Admission No. (e.g. 150)"
                  style={{
                    padding: "11px 13px",
                    borderRadius: 11,
                    border: "1.5px solid #cbd5e1",
                    fontSize: 13.5,
                    background: "#f8fafc",
                  }}
                />
              </label>

              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#13465f", display: "flex", alignItems: "center", gap: 6 }}>
                  <Calendar size={14} /> Date of Birth
                </span>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  style={{
                    padding: "11px 13px",
                    borderRadius: 11,
                    border: "1.5px solid #cbd5e1",
                    fontSize: 13.5,
                    background: "#f8fafc",
                  }}
                />
              </label>

              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#13465f", display: "flex", alignItems: "center", gap: 6 }}>
                  <GraduationCap size={14} /> Academic Session
                </span>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  style={{
                    padding: "11px 13px",
                    borderRadius: 11,
                    border: "1.5px solid #cbd5e1",
                    fontSize: 13.5,
                    background: "#f8fafc",
                  }}
                >
                  {sessions.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="submit"
              disabled={busy}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "13px 20px",
                borderRadius: 12,
                border: "none",
                background: "linear-gradient(135deg, #13465f 0%, #0d9488 100%)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: 14,
                cursor: busy ? "wait" : "pointer",
                boxShadow: "0 10px 22px rgba(19, 70, 95, 0.25)",
              }}
            >
              <Search size={17} />
              <span>{busy ? "Searching Official Record…" : "Get My CBSE Marksheet"}</span>
            </button>
          </form>

          {error && (
            <div
              style={{
                marginTop: 18,
                padding: "13px 16px",
                borderRadius: 12,
                background: "#fef2f2",
                color: "#b91c1c",
                border: "1px solid #fecaca",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {error}
            </div>
          )}

          {result && (
            <div style={{ marginTop: 22, display: "grid", gap: 16 }}>
              {/* Verified Student Card */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  padding: "16px 18px",
                  borderRadius: 14,
                  background: "linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%)",
                  border: "1.5px solid #6ee7b7",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {result.student.photo ? (
                    <img
                      src={result.student.photo}
                      alt={result.student.name}
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 12,
                        objectFit: "cover",
                        border: "2px solid #059669",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 12,
                        background: "#059669",
                        color: "#fff",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 800,
                        fontSize: 20,
                      }}
                    >
                      {result.student.name?.slice(0, 1) || "S"}
                    </div>
                  )}
                  <div style={{ display: "grid", gap: 3 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#047857", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em" }}>
                      <CheckCircle2 size={14} /> OFFICIAL CBSE BOARD MARKSHEET VERIFIED
                    </div>
                    <b style={{ fontSize: 17, color: "#0f172a" }}>{result.student.name}</b>
                    <div style={{ fontSize: 12, color: "#334155" }}>
                      Adm No: <b>{result.student.admissionNo}</b> · Class {result.student.className} - {result.student.section} · Session {result.session}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <a
                    href={result.marksheet.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: "#ffffff",
                      border: "1.5px solid #059669",
                      color: "#047857",
                      fontWeight: 700,
                      fontSize: 12.5,
                      textDecoration: "none",
                    }}
                  >
                    <ExternalLink size={15} /> Open Fullscreen
                  </a>
                  <a
                    href={result.marksheet.downloadUrl}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "10px 16px",
                      borderRadius: 10,
                      background: "linear-gradient(135deg, #059669 0%, #0d9488 100%)",
                      color: "#ffffff",
                      fontWeight: 800,
                      fontSize: 12.5,
                      textDecoration: "none",
                      boxShadow: "0 6px 14px rgba(5, 150, 105, 0.25)",
                    }}
                  >
                    <Download size={15} /> Download Marksheet
                  </a>
                </div>
              </div>

              {/* Preview Box */}
              <div
                style={{
                  border: "1.5px solid #cbd5e1",
                  borderRadius: 14,
                  overflow: "hidden",
                  background: "#f8fafc",
                }}
              >
                <div
                  style={{
                    padding: "10px 14px",
                    background: "#f1f5f9",
                    borderBottom: "1px solid #cbd5e1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <FileCheck2 size={15} color="#0f3d56" /> {result.marksheet.fileName}
                  </span>
                  <span style={{ textTransform: "uppercase", fontSize: 10.5, color: "#64748b" }}>
                    {result.marksheet.fileType}
                  </span>
                </div>
                {result.marksheet.fileType === "pdf" ? (
                  <iframe
                    src={result.marksheet.previewUrl}
                    title="CBSE Board Marksheet PDF"
                    style={{ width: "100%", height: 560, border: 0, display: "block" }}
                  />
                ) : (
                  <img
                    src={result.marksheet.previewUrl}
                    alt="CBSE Board Marksheet"
                    style={{ width: "100%", display: "block", objectFit: "contain", maxHeight: 680 }}
                  />
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#64748b" }}>
                <ShieldCheck size={15} color="#059669" />
                <span>Authenticated record issued by Shree Ram Public School Office.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

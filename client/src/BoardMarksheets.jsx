import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { api } from "./api.js";

export default function BoardMarksheets({ config, toast }) {
  const [session, setSession] = useState(config?.session || "2026-27");
  const [clsFilter, setClsFilter] = useState("ALL");
  const [secFilter, setSecFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const sessions = [...new Set([config?.session || "2026-27", "2025-26", "2026-27"])];
  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/marksheet` : "/marksheet";

  const load = async () => {
    setLoading(true);
    try {
      const res = await api(`/board-marksheets?session=${encodeURIComponent(session)}`);
      setItems(Array.isArray(res?.items) ? res.items : []);
    } catch (e) {
      toast(e.message || "Failed to load board marksheets", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [session]);

  const handleUpload = async (student, file) => {
    if (!file) return;
    setBusyId(student._id);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/board-marksheets/${student._id}/${session}`, {
        method: "POST",
        credentials: "include",
        headers: { "X-SRPS-Request": "1" },
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setItems((prev) =>
        prev.map((it) =>
          it.student._id === student._id ? { ...it, marksheet: json.marksheet } : it,
        ),
      );
      toast(`Uploaded CBSE Board Marksheet for ${student.name} (${student.admissionNo})`);
    } catch (e) {
      toast(e.message || "Upload failed", true);
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (student) => {
    if (!confirm(`Remove uploaded Board Marksheet for ${student.name} (${student.admissionNo})?`)) return;
    setBusyId(student._id);
    try {
      await api(`/board-marksheets/${student._id}/${session}`, { method: "DELETE" });
      setItems((prev) =>
        prev.map((it) =>
          it.student._id === student._id ? { ...it, marksheet: null } : it,
        ),
      );
      toast("Board marksheet removed");
    } catch (e) {
      toast(e.message || "Delete failed", true);
    } finally {
      setBusyId("");
    }
  };

  const sections = [...new Set(items.map((it) => it.student.section).filter(Boolean))];
  const filtered = items.filter(({ student }) => {
    if (clsFilter !== "ALL" && student.className !== clsFilter) return false;
    if (secFilter !== "ALL" && student.section !== secFilter) return false;
    if (q.trim()) {
      const hay = `${student.name} ${student.admissionNo} ${student.rollNo || ""}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  const uploadedCount = filtered.filter((it) => Boolean(it.marksheet)).length;

  return (
    <div className="anv-cbse-cfg-root">
      <div className="anv-cbse-cfg-hero">
        <div className="anv-cbse-cfg-hero-left">
          <div className="anv-cbse-cfg-hero-badge">
            <FileText size={13} />
            <span>CLASS 10 &amp; 12 CBSE BOARD MARKSHEETS</span>
          </div>
          <h2>Original Board Marksheet Upload</h2>
          <p>
            Upload scanned PDF or photo of official CBSE Board Marksheets for Class 10 &amp; 12 students. Students can download anytime using Admission No., DOB &amp; Session.
          </p>
        </div>
        <button
          type="button"
          className="anv-cbse-cfg-save-btn"
          onClick={() => {
            navigator.clipboard?.writeText(publicUrl);
            toast("Student download link copied!");
          }}
        >
          <Copy size={15} />
          <span>Copy Student Portal Link</span>
        </button>
      </div>

      <div className="anv-cbse-cfg-card" style={{ display: "grid", gap: 12 }}>
        <div className="filter-bar">
          <label className="search-box">
            <Search size={16} />
            <input
              placeholder="Search student name or admission no…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <select value={clsFilter} onChange={(e) => setClsFilter(e.target.value)}>
            <option value="ALL">Class 10 &amp; 12</option>
            <option value="10">Class 10</option>
            <option value="12">Class 12</option>
          </select>
          <select value={secFilter} onChange={(e) => setSecFilter(e.target.value)}>
            <option value="ALL">All Sections</option>
            {sections.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={session} onChange={(e) => setSession(e.target.value)}>
            {sessions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <a
            href="/marksheet"
            target="_blank"
            rel="noreferrer"
            className="btn"
            style={{ textDecoration: "none" }}
          >
            <ExternalLink size={15} /> Open Student Portal
          </a>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <span className="pill">Students: <b>{filtered.length}</b></span>
          <span className="pill" style={{ background: "rgba(16, 185, 129, 0.12)", color: "#047857" }}>
            Uploaded: <b>{uploadedCount}</b>
          </span>
          <span className="pill" style={{ background: "rgba(245, 158, 11, 0.12)", color: "#b45309" }}>
            Pending: <b>{filtered.length - uploadedCount}</b>
          </span>
        </div>

        {loading ? (
          <p style={{ padding: 20, textAlign: "center", opacity: 0.7 }}>Loading Class 10 &amp; 12 students…</p>
        ) : filtered.length === 0 ? (
          <p style={{ padding: 20, textAlign: "center", opacity: 0.7 }}>No Class 10 or 12 students found.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {filtered.map(({ student, marksheet }) => {
              const isBusy = busyId === student._id;
              return (
                <div
                  key={student._id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid var(--anv-border, #e2e8f0)",
                    background: "var(--anv-surface, #ffffff)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 200 }}>
                    {student.photo ? (
                      <img
                        src={student.photo}
                        alt={student.name}
                        style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover" }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 10,
                          background: "rgba(19, 70, 95, 0.1)",
                          color: "#13465f",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 800,
                        }}
                      >
                        {student.name?.slice(0, 1) || "S"}
                      </div>
                    )}
                    <div style={{ display: "grid", gap: 2 }}>
                      <b style={{ fontSize: 13.5 }}>{student.name}</b>
                      <small style={{ fontSize: 11.5, opacity: 0.75 }}>
                        Adm No: <b>{student.admissionNo}</b> · Class {student.className} - {student.section} · DOB: {student.dob || "—"}
                      </small>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                    {marksheet ? (
                      <>
                        <span
                          className="pill"
                          style={{ background: "rgba(16, 185, 129, 0.12)", color: "#047857", display: "inline-flex", alignItems: "center", gap: 5 }}
                        >
                          <CheckCircle2 size={13} />
                          {marksheet.fileType === "pdf" ? "PDF Uploaded" : "Image Uploaded"}
                        </span>
                        <a
                          href={`/api/board-marksheets/file/${marksheet._id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn"
                          style={{ textDecoration: "none", padding: "7px 11px", fontSize: 12 }}
                        >
                          {marksheet.fileType === "pdf" ? <FileText size={14} /> : <ImageIcon size={14} />}
                          View
                        </a>
                        <a
                          href={`/api/board-marksheets/file/${marksheet._id}?download=1`}
                          className="btn"
                          style={{ textDecoration: "none", padding: "7px 11px", fontSize: 12 }}
                        >
                          <Download size={14} />
                        </a>
                        <button
                          type="button"
                          className="anv-cbse-cfg-btn-danger"
                          onClick={() => handleDelete(student)}
                          disabled={isBusy}
                          title="Delete marksheet"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <span className="pill" style={{ opacity: 0.75 }}>Not uploaded</span>
                    )}

                    <label className="btn primary" style={{ cursor: isBusy ? "wait" : "pointer", padding: "7px 13px", fontSize: 12 }}>
                      <Upload size={14} />
                      <span>{isBusy ? "Uploading…" : marksheet ? "Replace PDF/Photo" : "Upload PDF/Photo"}</span>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        hidden
                        disabled={isBusy}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          handleUpload(student, f);
                        }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

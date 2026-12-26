import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Lock,
  PenLine,
  Printer,
  RotateCcw,
  Save,
  Search,
  Send,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { api } from "./api.js";
import SmartRemarks from "./SmartRemarks.jsx";
import { getNextClass } from "../../shared/report-template.js";

const CBSE_COMPONENTS = [
  { id: "pt", label: "PT", full: "Periodic Test", max: 10 },
  { id: "nb", label: "NB", full: "Notebook", max: 5 },
  { id: "se", label: "SE", full: "Sub. Enrichment", max: 5 },
  { id: "exam", label: "Exam", full: "Term Exam", max: 80 },
];

const CBSE_CO_AREAS = [
  "Work Education",
  "Art Education",
  "Health & Physical Education",
  "Discipline",
];

const CBSE_GRADE_SCALE = [
  ["91-100", "A1", "Outstanding"],
  ["81-90", "A2", "Excellent"],
  ["71-80", "B1", "Very Good"],
  ["61-70", "B2", "Good"],
  ["51-60", "C1", "Satisfactory"],
  ["41-50", "C2", "Average"],
  ["33-40", "D", "Below Average"],
  ["32 & Below", "E", "Needs Attention"],
];

export function getCbseGrade(pct) {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return "—";
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  if (pct >= 33) return "D";
  return "E";
}

function parseMark(raw) {
  if (raw === undefined || raw === null) return { empty: true, ab: false, val: 0 };
  const s = String(raw).trim().toUpperCase();
  if (!s) return { empty: true, ab: false, val: 0 };
  if (s === "AB") return { empty: false, ab: true, val: 0 };
  const n = Number(s);
  return Number.isFinite(n) ? { empty: false, ab: false, val: n } : { empty: true, ab: false, val: 0 };
}

function calcTermSubject(subjectMarks = {}, comps = CBSE_COMPONENTS) {
  let total = 0;
  let maxSum = 0;
  let hasAny = false;
  for (const c of comps) {
    const p = parseMark(subjectMarks[c.id]);
    if (!p.empty) hasAny = true;
    total += p.val;
    maxSum += Number(c.max) || 0;
  }
  const pct = maxSum > 0 ? (total / maxSum) * 100 : 0;
  return { total: Math.round(total * 100) / 100, max: maxSum || 100, hasAny, grade: hasAny ? getCbseGrade(pct) : "—" };
}

export default function CbseReportStudio({
  student,
  students,
  changeStudent,
  config: baseConfig,
  user,
  toast,
  onDirty,
}) {
  const [report, setReport] = useState(null);
  const [config, setConfig] = useState(baseConfig);
  const [cbseConfig, setCbseConfig] = useState(null);
  const [session, setSession] = useState(baseConfig.session || "2026-27");
  const [term, setTerm] = useState("term1");
  const [tab, setTab] = useState("marks");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const pickerRef = useRef(null);
  const previewRef = useRef(null);
  const canvasRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(0);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    onDirty?.(dirty);
  }, [dirty]);

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [pickerOpen]);

  const load = async () => {
    if (!student?._id) return;
    setLoaded(false);
    try {
      const res = await api(`/cbse-reports/${student._id}/${session}`);
      setReport({
        marks: { term1: {}, term2: {} },
        co: { term1: {}, term2: {} },
        attendance: { present: "", total: "" },
        remarks: "",
        promotedTo: "",
        status: "draft",
        ...res.report,
      });
      if (res.config) setConfig(res.config);
      if (res.cbseConfig) setCbseConfig(res.cbseConfig);
      setVerificationUrl(res.verificationUrl || "");
      setDirty(false);
    } catch (e) {
      toast(e.message, true);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    load();
  }, [student?._id, session]);

  useEffect(() => {
    let active = true;
    if (!verificationUrl) {
      setQrDataUrl("");
      return;
    }
    import("qrcode")
      .then((m) => m.default || m)
      .then((QRCode) => QRCode.toDataURL(verificationUrl, { width: 160, margin: 1 }))
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return () => {
      active = false;
    };
  }, [verificationUrl]);

  useEffect(() => {
    const updateScale = () => {
      if (!canvasRef.current || !previewRef.current) return;
      const cs = getComputedStyle(canvasRef.current);
      const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const avail = canvasRef.current.clientWidth - pad;
      const targetW = 780;
      const nextScale = avail > 0 && avail < targetW ? avail / targetW : 1;
      setPreviewScale(nextScale);
      setSheetHeight(previewRef.current.offsetHeight || 0);
    };
    updateScale();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateScale);
    if (canvasRef.current) ro.observe(canvasRef.current);
    if (previewRef.current) ro.observe(previewRef.current);
    const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return () => ro.disconnect();
  }, [loaded, student?._id]);

  if (!student) {
    const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return (
      <div className="empty-state">
        <Award size={40} />
        <h3>No student selected</h3>
        <p>Select a student from the Students directory to open CBSE Report Studio.</p>
      </div>
    );
  }

  if (!loaded || !report) {
    const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return (
      <div className="loading-screen">
        <p style={{ fontWeight: 700, color: "var(--anv-text-muted)" }}>Loading CBSE Report Studio…</p>
      </div>
    );
  }

  const secProfileKey = student.section ? `${student.className}::${student.section}` : "";
  const customClassSubjects =
    (secProfileKey && cbseConfig?.classSubjects?.[secProfileKey]?.length
      ? cbseConfig.classSubjects[secProfileKey]
      : null) ||
    cbseConfig?.classSubjects?.[String(student.className)];
  const rawSubjects =
    Array.isArray(customClassSubjects) && customClassSubjects.length
      ? customClassSubjects
      : Array.isArray(config?.subjects) && config.subjects.length
        ? config.subjects
        : ["English", "Hindi", "Mathematics", "Science / EVS", "Social Science"];
  const subjects = rawSubjects.map((s) =>
    typeof s === "string" ? s : String(s?.name || s?.id || "Subject"),
  );

  const coAreas =
    Array.isArray(cbseConfig?.coAreas) && cbseConfig.coAreas.length
      ? cbseConfig.coAreas
      : CBSE_CO_AREAS;

  const resolveComps = (tk) => {
    const base = cbseConfig?.components?.[tk]?.length ? cbseConfig.components[tk] : CBSE_COMPONENTS;
    const rule = (cbseConfig?.classRules || []).find(
      (r) => Array.isArray(r.classes) && r.classes.includes(String(student.className)),
    );
    if (!rule) return base;
    return base.map((c) => {
      if (c.id === "pt" && Number.isFinite(Number(rule.ptMax))) return { ...c, max: Number(rule.ptMax) };
      if (c.id === "nb" && Number.isFinite(Number(rule.nbMax))) return { ...c, max: Number(rule.nbMax) };
      if (c.id === "se" && Number.isFinite(Number(rule.seMax))) return { ...c, max: Number(rule.seMax) };
      if (c.id === "exam" && Number.isFinite(Number(rule.examMax))) return { ...c, max: Number(rule.examMax) };
      return c;
    });
  };
  const isClass11 = ["10", "11", "12"].includes(String(student?.className || "").trim());
  const term1Comps = resolveComps("term1");
  const term2Comps = resolveComps("term2");
  const activeComps = term === "term1" ? term1Comps : term2Comps;

  const resolveCompsForSubject = (tk, subj) => {
    const base = resolveComps(tk);
    if (
      ["9", "10"].includes(String(student.className || "").trim()) &&
      String(subj || "").trim().toUpperCase() === "COMPUTER"
    ) {
      return base.map((c) => {
        if (c.id === "pt") return { ...c, max: 40 };
        if (c.id === "exam") return { ...c, max: 50 };
        return c;
      });
    }
    return base;
  };

  const updateReport = (next) => {
    setReport(next);
    setDirty(true);
  };

  const setMark = (subject, compId, max, value) => {
    const clean = value.trim().toUpperCase();
    if (clean !== "" && clean !== "A" && clean !== "AB") {
      const num = Number(clean);
      if (!Number.isFinite(num) || num < 0 || num > max) return;
    }
    const prevTerm = report.marks?.[term] || {};
    const prevSubj = prevTerm[subject] || {};
    updateReport({
      ...report,
      marks: {
        ...report.marks,
        [term]: {
          ...prevTerm,
          [subject]: { ...prevSubj, [compId]: clean },
        },
      },
    });
  };

  const setCoGrade = (termKey, area, grade) => {
    const prevTerm = report.co?.[termKey] || {};
    updateReport({
      ...report,
      co: {
        ...report.co,
        [termKey]: { ...prevTerm, [area]: grade },
      },
    });
  };

  const save = async () => {
    setBusy(true);
    try {
      const res = await api(`/cbse-reports/${student._id}/${session}`, {
        method: "PUT",
        body: {
          marks: report.marks,
          co: report.co,
          attendance: report.attendance,
          remarks: report.remarks,
          promotedTo: report.promotedTo,
        },
      });
      setReport(res.report);
      setDirty(false);
      toast("CBSE report saved");
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  const downloadPdf = async () => {
    if (!previewRef.current) return;
    setPdfBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        onclone: (doc) => {
          const sheet = doc.querySelector(".anv-cbse-sheet");
          if (sheet) {
            sheet.style.transform = "none";
            sheet.style.width = "780px";
          }
          const stage = doc.querySelector(".anv-cbse-scale-stage");
          if (stage) {
            stage.style.width = "780px";
            stage.style.height = "auto";
            stage.style.overflow = "visible";
          }
        },
      });
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const pdfW = 210;
      const pdfH = Math.min(297, (canvas.height * pdfW) / canvas.width);
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`CBSE_${student.admissionNo}_${session}.pdf`);
      toast("CBSE Report PDF downloaded");
    } catch (e) {
      toast("PDF export failed: " + (e?.message || "Unknown error"), true);
    } finally {
      setPdfBusy(false);
    }
  };

  // Calculate overall totals
  let grandObtained = 0;
  let grandMax = 0;
  let hasFailedSubject = false;

  const subjectRows = subjects.map((subj) => {
    const t1 = calcTermSubject(report.marks?.term1?.[subj], term1Comps);
    const t2 = calcTermSubject(report.marks?.term2?.[subj], term2Comps);
    const subjTotal = Math.round((t1.total + t2.total) * 100) / 100;
    const subjMax = (t1.hasAny ? t1.max : 0) + (t2.hasAny ? t2.max : 0);
    const pct = subjMax > 0 ? Math.round((subjTotal / subjMax) * 1000) / 10 : null;
    if (pct !== null && pct < 33) hasFailedSubject = true;
    grandObtained += subjTotal;
    grandMax += subjMax;
    return { subj, t1, t2, subjTotal, subjMax, pct, grade: pct !== null ? getCbseGrade(pct) : "—" };
  });

  const overallPct = grandMax > 0 ? Math.round((grandObtained / grandMax) * 1000) / 10 : null;
  const overallGrade = overallPct !== null ? getCbseGrade(overallPct) : "—";
  const resultText =
    overallPct === null ? "In progress" : hasFailedSubject || overallPct < 33 ? "NEEDS IMPROVEMENT" : "PASS";

  const countFilled = (tk, comps) => {
    let filled = 0;
    const total = subjects.length * comps.length;
    for (const subj of subjects) {
      const m = report.marks?.[tk]?.[subj] || {};
      for (const c of comps) {
        if (String(m[c.id] ?? "").trim() !== "") filled += 1;
      }
    }
    return { filled, total, complete: total > 0 && filled === total };
  };
  const t1Prog = countFilled("term1", term1Comps);
  const t2Prog = countFilled("term2", term2Comps);
  const totalCells = t1Prog.total + t2Prog.total;
  const filledCells = t1Prog.filled + t2Prog.filled;
  const completionPct = totalCells > 0 ? Math.round((filledCells / totalCells) * 100) : 0;
  const isFullEntryComplete = t1Prog.complete && t2Prog.complete;
  const ringRadius = 30;
  const ringCirc = 2 * Math.PI * ringRadius;
  const scoreRingPct = overallPct !== null ? Math.min(100, Math.max(0, overallPct)) : 0;
  const scoreRingOffset = ringCirc * (1 - scoreRingPct / 100);

  const sessions = [...new Set([baseConfig?.session || "2026-27", "2025-26", "2026-27"])];

  const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return (
    <div className="cbse-studio-root">
      <div className="studio-heading">
        <div>
          <h1>
            CBSE Report Studio{" "}
            <span className="status-badge draft">CBSE · 100M</span>
          </h1>
          <div className="anv-student-picker" ref={pickerRef}>
            <button
              type="button"
              className={`anv-student-picker-trigger ${pickerOpen ? "open" : ""}`}
              onClick={() => setPickerOpen((v) => !v)}
              aria-label="Choose student"
            >
              <span className="anv-sp-avatar">
                {student.photo ? <img src={student.photo} alt={student.name} /> : student.name?.slice(0, 1) || "S"}
              </span>
              <span className="anv-sp-info">
                <b>{student.name} · {student.admissionNo}</b>
                <small>Class {student.className} · {student.section}</small>
              </span>
              <ChevronDown size={16} className="anv-sp-chevron" />
            </button>

            {pickerOpen && (
              <div className="anv-student-picker-menu">
                <div className="anv-sp-search-wrap">
                  <Search size={14} />
                  <input
                    type="text"
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="Search name, adm no, class..."
                    autoFocus
                  />
                  {pickerQuery && (
                    <button type="button" className="anv-sp-clear" onClick={() => setPickerQuery("")}>
                      <X size={13} />
                    </button>
                  )}
                </div>
                <div className="anv-sp-list">
                  {students
                    .filter((s) => {
                      const q = pickerQuery.trim().toLowerCase();
                      if (!q) return true;
                      const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return (
                        String(s.name || "").toLowerCase().includes(q) ||
                        String(s.admissionNo || "").toLowerCase().includes(q) ||
                        String(s.className || "").toLowerCase().includes(q)
                      );
                    })
                    .map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        className={`anv-sp-item ${s._id === student._id ? "active" : ""}`}
                        onClick={() => {
                          setPickerOpen(false);
                          setPickerQuery("");
                          if (s._id === student._id) return;
                          if (dirty && !confirm("Discard unsaved CBSE changes?")) return;
                          changeStudent(s);
                        }}
                      >
                        <span className="anv-sp-item-avatar">
                          {s.photo ? <img src={s.photo} alt={s.name} /> : s.name?.slice(0, 1) || "S"}
                        </span>
                        <span className="anv-sp-item-meta">
                          <b>{s.name} · {s.admissionNo}</b>
                          <small>Class {s.className} · {s.section}</small>
                        </span>
                        {s._id === student._id && <Check size={15} className="anv-sp-check" />}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="studio-actions">
          <select
            aria-label="Academic session"
            value={session}
            onChange={(e) => {
              if (!dirty || confirm("Discard unsaved CBSE changes?")) setSession(e.target.value);
            }}
          >
            {sessions.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button
            type="button"
            className="btn anv-studio-icon-btn"
            onClick={() => window.print()}
            title="Print CBSE Report Card"
            aria-label="Print CBSE Report Card"
          >
            <Printer size={17} />
          </button>
          <button
            type="button"
            className="btn anv-studio-icon-btn"
            onClick={downloadPdf}
            disabled={pdfBusy}
            title="Download CBSE PDF"
            aria-label="Download CBSE PDF"
          >
            <Download size={17} />
          </button>
          <button
            type="button"
            className="btn primary anv-studio-icon-btn"
            onClick={save}
            disabled={busy}
            title={busy ? "Saving…" : "Save CBSE Draft"}
            aria-label="Save CBSE Draft"
          >
            <Save size={17} />
          </button>
        </div>
      </div>

      <div className="studio-split">
        <section className="editor-panel">
          <div className="editor-tabs">
            {[
              ["marks", "Scholastic (100)"],
              ["co", "Co-Scholastic"],
              ["details", "Attendance & Remarks"],
            ].map(([id, label]) => (
              <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>

          {tab === "marks" && (
            <>
              <div className="term-switch">
                <button className={term === "term1" ? "active" : ""} onClick={() => setTerm("term1")}>
                  Term - I
                </button>
                <button className={term === "term2" ? "active" : ""} onClick={() => setTerm("term2")}>
                  Term - II
                </button>
              </div>
              <div className="marks-entry">
                <table>
                  <thead>
                    <tr>
                      <th>SUBJECT</th>
                      {activeComps.map((c) => (
                        <th key={c.id} title={c.full}>
                          {c.label}
                          {!isClass11 && <small>MM-{String(c.max).padStart(2, "0")}</small>}
                        </th>
                      ))}
                      <th>TOT</th>
                      <th>GRD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subj) => {
                      const sm = report.marks?.[term]?.[subj] || {};
                      const rowComps = resolveCompsForSubject(term, subj);
                      const calc = calcTermSubject(sm, rowComps);
                      const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return (
                        <tr key={subj}>
                          <td>{subj}</td>
                          {rowComps.map((c) => {
                            const inputMax = isClass11 ? 100 : c.max;
                            return (
                              <td key={c.id}>
                                <input
                                  type="text"
                                  inputMode="text"
                                  placeholder="—"
                                  value={sm[c.id] ?? ""}
                                  title={`Max ${inputMax} · Enter marks or AB (double-click to toggle AB)`}
                                  onChange={(e) => setMark(subj, c.id, inputMax, e.target.value)}
                                  onBlur={(e) => {
                                    if (e.target.value.trim().toUpperCase() === "A") {
                                      setMark(subj, c.id, inputMax, "AB");
                                    }
                                  }}
                                  onDoubleClick={() => {
                                    const cur = String(sm[c.id] ?? "").trim().toUpperCase();
                                    setMark(subj, c.id, inputMax, cur === "AB" ? "" : "AB");
                                  }}
                                />
                              </td>
                            );
                          })}
                          <td style={{ textAlign: "center", fontWeight: 800 }}>
                            {calc.hasAny ? calc.total : "—"}
                          </td>
                          <td style={{ textAlign: "center", fontWeight: 800, color: "var(--anv-primary)" }}>
                            {calc.grade}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "co" && (
            <div className="co-editor" style={{ padding: "14px 16px" }}>
              <h3>Co-Scholastic Areas &amp; Discipline</h3>
              <p style={{ marginBottom: 12 }}>CBSE 3-Point Scale: A (Outstanding) · B (Very Good) · C (Fair)</p>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>AREA</th>
                    <th>TERM I</th>
                    <th>TERM II</th>
                  </tr>
                </thead>
                <tbody>
                  {coAreas.map((area) => (
                    <tr key={area}>
                      <td><b>{area}</b></td>
                      {["term1", "term2"].map((tk) => (
                        <td key={tk}>
                          <select
                            value={report.co?.[tk]?.[area] || ""}
                            onChange={(e) => setCoGrade(tk, area, e.target.value)}
                          >
                            <option value="">—</option>
                            {["A", "B", "C"].map((g) => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "details" && (
            <div style={{ padding: "16px", display: "grid", gap: 14 }}>
              <div className="form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <label className="field">
                  <span>Days Present</span>
                  <input
                    type="text"
                    placeholder="e.g. 185"
                    value={report.attendance?.present || ""}
                    onChange={(e) =>
                      updateReport({
                        ...report,
                        attendance: { ...report.attendance, present: e.target.value },
                      })
                    }
                  />
                </label>
                <label className="field">
                  <span>Total Working Days</span>
                  <input
                    type="text"
                    placeholder="e.g. 200"
                    value={report.attendance?.total || ""}
                    onChange={(e) =>
                      updateReport({
                        ...report,
                        attendance: { ...report.attendance, total: e.target.value },
                      })
                    }
                  />
                </label>
              </div>
              <label className="field">
                <span>Class Teacher’s Remarks</span>
                <textarea
                  rows={3}
                  placeholder="Enter CBSE progress remark..."
                  value={report.remarks || ""}
                  onChange={(e) => updateReport({ ...report, remarks: e.target.value })}
                />
              </label>
              <SmartRemarks
                report={report}
                config={{
                  ...(config || {}),
                  subjects: cbseSubjects.map((name) => ({ name })),
                  components: term1Comps,
                }}
                student={student}
                onSelectRemark={(text) => updateReport({ ...report, remarks: text })}
              />
              <label className="field">
                <span>Promoted To (Auto: {getNextClass(student.className)})</span>
                <input
                  type="text"
                  placeholder={`Auto: ${getNextClass(student.className)}`}
                  value={report.promotedTo || ""}
                  onChange={(e) => updateReport({ ...report, promotedTo: e.target.value })}
                />
              </label>
            </div>
          )}

          <div className="editor-bottom anv-cbse-editor-bottom">
            <div className="anv-cbse-analytics-box">
              {/* 3 Colorful Circular Gauges in One Row */}
              <div className="anv-cbse-circles-row">
                <div className="anv-cbse-circle-item">
                  <div className="anv-cbse-pie-card">
                    <svg viewBox="0 0 76 76" className="anv-cbse-pie-svg">
                      <circle cx="38" cy="38" r={ringRadius} className="anv-cbse-pie-track" />
                      <circle
                        cx="38"
                        cy="38"
                        r={ringRadius}
                        className="anv-cbse-pie-fill blue"
                        strokeDasharray={ringCirc}
                        strokeDashoffset={scoreRingOffset}
                      />
                    </svg>
                    <div className="anv-cbse-pie-center">
                      <b>{grandObtained}</b>
                      <span>/{grandMax || "—"}</span>
                    </div>
                  </div>
                  <small className="anv-cbse-circle-lbl">TOTAL SCORE</small>
                </div>

                <div className="anv-cbse-circle-item">
                  <div className="anv-cbse-pie-card">
                    <svg viewBox="0 0 76 76" className="anv-cbse-pie-svg">
                      <circle cx="38" cy="38" r={ringRadius} className="anv-cbse-pie-track" />
                      <circle
                        cx="38"
                        cy="38"
                        r={ringRadius}
                        className="anv-cbse-pie-fill amber"
                        strokeDasharray={ringCirc}
                        strokeDashoffset={scoreRingOffset}
                      />
                    </svg>
                    <div className="anv-cbse-pie-center">
                      <b>{overallPct === null ? "—" : `${Math.round(overallPct)}%`}</b>
                      <span>{overallGrade}</span>
                    </div>
                  </div>
                  <small className="anv-cbse-circle-lbl">PERCENT · GRD</small>
                </div>

                <div className="anv-cbse-circle-item">
                  <div className="anv-cbse-pie-card">
                    <svg viewBox="0 0 76 76" className="anv-cbse-pie-svg">
                      <circle cx="38" cy="38" r={ringRadius} className="anv-cbse-pie-track" />
                      <circle
                        cx="38"
                        cy="38"
                        r={ringRadius}
                        className={`anv-cbse-pie-fill ${resultText === "PASS" ? "pass" : overallPct !== null && overallPct < 33 ? "warn" : "purple"}`}
                        strokeDasharray={ringCirc}
                        strokeDashoffset={ringCirc * (1 - completionPct / 100)}
                      />
                    </svg>
                    <div className="anv-cbse-pie-center">
                      <b className={resultText === "PASS" ? "txt-pass" : ""}>
                        {resultText === "PASS" ? "PASS" : resultText === "In progress" ? `${completionPct}%` : "REVIEW"}
                      </b>
                      <span>{resultText === "In progress" ? "ENTRY" : "RESULT"}</span>
                    </div>
                  </div>
                  <small className="anv-cbse-circle-lbl">RESULT</small>
                </div>
              </div>

              {/* Term I & Term II Progress Bars */}
              <div className="anv-cbse-prog-list">
                <div className="anv-cbse-prog-item">
                  <div className="anv-cbse-prog-head">
                    <span>Term - I {t1Prog.complete ? "✓" : ""}</span>
                    <b>{t1Prog.filled}/{t1Prog.total}</b>
                  </div>
                  <div className="anv-cbse-prog-bar">
                    <span
                      className={t1Prog.complete ? "done" : ""}
                      style={{ width: `${t1Prog.total ? (t1Prog.filled / t1Prog.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
                <div className="anv-cbse-prog-item">
                  <div className="anv-cbse-prog-head">
                    <span>Term - II {t2Prog.complete ? "✓" : ""}</span>
                    <b>{t2Prog.filled}/{t2Prog.total}</b>
                  </div>
                  <div className="anv-cbse-prog-bar">
                    <span
                      className={t2Prog.complete ? "done" : ""}
                      style={{ width: `${t2Prog.total ? (t2Prog.filled / t2Prog.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="anv-cbse-submit-row">
              <button
                type="button"
                className="anv-cbse-draft-btn"
                onClick={save}
                disabled={busy}
                title="Save partial draft"
              >
                <Save size={15} />
                <span>{busy ? "Saving…" : "Save Draft"}</span>
              </button>
              <button
                type="button"
                className={`anv-cbse-final-btn ${isFullEntryComplete ? "ready" : "locked"}`}
                onClick={save}
                disabled={!isFullEntryComplete || busy}
                title={
                  isFullEntryComplete
                    ? "Submit complete Term I & Term II CBSE Report"
                    : `Complete Term-I & Term-II marks (${filledCells}/${totalCells}) to unlock`
                }
              >
                {isFullEntryComplete ? <CheckCircle2 size={16} /> : <Lock size={15} />}
                <span>
                  {busy
                    ? "Submitting…"
                    : isFullEntryComplete
                      ? "Final Submit CBSE Report"
                      : `Final Submit (${completionPct}%)`}
                </span>
                {isFullEntryComplete && <Send size={14} />}
              </button>
            </div>
          </div>
        </section>

        <section className="preview-panel">
          <div className="preview-toolbar">
            <div>
              <span className="live-dot" />
              <b>CBSE Official Preview</b>
              <small>A4 Standard CBSE Layout</small>
            </div>
            <div className="preview-controls anv-cbse-zoom-bar">
              <button
                type="button"
                className="anv-cbse-zoom-btn"
                onClick={() => stepZoom(-10)}
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut size={15} />
              </button>
              <select
                value={zoom === null ? "fit" : String(zoom)}
                onChange={(e) => setZoom(e.target.value === "fit" ? null : Number(e.target.value))}
                aria-label="Preview zoom"
              >
                <option value="fit">Fit ({Math.round(previewScale * 100)}%)</option>
                {[50, 60, 75, 85, 100, 125, 150].map((n) => (
                  <option key={n} value={n}>
                    {n}%
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="anv-cbse-zoom-btn"
                onClick={() => stepZoom(10)}
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn size={15} />
              </button>
              {zoom !== null && (
                <button
                  type="button"
                  className="anv-cbse-zoom-btn"
                  onClick={() => setZoom(null)}
                  title={`Reset to Fit (${displayZoomPct}%)`}
                  aria-label="Reset zoom"
                >
                  <RotateCcw size={14} />
                </button>
              )}
            </div>
          </div>

          <div
            className="preview-canvas"
            ref={canvasRef}
            style={effectiveScale > previewScale ? { overflowX: "auto" } : undefined}
          >
            <div
              className="anv-cbse-scale-stage"
              style={
                effectiveScale !== 1
                  ? {
                      width: `${Math.round(780 * effectiveScale)}px`,
                      height: sheetHeight ? `${Math.ceil(sheetHeight * effectiveScale)}px` : "auto",
                      margin: "0 auto",
                      overflow: "hidden",
                    }
                  : undefined
              }
            >
              <div
                ref={previewRef}
                className="anv-cbse-sheet"
                style={
                  effectiveScale !== 1
                    ? {
                        width: "780px",
                        minWidth: "780px",
                        transform: `scale(${effectiveScale})`,
                        transformOrigin: "top left",
                      }
                    : undefined
                }
              >
              <div className="anv-cbse-inner-frame">
                {/* Exact Center Emblem Watermark from School Logo */}
                <div className="anv-cbse-watermark" aria-hidden="true">
                  <img src="/srps-watermark-emblem.png" alt="" />
                </div>

                {/* School Header */}
                <div className="anv-cbse-head">
                  <img src={cbseConfig?.logoUrl || "/srps-crest-logo.jpg"} alt="School Crest" className="anv-cbse-crest" />
                  <div className="anv-cbse-head-center">
                    <h2>{cbseConfig?.schoolName || "SHREE RAM PUBLIC SCHOOL"}</h2>
                    <p className="anv-cbse-addr">{cbseConfig?.addressLine || "KANHRA- BADHRA (CHARKHI DADRI), HARYANA"}</p>
                    <p className="anv-cbse-addr">{cbseConfig?.affiliationLine || "AFFILIATED TO C.B.S.E. | AFFILIATION NO. : 532046"}</p>
                    <p className="anv-cbse-addr">{cbseConfig?.contactLine || "PH.NO. : +91-81999 91081-84 | EMAIL : SRPSKANHRA@GMAIL.COM"}</p>
                  </div>
                </div>

                <div className="anv-cbse-ornament-line">
                  <span />
                  <em>❖</em>
                  <span />
                </div>

                <div className="anv-cbse-title-block">
                  <h1>
                    <span className="anv-cbse-fleur">❧</span> {cbseConfig?.reportTitle || "Annual Progress Report"} <span className="anv-cbse-fleur">❧</span>
                  </h1>
                  <div className="anv-cbse-session-line">ACADEMIC SESSION : {cbseConfig?.sessionLabel || session}</div>
                </div>

                {/* Student Info + Passport Photo Box */}
                <div className="anv-cbse-student-card">
                  <div className="anv-cbse-student-lines">
                    <div><span>STUDENT'S NAME :</span> <b>{student.name}</b></div>
                    <div><span>Grade &amp; Section :</span> <b>Class {student.className} - {student.section}</b></div>
                    <div><span>Date of Birth :</span> <b>{student.dob || "—"}</b></div>
                    <div><span>Mother's Name :</span> <b>{student.motherName ? (/^mrs\.?/i.test(student.motherName.trim()) ? student.motherName : `Mrs. ${student.motherName}`) : "—"}</b></div>
                    <div><span>Father's Name :</span> <b>{student.fatherName ? (/^mr\.?/i.test(student.fatherName.trim()) ? student.fatherName : `Mr. ${student.fatherName}`) : "—"}</b></div>
                    <div><span>Admission No. :</span> <b>{student.admissionNo}</b></div>
                    <div><span>House :</span> <b>{student.house || "—"}</b></div>
                  </div>
                  <div className="anv-cbse-photo-wrap">
                    <div className="anv-cbse-passport-box">
                      <svg viewBox="0 0 110 132" className="anv-cbse-shield-svg" role="img" aria-label={student.name || "Student Photo"}>
                        <defs>
                          <clipPath id="srps-photo-shield-clip">
                            <path d="M 27 14 L 83 14 Q 84 27 96 29 L 96 75 Q 96 108 55 119 Q 14 108 14 75 L 14 29 Q 26 27 27 14 Z" />
                          </clipPath>
                        </defs>
                        {/* Outer White/Ivory Crest Rim */}
                        <path
                          d="M 24 10 L 86 10 Q 86 24 100 26 L 100 76 Q 100 112 55 124 Q 10 112 10 76 L 10 26 Q 24 24 24 10 Z"
                          fill="#f1f5f9"
                          stroke="#fcfaf4"
                          strokeWidth="7"
                          strokeLinejoin="round"
                        />
                        {/* Dark Navy-Teal Heraldic Shield Border */}
                        <path
                          d="M 24 10 L 86 10 Q 86 24 100 26 L 100 76 Q 100 112 55 124 Q 10 112 10 76 L 10 26 Q 24 24 24 10 Z"
                          fill="#f1f5f9"
                          stroke="#13465f"
                          strokeWidth="4.2"
                          strokeLinejoin="round"
                        />
                        {student.photo ? (
                          <image
                            href={student.photo}
                            x="12"
                            y="12"
                            width="86"
                            height="109"
                            preserveAspectRatio="xMidYMid slice"
                            clipPath="url(#srps-photo-shield-clip)"
                          />
                        ) : (
                          <g fill="#64748b" fontSize="9.5" fontWeight="800" textAnchor="middle">
                            <text x="55" y="64">PASSPORT</text>
                            <text x="55" y="77">PHOTO</text>
                          </g>
                        )}
                        {/* Crisp Inner Gold/Teal Hairline */}
                        <path
                          d="M 27 14 L 83 14 Q 84 27 96 29 L 96 75 Q 96 108 55 119 Q 14 108 14 75 L 14 29 Q 26 27 27 14 Z"
                          fill="none"
                          stroke="#c59b52"
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <small>STUDENT PHOTO</small>
                  </div>
                </div>

                {/* Scholastic Report Table */}
                <div className="anv-cbse-scholastic-wrap">
                  <div className="anv-cbse-section-banner">{cbseConfig?.scholasticBanner || "SCHOLASTIC REPORT"}</div>
                  <table className="anv-cbse-table anv-cbse-scholastic-table">
                    <thead>
                      <tr>
                        <th rowSpan={3} className="th-core">SUBJECT</th>
                        <th colSpan={4} className="th-t1-main">TERM-I</th>
                        <th colSpan={4} className="th-t2-main">TERM-II</th>
                        <th rowSpan={3} className="th-core">GRAND<br />TOTAL<br />{grandMax || 200}</th>
                        <th rowSpan={3} className="th-core">GRADE</th>
                      </tr>
                      <tr>
                        <th colSpan={3} className="th-t1-sub">INTERNAL ASSESSMENT</th>
                        <th rowSpan={2} className="th-t1-sub">
                          {term1Comps[3]?.label || "S.A-1"}
                          {!isClass11 && <><br />MM-{term1Comps[3]?.max ?? 80}</>}
                        </th>
                        <th colSpan={3} className="th-t2-sub">INTERNAL ASSESSMENT</th>
                        <th rowSpan={2} className="th-t2-sub">
                          {term2Comps[3]?.label || "S.A-2"}
                          {!isClass11 && <><br />MM-{term2Comps[3]?.max ?? 80}</>}
                        </th>
                      </tr>
                      <tr>
                        {term1Comps.slice(0, 3).map((c) => (
                          <th key={`t1-${c.id}`} className="th-t1-leaf">
                            {c.label}
                            {!isClass11 && <><br />MM-{String(c.max).padStart(2, "0")}</>}
                          </th>
                        ))}
                        {term2Comps.slice(0, 3).map((c) => (
                          <th key={`t2-${c.id}`} className="th-t2-leaf">
                            {c.label}
                            {!isClass11 && <><br />MM-{String(c.max).padStart(2, "0")}</>}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {subjectRows.map((row) => {
                        const m1 = report.marks?.term1?.[row.subj] || {};
                        const m2 = report.marks?.term2?.[row.subj] || {};
                        const effectiveScale = zoom !== null ? zoom / 100 : previewScale;
  const displayZoomPct = Math.round(effectiveScale * 100);
  const stepZoom = (delta) => {
    const base = zoom !== null ? zoom : Math.round(previewScale * 100);
    const next = Math.min(150, Math.max(40, base + delta));
    setZoom(next);
  };

  return (
                          <tr key={row.subj}>
                            <td className="subj-col">{row.subj}</td>
                            <td>{m1.pt || ""}</td>
                            <td>{m1.nb || ""}</td>
                            <td>{m1.se || ""}</td>
                            <td>{m1.exam || ""}</td>
                            <td>{m2.pt || ""}</td>
                            <td>{m2.nb || ""}</td>
                            <td>{m2.se || ""}</td>
                            <td>{m2.exam || ""}</td>
                            <td><b>{row.subjMax > 0 ? row.subjTotal : ""}</b></td>
                            <td><b>{row.grade !== "—" ? row.grade : ""}</b></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Bottom 2-Column Section */}
                <div className="anv-cbse-bottom-grid">
                  <div className="anv-cbse-left-col">
                    <table className="anv-cbse-table anv-cbse-co-table">
                      <thead>
                        <tr>
                          <th>INDICATOR NAME</th>
                          <th>TERM-I</th>
                          <th>TERM-II</th>
                        </tr>
                      </thead>
                      <tbody>
                        {coAreas.map((area) => (
                          <tr key={area}>
                            <td className="subj-col">{area.toUpperCase()}</td>
                            <td>{report.co?.term1?.[area] || ""}</td>
                            <td>{report.co?.term2?.[area] || ""}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <table className="anv-cbse-gold-summary">
                      <thead>
                        <tr>
                          <th>Max. Marks</th>
                          <th>Marks Obtained</th>
                          <th>Percentage</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{grandMax || "—"}</td>
                          <td>{grandMax > 0 ? grandObtained : "—"}</td>
                          <td>{overallPct === null ? "—" : `${overallPct}%`}</td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="anv-cbse-attendance-line">
                      <b>ATTENDANCE :</b>{" "}
                      <span>
                        {report.attendance?.present || "_____"} / {report.attendance?.total || "_____"}
                      </span>
                    </div>

                    <div className="anv-cbse-remarks-wrap">
                      <b>REMARKS :</b>
                      <div className="anv-cbse-remarks-box">
                        {report.remarks || cbseConfig?.defaultRemarks || "Consistent progress throughout the academic session."}
                      </div>
                    </div>
                  </div>

                  <div className="anv-cbse-right-col">
                    <div className="anv-cbse-scale-title">Grading Scale</div>
                    <table className="anv-cbse-table anv-cbse-scale-table">
                      <thead>
                        <tr>
                          <th>Marks Range</th>
                          <th>Grade</th>
                          <th>Descriptor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {CBSE_GRADE_SCALE.map(([range, grd, desc]) => (
                          <tr key={grd}>
                            <td>{range}</td>
                            <td><b>{grd}</b></td>
                            <td>{desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="anv-cbse-congrats-wrap">
                      <div className="anv-cbse-congrats-title">{cbseConfig?.congratsText || "Congratulations!"}</div>
                      <div className="anv-cbse-promoted-line">
                        <b>Promoted To :</b>{" "}
                        <span>{report.promotedTo || getNextClass(student.className)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Signatures & Center Verification QR */}
                <div className="anv-cbse-signs">
                  <div className="anv-cbse-sign-col">
                    {(report.teacherSignature || user?.signature) && (
                      <img src={report.teacherSignature || user.signature} alt="Teacher Signature" />
                    )}
                    <span>{cbseConfig?.teacherLabel || "CLASS TEACHER"}</span>
                  </div>

                  {qrDataUrl && (
                    <div className="anv-cbse-qr-box">
                      <img src={qrDataUrl} alt="Report Verification QR" />
                      <small>SCAN TO VERIFY</small>
                      <em>SRPS-{student.admissionNo}</em>
                    </div>
                  )}

                  <div className="anv-cbse-sign-col">
                    {config?.principalSignature && (
                      <img src={config.principalSignature} alt="Principal Signature" />
                    )}
                    <span>{cbseConfig?.principalLabel || "PRINCIPAL"}</span>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Download,
  FileSpreadsheet,
  Palette,
  PenLine,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { api } from "./api.js";

const EXAM_PRESETS = ["FA-1", "FA-2", "FA-3", "FA-4", "SA-1", "SA-2", "UNIT TEST"];

const COLOR_PALETTE = [
  { id: "none", label: "Default", bg: "", text: "" },
  { id: "green", label: "Good / Pass", bg: "#dcfce7", text: "#166534" },
  { id: "blue", label: "Topper / Star", bg: "#dbeafe", text: "#1e40af" },
  { id: "amber", label: "Attention", bg: "#fef3c7", text: "#92400e" },
  { id: "red", label: "Weak / Absent", bg: "#fee2e2", text: "#991b1b" },
];

const COLOR_MAP = Object.fromEntries(COLOR_PALETTE.map((c) => [c.id, c]));

function calcGradeAndGp(pct) {
  if (pct === null || Number.isNaN(pct)) return { grade: "—", gp: "—" };
  if (pct >= 91) return { grade: "A1", gp: 10 };
  if (pct >= 81) return { grade: "A2", gp: 9 };
  if (pct >= 71) return { grade: "B1", gp: 8 };
  if (pct >= 61) return { grade: "B2", gp: 7 };
  if (pct >= 51) return { grade: "C1", gp: 6 };
  if (pct >= 41) return { grade: "C2", gp: 5 };
  if (pct >= 33) return { grade: "D", gp: 4 };
  return { grade: "E", gp: 0 };
}

export default function MyTestStudio({
  students = [],
  masters,
  config,
  user,
  toast,
}) {
  const allClasses = (masters?.classes || [])
    .filter((c) => c.active !== false)
    .map((c) => String(c.name || c.id));
  const allSections = (masters?.sections || [])
    .filter((s) => s.active !== false)
    .map((s) => String(s.name || s.id));

  const [className, setClassName] = useState(allClasses[0] || "6");
  const [section, setSection] = useState(allSections[0] || "Venus");
  const [examName, setExamName] = useState("FA-1");
  const [customExam, setCustomExam] = useState("");
  const [session, setSession] = useState(config?.session || "2026-27");

  const [classIncharge, setClassIncharge] = useState("");
  const [inchargeSignature, setInchargeSignature] = useState("");
  const [principalSignature, setPrincipalSignature] = useState(config?.principalSignature || "");
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);

  const [activeColor, setActiveColor] = useState("none");
  const [paintMode, setPaintMode] = useState(false);
  const [saveState, setSaveState] = useState("saved"); // saved | dirty | saving
  const [loading, setLoading] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [cbseSubjectsMap, setCbseSubjectsMap] = useState({});

  const sheetRef = useRef(null);
  const autoSaveTimer = useRef(null);
  const effectiveExam = examName === "__CUSTOM__" ? (customExam.trim() || "TEST").toUpperCase() : examName;

  useEffect(() => {
    api("/cbse-config")
      .then((res) => {
        if (res?.cbseConfig?.classSubjects) {
          setCbseSubjectsMap(res.cbseConfig.classSubjects);
        }
      })
      .catch(() => {});
  }, []);

  const defaultSubjectsForClass = (cls) => {
    const custom = cbseSubjectsMap?.[String(cls)];
    if (Array.isArray(custom) && custom.length) {
      return custom.map((name, i) => ({
        id: `sub_${i}_${String(name).toLowerCase().replace(/[^a-z0-9]/g, "")}`,
        name: String(name).toUpperCase(),
        max: 20,
        color: "none",
        teacherName: "",
        teacherSignature: "",
      }));
    }
    const base = Array.isArray(config?.subjects) && config.subjects.length
      ? config.subjects.map((s) => s.name || s)
      : ["HINDI", "ENGLISH", "EVS", "MATHS", "REAS/GK"];
    return base.map((name, i) => ({
      id: `sub_${i}_${String(name).toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      name: String(name).toUpperCase(),
      max: 20,
      color: "none",
      teacherName: "",
      teacherSignature: "",
    }));
  };

  const buildRowsFromClass = (cls, sec, existingRows = []) => {
    const matching = students.filter(
      (s) => s.active !== false && s.className === cls && s.section === sec,
    );
    const byId = new Map(existingRows.map((r) => [String(r.studentId || ""), r]));
    if (!matching.length && existingRows.length) return existingRows;
    return matching.map((s) => {
      const prev = byId.get(String(s._id));
      return {
        id: prev?.id || `row_${s._id}`,
        studentId: String(s._id),
        admissionNo: s.admissionNo || "",
        name: s.name || "",
        fatherName: s.fatherName || "",
        marks: prev?.marks || {},
        colors: prev?.colors || {},
      };
    });
  };

  const loadSheet = async () => {
    setLoading(true);
    clearTimeout(autoSaveTimer.current);
    try {
      const res = await api(
        `/my-test?session=${encodeURIComponent(session)}&className=${encodeURIComponent(className)}&section=${encodeURIComponent(section)}&examName=${encodeURIComponent(effectiveExam)}`,
      );
      if (res?.sheet) {
        const s = res.sheet;
        setClassIncharge(s.classIncharge || "");
        setInchargeSignature(s.inchargeSignature || "");
        setPrincipalSignature(s.principalSignature || config?.principalSignature || "");
        setColumns(Array.isArray(s.columns) && s.columns.length ? s.columns : defaultSubjectsForClass(className));
        setRows(Array.isArray(s.rows) && s.rows.length ? s.rows : buildRowsFromClass(className, section));
      } else {
        setClassIncharge("");
        setInchargeSignature("");
        setPrincipalSignature(config?.principalSignature || "");
        setColumns(defaultSubjectsForClass(className));
        setRows(buildRowsFromClass(className, section));
      }
      setSaveState("saved");
    } catch (e) {
      toast(e.message || "Failed to load My_Test sheet", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSheet();
  }, [className, section, effectiveExam, session]);

  const persistSheet = async (payloadOverride) => {
    setSaveState("saving");
    try {
      await api("/my-test", {
        method: "PUT",
        body: payloadOverride || {
          session,
          className,
          section,
          examName: effectiveExam,
          classIncharge,
          inchargeSignature,
          principalSignature,
          columns,
          rows,
        },
      });
      setSaveState("saved");
    } catch (e) {
      setSaveState("dirty");
      toast(e.message || "Auto-save failed", true);
    }
  };

  const scheduleAutoSave = (nextPatch = {}) => {
    setSaveState("dirty");
    clearTimeout(autoSaveTimer.current);
    const payload = {
      session,
      className,
      section,
      examName: effectiveExam,
      classIncharge,
      inchargeSignature,
      principalSignature,
      columns,
      rows,
      ...nextPatch,
    };
    autoSaveTimer.current = setTimeout(() => {
      persistSheet(payload);
    }, 900);
  };

  const updateColumn = (idx, patch) => {
    const next = columns.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const addColumn = () => {
    const next = [
      ...columns,
      {
        id: `sub_${Date.now()}`,
        name: `SUBJECT ${columns.length + 1}`,
        max: 20,
        color: "none",
        teacherName: "",
        teacherSignature: "",
      },
    ];
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const removeColumn = (idx) => {
    if (columns.length <= 1) return toast("At least 1 subject column is required", true);
    const next = columns.filter((_, i) => i !== idx);
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const swapColumn = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= columns.length) return;
    const next = [...columns];
    [next[idx], next[target]] = [next[target], next[idx]];
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const updateRow = (rIdx, patch) => {
    const next = rows.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const updateCellMark = (rIdx, colId, value) => {
    const next = rows.map((r, i) =>
      i === rIdx ? { ...r, marks: { ...(r.marks || {}), [colId]: value.toUpperCase() } } : r,
    );
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const toggleCellColor = (rIdx, colId) => {
    if (!paintMode) return;
    const next = rows.map((r, i) =>
      i === rIdx ? { ...r, colors: { ...(r.colors || {}), [colId]: activeColor } } : r,
    );
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const addRow = () => {
    const next = [
      ...rows,
      {
        id: `row_${Date.now()}`,
        studentId: "",
        admissionNo: "",
        name: "",
        fatherName: "",
        marks: {},
        colors: {},
      },
    ];
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const removeRow = (rIdx) => {
    const next = rows.filter((_, i) => i !== rIdx);
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const swapRow = (rIdx, dir) => {
    const target = rIdx + dir;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[rIdx], next[target]] = [next[target], next[rIdx]];
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const syncClassStudents = () => {
    const next = buildRowsFromClass(className, section, rows);
    setRows(next);
    scheduleAutoSave({ rows: next });
    toast(`Synced ${next.length} students for Class ${className} - ${section}`);
  };

  const signSubjectColumn = (idx) => {
    const teacherName = user?.name || "Teacher";
    const teacherSignature = user?.signature || "";
    updateColumn(idx, { teacherName, teacherSignature });
    toast(`Signed ${columns[idx].name} as ${teacherName}`);
  };

  const calcRowSummary = (row) => {
    let total = 0;
    let maxTotal = 0;
    let hasAny = false;
    for (const col of columns) {
      const raw = String(row.marks?.[col.id] ?? "").trim().toUpperCase();
      if (raw !== "") {
        hasAny = true;
        const n = raw === "AB" ? 0 : Number(raw);
        if (Number.isFinite(n)) total += n;
        maxTotal += Number(col.max) || 0;
      }
    }
    const pct = hasAny && maxTotal > 0 ? Math.round((total / maxTotal) * 1000) / 10 : null;
    const { grade, gp } = calcGradeAndGp(pct);
    return {
      total: hasAny ? Math.round(total * 100) / 100 : "—",
      pct: pct !== null ? `${pct}%` : "—",
      grade,
      gp,
    };
  };

  const downloadPdf = async () => {
    if (!sheetRef.current) return;
    setExportBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(sheetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        onclone: (doc) => {
          doc.querySelectorAll(".anv-mt-no-print").forEach((el) => {
            el.style.display = "none";
          });
        },
      });
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pdfW = 297;
      const pdfH = Math.min(210, (canvas.height * pdfW) / canvas.width);
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`MyTest_${effectiveExam}_Class_${className}_${section}_${session}.pdf`);
      toast("PDF downloaded");
    } catch (e) {
      toast("PDF download failed: " + (e?.message || ""), true);
    } finally {
      setExportBusy(false);
    }
  };

  const downloadExcel = async () => {
    setExportBusy(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(`${effectiveExam} Class ${className}`);
      const totalCols = 3 + columns.length + 4;

      ws.mergeCells(1, 1, 1, totalCols);
      ws.getCell(1, 1).value = "SHREE RAM PUBLIC SR. SEC. SCHOOL, KANHRA (CH. DADRI)";
      ws.getCell(1, 1).font = { bold: true, size: 14, color: { argb: "FF13465F" } };
      ws.getCell(1, 1).alignment = { horizontal: "center" };

      ws.mergeCells(2, 1, 2, totalCols);
      ws.getCell(2, 1).value = `RESULT SHEET · EXAM: ${effectiveExam} · CLASS: ${className} (${section}) · SESSION: ${session} · CLASS INCHARGE: ${classIncharge || "—"}`;
      ws.getCell(2, 1).font = { bold: true, size: 11 };
      ws.getCell(2, 1).alignment = { horizontal: "center" };

      const headerRow = ws.addRow([
        "SR.NO",
        "STUDENT NAME",
        "FATHER'S NAME",
        ...columns.map((c) => `${c.name} (${c.max})`),
        "TOTAL",
        "%",
        "GRADE",
        "GP",
      ]);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF13465F" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
      });

      rows.forEach((r, idx) => {
        const sum = calcRowSummary(r);
        const row = ws.addRow([
          idx + 1,
          r.name,
          r.fatherName,
          ...columns.map((c) => r.marks?.[c.id] ?? ""),
          sum.total,
          sum.pct,
          sum.grade,
          sum.gp,
        ]);
        row.eachCell((cell, colIdx) => {
          cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
          if (colIdx > 3 || colIdx === 1) cell.alignment = { horizontal: "center" };
        });
      });

      const sigRow = ws.addRow([
        "",
        "SUBJECT TEACHER SIGN",
        "",
        ...columns.map((c) => c.teacherName || "Sign"),
        "",
        "",
        "",
        "",
      ]);
      sigRow.eachCell((cell) => {
        cell.font = { bold: true, italic: true };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
        cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
      });

      ws.columns.forEach((col, i) => {
        col.width = i === 0 ? 8 : i <= 2 ? 22 : 14;
      });

      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `MyTest_${effectiveExam}_Class_${className}_${section}_${session}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Excel downloaded");
    } catch (e) {
      toast("Excel export failed: " + (e?.message || ""), true);
    } finally {
      setExportBusy(false);
    }
  };

  return (
    <div className="anv-mt-root">
      {/* Control Toolbar */}
      <div className="card anv-mt-toolbar-card">
        <div className="anv-mt-controls-row">
          <select value={className} onChange={(e) => setClassName(e.target.value)} aria-label="Class">
            {allClasses.map((c) => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
          <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section">
            {allSections.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={examName} onChange={(e) => setExamName(e.target.value)} aria-label="Exam">
            {EXAM_PRESETS.map((ex) => (
              <option key={ex} value={ex}>{ex}</option>
            ))}
            <option value="__CUSTOM__">Custom Exam…</option>
          </select>
          {examName === "__CUSTOM__" && (
            <input
              value={customExam}
              onChange={(e) => setCustomExam(e.target.value)}
              placeholder="Exam name"
              style={{ width: 120 }}
            />
          )}
          <select value={session} onChange={(e) => setSession(e.target.value)} aria-label="Session">
            {[...new Set([config?.session || "2026-27", "2025-26", "2026-27"])].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button type="button" className="btn" onClick={syncClassStudents} title="Reload students from class">
            <RefreshCw size={15} /> Sync Students
          </button>
          <button type="button" className="btn" onClick={addColumn}>
            <Plus size={15} /> Add Subject
          </button>
          <button type="button" className="btn" onClick={addRow}>
            <Plus size={15} /> Add Row
          </button>
        </div>

        <div className="anv-mt-actions-row">
          <div className="anv-mt-palette">
            <button
              type="button"
              className={`btn ${paintMode ? "primary" : ""}`}
              onClick={() => setPaintMode((p) => !p)}
              title="Toggle cell/column color highlight mode"
            >
              <Palette size={15} /> {paintMode ? "Paint ON" : "Color Mode"}
            </button>
            {paintMode && COLOR_PALETTE.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`anv-mt-swatch ${activeColor === c.id ? "active" : ""}`}
                style={{ background: c.bg || "#ffffff" }}
                title={c.label}
                onClick={() => setActiveColor(c.id)}
              />
            ))}
          </div>

          <div className="anv-mt-export-group">
            <span className={`anv-mt-save-badge ${saveState}`}>
              {saveState === "saving" ? "Saving…" : saveState === "dirty" ? "Pending…" : "Auto-saved ✓"}
            </span>
            <button type="button" className="btn" onClick={() => persistSheet()} disabled={saveState === "saving"}>
              <Save size={15} /> Save
            </button>
            <button type="button" className="btn" onClick={downloadExcel} disabled={exportBusy}>
              <FileSpreadsheet size={15} /> Excel
            </button>
            <button type="button" className="btn primary" onClick={downloadPdf} disabled={exportBusy}>
              <Download size={15} /> PDF
            </button>
            <button type="button" className="btn" onClick={() => window.print()}>
              <Printer size={15} /> Print
            </button>
          </div>
        </div>
      </div>

      {/* Printable / Exportable Result Sheet */}
      <div className="anv-mt-sheet-scroll">
        <div ref={sheetRef} className="anv-mt-sheet">
          {/* Dual-Logo Header */}
          <div className="anv-mt-header">
            <img src="/srps-crest-logo.jpg" alt="SRPS Logo" className="anv-mt-logo" />
            <div className="anv-mt-school-info">
              <h2>SHREE RAM PUBLIC SR. SEC. SCHOOL, KANHRA (CH. DADRI)</h2>
              <div className="anv-mt-meta-strip">
                <span><b>EXAM:</b> {effectiveExam}</span>
                <span><b>RESULT SHEET FOR CLASS:</b> {className}</span>
                <span><b>SECTION:</b> {section}</span>
                <span><b>SESSION:</b> {session}</span>
                <span>
                  <b>CLASS INCHARGE:</b>{" "}
                  <input
                    className="anv-mt-inline-input"
                    value={classIncharge}
                    onChange={(e) => {
                      setClassIncharge(e.target.value);
                      scheduleAutoSave({ classIncharge: e.target.value });
                    }}
                    placeholder="Enter name"
                  />
                </span>
              </div>
            </div>
            <img src="/ncc-logo.png" alt="NCC Logo" className="anv-mt-logo" />
          </div>

          {/* Excel-style Data Table */}
          {loading ? (
            <div style={{ padding: 32, textAlign: "center", fontWeight: 700 }}>Loading sheet…</div>
          ) : (
            <table className="anv-mt-table">
              <thead>
                <tr>
                  <th className="col-sr">SR.<br />NO</th>
                  <th className="col-name">STUDENT NAME</th>
                  <th className="col-father">FATHER'S NAME</th>
                  {columns.map((col, idx) => {
                    const colColor = COLOR_MAP[col.color || "none"];
                    return (
                      <th
                        key={col.id}
                        style={colColor?.bg ? { background: colColor.bg, color: colColor.text || "#0f172a" } : undefined}
                        onClick={() => {
                          if (paintMode) updateColumn(idx, { color: activeColor });
                        }}
                      >
                        <div className="anv-mt-th-ctrl anv-mt-no-print">
                          <button type="button" onClick={(e) => { e.stopPropagation(); swapColumn(idx, -1); }} title="Move Left"><ArrowLeft size={11} /></button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); swapColumn(idx, 1); }} title="Move Right"><ArrowRight size={11} /></button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); removeColumn(idx); }} title="Remove Subject"><X size={11} /></button>
                        </div>
                        <input
                          className="anv-mt-th-name"
                          value={col.name}
                          onChange={(e) => updateColumn(idx, { name: e.target.value.toUpperCase() })}
                          style={colColor?.text ? { color: colColor.text } : undefined}
                        />
                        <div className="anv-mt-th-max">
                          MM:{" "}
                          <input
                            type="number"
                            min={1}
                            max={200}
                            value={col.max}
                            onChange={(e) => updateColumn(idx, { max: Number(e.target.value) || 0 })}
                          />
                        </div>
                      </th>
                    );
                  })}
                  <th className="col-calc">TOTAL</th>
                  <th className="col-calc">%</th>
                  <th className="col-calc">GRADE</th>
                  <th className="col-calc">GP</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => {
                  const sum = calcRowSummary(row);
                  return (
                    <tr key={row.id || rIdx}>
                      <td className="col-sr">
                        <span>{rIdx + 1}</span>
                        <div className="anv-mt-row-ctrl anv-mt-no-print">
                          <button type="button" onClick={() => swapRow(rIdx, -1)} title="Move Up"><ArrowUp size={10} /></button>
                          <button type="button" onClick={() => swapRow(rIdx, 1)} title="Move Down"><ArrowDown size={10} /></button>
                          <button type="button" onClick={() => removeRow(rIdx)} title="Remove Row"><Trash2 size={10} /></button>
                        </div>
                      </td>
                      <td>
                        <input
                          className="anv-mt-cell-text"
                          value={row.name}
                          onChange={(e) => updateRow(rIdx, { name: e.target.value })}
                          placeholder="Student Name"
                        />
                      </td>
                      <td>
                        <input
                          className="anv-mt-cell-text"
                          value={row.fatherName}
                          onChange={(e) => updateRow(rIdx, { fatherName: e.target.value })}
                          placeholder="Father's Name"
                        />
                      </td>
                      {columns.map((col) => {
                        const cellColorId = row.colors?.[col.id] || col.color || "none";
                        const cc = COLOR_MAP[cellColorId];
                        return (
                          <td
                            key={col.id}
                            style={cc?.bg ? { background: cc.bg, color: cc.text } : undefined}
                            onClick={() => toggleCellColor(rIdx, col.id)}
                          >
                            <input
                              className="anv-mt-cell-num"
                              value={row.marks?.[col.id] ?? ""}
                              onChange={(e) => updateCellMark(rIdx, col.id, e.target.value)}
                              placeholder="—"
                              style={cc?.text ? { color: cc.text } : undefined}
                            />
                          </td>
                        );
                      })}
                      <td className="col-calc"><b>{sum.total}</b></td>
                      <td className="col-calc"><b>{sum.pct}</b></td>
                      <td className="col-calc"><b>{sum.grade}</b></td>
                      <td className="col-calc"><b>{sum.gp}</b></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="anv-mt-sig-row">
                  <td colSpan={3} style={{ textAlign: "left", paddingLeft: 10, fontWeight: 800 }}>
                    SUBJECT TEACHER SIGNATURE
                  </td>
                  {columns.map((col, idx) => (
                    <td key={col.id} className="anv-mt-sig-cell">
                      {col.teacherSignature && (
                        <img src={col.teacherSignature} alt={col.teacherName || "Sign"} />
                      )}
                      <input
                        className="anv-mt-sig-name"
                        value={col.teacherName || ""}
                        onChange={(e) => updateColumn(idx, { teacherName: e.target.value })}
                        placeholder="Teacher Name"
                      />
                      <button
                        type="button"
                        className="anv-mt-sign-btn anv-mt-no-print"
                        onClick={() => signSubjectColumn(idx)}
                        title="Stamp my signature & name"
                      >
                        <PenLine size={11} /> Sign
                      </button>
                    </td>
                  ))}
                  <td colSpan={4} className="anv-mt-footer-signs">
                    <div>
                      {inchargeSignature && <img src={inchargeSignature} alt="Incharge" />}
                      <span>Class Incharge</span>
                      <button
                        type="button"
                        className="anv-mt-sign-btn anv-mt-no-print"
                        onClick={() => {
                          const nextName = classIncharge || user?.name || "";
                          const nextSig = user?.signature || "";
                          setClassIncharge(nextName);
                          setInchargeSignature(nextSig);
                          scheduleAutoSave({ classIncharge: nextName, inchargeSignature: nextSig });
                        }}
                      >
                        <Check size={11} /> Sign
                      </button>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

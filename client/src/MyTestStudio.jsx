import React, { useEffect, useRef, useState } from "react";
import {
  Columns3,
  Download,
  FileSpreadsheet,
  Lock,
  Palette,
  Printer,
  RefreshCw,
  Rows3,
  Save,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { api } from "./api.js";
import { resolveConfigForClass } from "../../shared/engine.js";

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

  const isTeacher = user?.role === "teacher";
  const teacherAssignments = isTeacher
    ? (user?.assignments || [])
        .map((a) => ({
          className: String(a?.className || "").trim(),
          section: String(a?.section || "").trim(),
        }))
        .filter((a) => a.className && a.section)
    : [];
  const availableClasses = isTeacher
    ? [...new Set(teacherAssignments.map((a) => a.className))]
    : allClasses;

  const initialClass = availableClasses[0] || allClasses[0] || "6";
  const initialSections = isTeacher
    ? [
        ...new Set(
          teacherAssignments
            .filter((a) => a.className.toLowerCase() === initialClass.toLowerCase())
            .map((a) => a.section),
        ),
      ]
    : allSections;

  const [className, setClassName] = useState(initialClass);
  const [section, setSection] = useState(initialSections[0] || allSections[0] || "Venus");
  const [examName, setExamName] = useState("FA-1");
  const [customExam, setCustomExam] = useState("");
  const [session, setSession] = useState(config?.session || "2026-27");

  const [classIncharge, setClassIncharge] = useState("");
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);

  const [activeColor, setActiveColor] = useState("none");
  const [paintMode, setPaintMode] = useState(false);
  const [saveState, setSaveState] = useState("saved");
  const [isLocked, setIsLocked] = useState(false);
  const [lockedByName, setLockedByName] = useState("");
  const [lockBusy, setLockBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [cbseSubjectsMap, setCbseSubjectsMap] = useState({});
  const [dragColIdx, setDragColIdx] = useState(null);
  const [dragRowIdx, setDragRowIdx] = useState(null);

  const availableSections = isTeacher
    ? [
        ...new Set(
          teacherAssignments
            .filter((a) => a.className.toLowerCase() === String(className).toLowerCase())
            .map((a) => a.section),
        ),
      ]
    : allSections;

  useEffect(() => {
    if (!isTeacher || !teacherAssignments.length) return;
    if (!availableClasses.includes(className)) {
      const nextCls = availableClasses[0];
      setClassName(nextCls);
      const nextSecs = teacherAssignments
        .filter((a) => a.className.toLowerCase() === nextCls.toLowerCase())
        .map((a) => a.section);
      if (nextSecs[0]) setSection(nextSecs[0]);
      return;
    }
    if (availableSections.length && !availableSections.includes(section)) {
      setSection(availableSections[0]);
    }
  }, [isTeacher, user?.assignments, className, section]);

  const sheetRef = useRef(null);
  const autoSaveTimer = useRef(null);
  const colClickRef = useRef({ colId: null, count: 0, timer: null });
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

  const defaultSubjectsForClass = (cls, sec = section) => {
    const classCfg = resolveConfigForClass(config, cls);
    const secKey = sec ? `${cls}::${sec}` : "";
    const custom =
      (secKey && cbseSubjectsMap?.[secKey]?.length ? cbseSubjectsMap[secKey] : null) ||
      cbseSubjectsMap?.[String(cls)];
    const subjectNames =
      Array.isArray(custom) && custom.length
        ? custom
        : Array.isArray(classCfg?.subjects) && classCfg.subjects.length
          ? classCfg.subjects.map((s) => s.name || s)
          : ["HINDI", "ENGLISH", "EVS", "MATHS", "REAS/GK"];

    return subjectNames.map((name, i) => ({
      id: `sub_${i}_${String(name).toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      name: String(name).toUpperCase(),
      max: 20,
      color: "none",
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
    if (isTeacher && !teacherAssignments.length) return;
    setLoading(true);
    clearTimeout(autoSaveTimer.current);
    try {
      const res = await api(
        `/my-test?session=${encodeURIComponent(session)}&className=${encodeURIComponent(className)}&section=${encodeURIComponent(section)}&examName=${encodeURIComponent(effectiveExam)}`,
      );
      if (res?.sheet) {
        const s = res.sheet;
        setClassIncharge(s.classIncharge || "");
        setColumns(Array.isArray(s.columns) && s.columns.length ? s.columns : defaultSubjectsForClass(className, section));
        setRows(Array.isArray(s.rows) && s.rows.length ? s.rows : buildRowsFromClass(className, section));
        setIsLocked(Boolean(s.locked));
        setLockedByName(s.lockedByName || "");
      } else {
        setClassIncharge("");
        setColumns(defaultSubjectsForClass(className, section));
        setRows(buildRowsFromClass(className, section));
        setIsLocked(false);
        setLockedByName("");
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
    if (isLocked) return;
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
    if (isLocked) return;
    setSaveState("dirty");
    clearTimeout(autoSaveTimer.current);
    const payload = {
      session,
      className,
      section,
      examName: effectiveExam,
      classIncharge,
      columns,
      rows,
      ...nextPatch,
    };
    autoSaveTimer.current = setTimeout(() => {
      persistSheet(payload);
    }, 900);
  };

  const totalMarkCells = rows.length * columns.length;
  const filledMarkCells = rows.reduce(
    (acc, r) =>
      acc +
      columns.filter((c) => String(r.marks?.[c.id] ?? "").trim() !== "").length,
    0,
  );
  const allMarksFilled = totalMarkCells > 0 && filledMarkCells === totalMarkCells;

  const handleFinalLock = async () => {
    if (isLocked || lockBusy) return;
    if (!allMarksFilled) {
      toast(`Please fill all marks first (${filledMarkCells}/${totalMarkCells})`, true);
      return;
    }
    if (
      !window.confirm(
        `Final Lock ${effectiveExam} result sheet for Class ${className} (${section})? Once locked, marks cannot be edited.`,
      )
    ) {
      return;
    }
    setLockBusy(true);
    clearTimeout(autoSaveTimer.current);
    try {
      const res = await api("/my-test/lock", {
        method: "POST",
        body: {
          session,
          className,
          section,
          examName: effectiveExam,
          classIncharge,
          columns,
          rows,
        },
      });
      setIsLocked(true);
      setLockedByName(res?.sheet?.lockedByName || user?.name || "");
      setPaintMode(false);
      setSaveState("saved");
      toast("Result sheet final-locked");
    } catch (e) {
      toast(e.message || "Failed to final-lock sheet", true);
    } finally {
      setLockBusy(false);
    }
  };

  const handleUnlock = async () => {
    if (!isLocked || lockBusy) return;
    if (!window.confirm("Unlock this result sheet for editing?")) return;
    setLockBusy(true);
    try {
      await api("/my-test/unlock", {
        method: "POST",
        body: {
          session,
          className,
          section,
          examName: effectiveExam,
        },
      });
      setIsLocked(false);
      setLockedByName("");
      toast("Result sheet unlocked");
    } catch (e) {
      toast(e.message || "Failed to unlock sheet", true);
    } finally {
      setLockBusy(false);
    }
  };

  const updateColumn = (idx, patch) => {
    if (isLocked) return;
    if (columns[idx]?.locked && !Object.prototype.hasOwnProperty.call(patch, "locked")) return;
    const next = columns.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const toggleColumnLock = (idx) => {
    if (isLocked) return;
    const col = columns[idx];
    if (!col) return;
    if (!col.locked) {
      const blankCount = rows.filter(
        (r) => String(r.marks?.[col.id] ?? "").trim() === "",
      ).length;
      const msg =
        blankCount > 0
          ? `Lock ${col.name}? ${blankCount} blank cell${blankCount === 1 ? "" : "s"} will be marked as AB automatically.`
          : `Lock ${col.name} column?`;
      if (!window.confirm(msg)) return;
      const nextCols = columns.map((c, i) =>
        i === idx ? { ...c, locked: true } : c,
      );
      const nextRows = rows.map((r) => {
        const cur = String(r.marks?.[col.id] ?? "").trim();
        if (cur !== "") return r;
        return {
          ...r,
          marks: { ...(r.marks || {}), [col.id]: "AB" },
        };
      });
      setColumns(nextCols);
      setRows(nextRows);
      clearTimeout(autoSaveTimer.current);
      persistSheet({
        session,
        className,
        section,
        examName: effectiveExam,
        classIncharge,
        columns: nextCols,
        rows: nextRows,
      });
      toast(
        blankCount > 0
          ? `${col.name} locked (${blankCount} blank → AB)`
          : `${col.name} locked`,
      );
    } else {
      if (!window.confirm(`Unlock ${col.name} column for editing?`)) return;
      const nextCols = columns.map((c, i) =>
        i === idx ? { ...c, locked: false } : c,
      );
      setColumns(nextCols);
      clearTimeout(autoSaveTimer.current);
      persistSheet({
        session,
        className,
        section,
        examName: effectiveExam,
        classIncharge,
        columns: nextCols,
        rows,
      });
      toast(`${col.name} unlocked`);
    }
  };

  const handleSubjectHeaderClick = (e, idx, col) => {
    if (isLocked) return;
    if (paintMode) {
      updateColumn(idx, { color: activeColor });
      return;
    }
    if (e.target.closest(".anv-mt-th-max") || e.target.closest(".anv-mt-th-del")) return;

    const tracker = colClickRef.current;
    if (tracker.colId !== col.id) {
      tracker.colId = col.id;
      tracker.count = 0;
    }
    tracker.count += 1;
    clearTimeout(tracker.timer);

    if (!col.locked && tracker.count === 2) {
      tracker.count = 0;
      toggleColumnLock(idx);
      return;
    }
    if (col.locked && tracker.count >= 3) {
      tracker.count = 0;
      toggleColumnLock(idx);
      return;
    }

    tracker.timer = setTimeout(() => {
      tracker.count = 0;
    }, 550);
  };

  const addColumn = () => {
    if (isLocked) return;
    const next = [
      ...columns,
      {
        id: `sub_${Date.now()}`,
        name: `SUBJECT ${columns.length + 1}`,
        max: 20,
        color: "none",
      },
    ];
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const removeColumn = (idx) => {
    if (isLocked) return;
    if (columns[idx]?.locked) return toast("Unlock this subject column before removing", true);
    if (columns.length <= 1) return toast("At least 1 subject column is required", true);
    const next = columns.filter((_, i) => i !== idx);
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const reorderColumn = (fromIdx, toIdx) => {
    if (isLocked) return;
    if (fromIdx === null || fromIdx === toIdx || toIdx < 0 || toIdx >= columns.length) return;
    const next = [...columns];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setColumns(next);
    scheduleAutoSave({ columns: next });
  };

  const updateRow = (rIdx, patch) => {
    if (isLocked) return;
    const next = rows.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const updateCellMark = (rIdx, colId, value, max = 100) => {
    if (isLocked) return;
    if (columns.find((c) => c.id === colId)?.locked) return;
    const clean = value.trim().toUpperCase();
    if (clean !== "" && clean !== "A" && clean !== "AB") {
      const n = Number(clean);
      if (!Number.isFinite(n) || n < 0) return;
      if (max > 0 && n > max) {
        toast(`Marks cannot be greater than MM (${max})`, true);
        return;
      }
    }
    const next = rows.map((r, i) =>
      i === rIdx ? { ...r, marks: { ...(r.marks || {}), [colId]: clean } } : r,
    );
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const toggleCellColor = (rIdx, colId) => {
    if (isLocked || !paintMode) return;
    const next = rows.map((r, i) =>
      i === rIdx ? { ...r, colors: { ...(r.colors || {}), [colId]: activeColor } } : r,
    );
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const addRow = () => {
    if (isLocked) return;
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
    if (isLocked) return;
    const next = rows.filter((_, i) => i !== rIdx);
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const reorderRow = (fromIdx, toIdx) => {
    if (isLocked) return;
    if (fromIdx === null || fromIdx === toIdx || toIdx < 0 || toIdx >= rows.length) return;
    const next = [...rows];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setRows(next);
    scheduleAutoSave({ rows: next });
  };

  const syncClassStudents = () => {
    if (isLocked) return;
    const nextRows = buildRowsFromClass(className, section, rows);
    const nextCols = defaultSubjectsForClass(className, section);
    setRows(nextRows);
    setColumns(nextCols);
    scheduleAutoSave({ rows: nextRows, columns: nextCols });
    toast(`Synced ${nextRows.length} students & ${nextCols.length} class subjects`);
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

  const calcSubjectPct = (col) => {
    let obtained = 0;
    let maxTotal = 0;
    const maxPer = Number(col.max) || 0;
    for (const r of rows) {
      const raw = String(r.marks?.[col.id] ?? "").trim().toUpperCase();
      if (raw === "" || raw === "AB" || raw === "A") continue;
      const n = Number(raw);
      if (Number.isFinite(n)) {
        obtained += n;
        maxTotal += maxPer;
      }
    }
    if (maxTotal <= 0) return null;
    return Math.round((obtained / maxTotal) * 1000) / 10;
  };

  const calcOverallAvgPct = () => {
    const vals = columns.map(calcSubjectPct).filter((v) => v !== null);
    if (!vals.length) return "—";
    return `${Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10}%`;
  };

  const downloadPdf = async () => {
    if (!sheetRef.current) return;
    setExportBusy(true);
    const scroller = sheetRef.current.parentElement;
    const prevScrollLeft = scroller ? scroller.scrollLeft : 0;
    if (scroller) scroller.scrollLeft = 0;
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(sheetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
        onclone: (doc) => {
          doc.querySelectorAll(".anv-mt-no-print").forEach((el) => {
            el.style.display = "none";
          });
          const scrollEl = doc.querySelector(".anv-mt-sheet-scroll");
          if (scrollEl) {
            scrollEl.scrollLeft = 0;
            scrollEl.style.overflow = "visible";
          }
          const sheetEl = doc.querySelector(".anv-mt-sheet");
          if (sheetEl) {
            sheetEl.style.width = "fit-content";
            sheetEl.style.minWidth = "auto";
            sheetEl.style.maxWidth = "none";
            sheetEl.style.boxShadow = "none";
          }
          const headerEl = doc.querySelector(".anv-mt-header");
          if (headerEl) {
            headerEl.style.position = "static";
            headerEl.style.maxWidth = "none";
          }
          doc.querySelectorAll(".anv-mt-table th.col-sr, .anv-mt-table td.col-sr, .anv-mt-table th.col-adm, .anv-mt-table td.col-adm, .anv-mt-table th.col-name, .anv-mt-table td.col-name").forEach((el) => {
            el.style.position = "static";
            el.style.left = "auto";
            el.style.boxShadow = "none";
          });
          doc.querySelectorAll(".anv-mt-th-name").forEach((inp) => {
            const span = doc.createElement("div");
            span.textContent = inp.value;
            span.style.fontWeight = "800";
            span.style.fontSize = "11px";
            span.style.textAlign = "center";
            span.style.padding = "3px 4px";
            span.style.whiteSpace = "nowrap";
            span.style.color = inp.style.color || "#0f172a";
            inp.replaceWith(span);
          });
        },
      });
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 5;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
      const imgW = canvas.width * ratio;
      const imgH = canvas.height * ratio;
      const x = (pageW - imgW) / 2;
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", x, margin, imgW, imgH);
      pdf.save(`MyTest_${effectiveExam}_Class_${className}_${section}_${session}.pdf`);
      toast("PDF downloaded");
    } catch (e) {
      toast("PDF download failed: " + (e?.message || ""), true);
    } finally {
      if (scroller) scroller.scrollLeft = prevScrollLeft;
      setExportBusy(false);
    }
  };

  const downloadExcel = async () => {
    setExportBusy(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(`${effectiveExam} Class ${className}`);
      const totalCols = 4 + columns.length + 4;

      ws.mergeCells(1, 1, 1, totalCols);
      ws.getCell(1, 1).value = "SHREE RAM PUBLIC SR. SEC. SCHOOL, KANHRA (CH. DADRI)";
      ws.getCell(1, 1).font = { bold: true, size: 14, color: { argb: "FF000000" } };
      ws.getCell(1, 1).alignment = { horizontal: "center" };

      const todayLabel = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      ws.mergeCells(2, 1, 2, totalCols);
      ws.getCell(2, 1).value = `RESULT SHEET · EXAM: ${effectiveExam} · CLASS: ${className} (${section}) · SESSION: ${session} · DATE: ${todayLabel} · CLASS INCHARGE: ${classIncharge || "—"}`;
      ws.getCell(2, 1).font = { bold: true, size: 11, color: { argb: "FF000000" } };
      ws.getCell(2, 1).alignment = { horizontal: "center" };

      const headerRow = ws.addRow([
        "SR.NO",
        "ADM. NO.",
        "STUDENT NAME",
        "FATHER'S NAME",
        ...columns.map((c) => `${c.name} (MM:${c.max})`),
        "TOTAL",
        "%",
        "GRADE",
        "GP",
      ]);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FF000000" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFFFF" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = { top: { style: "medium" }, left: { style: "thin" }, bottom: { style: "medium" }, right: { style: "thin" } };
      });

      rows.forEach((r, idx) => {
        const sum = calcRowSummary(r);
        const admNo = r.admissionNo || students.find((s) => String(s._id) === String(r.studentId))?.admissionNo || "";
        const row = ws.addRow([
          idx + 1,
          admNo,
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
          if (colIdx > 4 || colIdx <= 2) cell.alignment = { horizontal: "center" };
        });
      });

      const pctRow = ws.addRow([
        "",
        "",
        "SUBJECT %",
        "",
        ...columns.map((c) => {
          const p = calcSubjectPct(c);
          return p !== null ? `${p}%` : "—";
        }),
        "AVG %",
        calcOverallAvgPct(),
        "",
        "",
      ]);
      pctRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = { top: { style: "medium" }, left: { style: "thin" }, bottom: { style: "medium" }, right: { style: "thin" } };
      });

      const sigRow = ws.addRow([
        "",
        "",
        "SUBJECT TEACHER SIGN",
        "",
        ...columns.map(() => ""),
        "",
        "",
        "",
        "",
      ]);
      sigRow.height = 30;
      sigRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
      });

      ws.columns.forEach((col, i) => {
        col.width = i === 0 ? 8 : i <= 2 ? 22 : 15;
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

  if (isTeacher && !teacherAssignments.length) {
    return (
      <div className="anv-mt-root">
        <div className="card" style={{ padding: 32, textAlign: "center" }}>
          <h3 style={{ margin: "0 0 8px" }}>No Class / Section Assigned</h3>
          <p style={{ margin: 0, opacity: 0.75 }}>
            Your teacher account does not have an assigned class &amp; section yet. Please contact Admin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="anv-mt-root">
      {/* Control Toolbar with Colorful Icon Buttons */}
      <div className="card anv-mt-toolbar-card">
        <div className="anv-mt-controls-row">
          <div className="anv-mt-filters-grid">
            <select
              value={className}
              onChange={(e) => {
                const nextCls = e.target.value;
                setClassName(nextCls);
                if (isTeacher) {
                  const nextSecs = teacherAssignments
                    .filter((a) => a.className.toLowerCase() === nextCls.toLowerCase())
                    .map((a) => a.section);
                  if (nextSecs.length && !nextSecs.includes(section)) {
                    setSection(nextSecs[0]);
                  }
                }
              }}
              disabled={isTeacher && availableClasses.length <= 1}
              aria-label="Class"
            >
              {availableClasses.map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              disabled={isTeacher && availableSections.length <= 1}
              aria-label="Section"
            >
              {availableSections.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select value={examName} onChange={(e) => setExamName(e.target.value)} aria-label="Exam">
              {EXAM_PRESETS.map((ex) => (
                <option key={ex} value={ex}>{ex}</option>
              ))}
              <option value="__CUSTOM__">Custom Exam…</option>
            </select>
            <select value={session} onChange={(e) => setSession(e.target.value)} aria-label="Session">
              {[...new Set([config?.session || "2026-27", "2025-26", "2026-27"])].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          {examName === "__CUSTOM__" && (
            <input
              value={customExam}
              onChange={(e) => setCustomExam(e.target.value)}
              placeholder="Exam name"
              className="anv-mt-custom-exam"
            />
          )}

          <div className="anv-mt-icon-bar">
            <button
              type="button"
              className="anv-mt-icon-btn tone-blue"
              onClick={syncClassStudents}
              disabled={isLocked}
              title={isLocked ? "Sheet is Final Locked" : "Sync Class Students & Subjects"}
              aria-label="Sync Class Students"
            >
              <RefreshCw size={17} />
            </button>
            <button
              type="button"
              className="anv-mt-icon-btn tone-emerald"
              onClick={addColumn}
              disabled={isLocked}
              title={isLocked ? "Sheet is Final Locked" : "Add Subject Column"}
              aria-label="Add Subject Column"
            >
              <Columns3 size={17} />
            </button>
            <button
              type="button"
              className="anv-mt-icon-btn tone-amber"
              onClick={addRow}
              disabled={isLocked}
              title={isLocked ? "Sheet is Final Locked" : "Add Student Row"}
              aria-label="Add Student Row"
            >
              <Rows3 size={17} />
            </button>
            <button
              type="button"
              className={`anv-mt-icon-btn tone-purple ${paintMode ? "active" : ""}`}
              onClick={() => !isLocked && setPaintMode((p) => !p)}
              disabled={isLocked}
              title={isLocked ? "Sheet is Final Locked" : paintMode ? "Color Mode ON (click cells/headers to highlight)" : "Enable Color Highlight Mode"}
              aria-label="Toggle Color Mode"
            >
              <Palette size={17} />
            </button>
            {paintMode && !isLocked && (
              <div className="anv-mt-palette">
                {COLOR_PALETTE.map((c) => (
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
            )}
          </div>
        </div>

        <div className="anv-mt-actions-row">
          <div className="anv-mt-status-group">
            {isLocked ? (
              <span
                className="anv-mt-lock-badge locked"
                title={lockedByName ? `Locked by ${lockedByName}` : "Final Locked"}
              >
                <Lock size={13} /> Final Locked{lockedByName ? ` · ${lockedByName}` : ""}
              </span>
            ) : (
              <>
                <span className={`anv-mt-save-badge ${saveState}`}>
                  {saveState === "saving" ? "Saving…" : saveState === "dirty" ? "Pending…" : "Auto-saved ✓"}
                </span>
                <span className={`anv-mt-progress-badge ${allMarksFilled ? "ready" : ""}`}>
                  {filledMarkCells}/{totalMarkCells} Marks
                </span>
              </>
            )}
          </div>

          <div className="anv-mt-export-group">
            {!isLocked ? (
              <button
                type="button"
                className={`anv-mt-lock-btn ${allMarksFilled ? "ready" : ""}`}
                onClick={handleFinalLock}
                disabled={!allMarksFilled || lockBusy}
                title={
                  allMarksFilled
                    ? "All marks filled — Click to Final Lock this sheet"
                    : `Fill all marks (${filledMarkCells}/${totalMarkCells}) to enable Final Lock`
                }
              >
                <Lock size={15} />
                <span>{lockBusy ? "Locking…" : "Final Lock"}</span>
              </button>
            ) : (
              ["admin", "principal"].includes(user?.role) && (
                <button
                  type="button"
                  className="anv-mt-unlock-btn"
                  onClick={handleUnlock}
                  disabled={lockBusy}
                  title="Unlock sheet for editing (Admin/Principal)"
                >
                  <Unlock size={15} />
                  <span>{lockBusy ? "Unlocking…" : "Unlock"}</span>
                </button>
              )
            )}
            <button
              type="button"
              className="anv-mt-icon-btn tone-teal"
              onClick={() => persistSheet()}
              disabled={isLocked || saveState === "saving"}
              title={isLocked ? "Sheet is Final Locked" : "Save Sheet"}
              aria-label="Save Sheet"
            >
              <Save size={17} />
            </button>
            <button
              type="button"
              className="anv-mt-icon-btn tone-green"
              onClick={downloadExcel}
              disabled={exportBusy}
              title="Download Excel (.xlsx)"
              aria-label="Download Excel"
            >
              <FileSpreadsheet size={17} />
            </button>
            <button
              type="button"
              className="anv-mt-icon-btn tone-rose"
              onClick={downloadPdf}
              disabled={exportBusy}
              title="Download PDF"
              aria-label="Download PDF"
            >
              <Download size={17} />
            </button>
            <button
              type="button"
              className="anv-mt-icon-btn tone-indigo"
              onClick={() => window.print()}
              title="Print Result Sheet"
              aria-label="Print Result Sheet"
            >
              <Printer size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable Printable / Exportable Result Sheet */}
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
                  <b>DAY &amp; DATE:</b>{" "}
                  {new Date().toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span>
                  <b>CLASS INCHARGE:</b>{" "}
                  <input
                    className="anv-mt-inline-input"
                    value={classIncharge}
                    disabled={isLocked}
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

          {/* Black & White Excel-Style Data Table */}
          {loading ? (
            <div style={{ padding: 32, textAlign: "center", fontWeight: 700 }}>Loading sheet…</div>
          ) : (
            <table className="anv-mt-table">
              <thead>
                <tr>
                  <th className="col-sr">SR.NO</th>
                  <th className="col-adm">ADM. NO.</th>
                  <th className="col-name">STUDENT NAME</th>
                  <th className="col-father">FATHER'S NAME</th>
                  {columns.map((col, idx) => {
                    const colColor = COLOR_MAP[col.color || "none"];
                    return (
                      <th
                        key={col.id}
                        className={`col-subj ${col.locked ? "is-col-locked" : ""}`}
                        draggable={!isLocked}
                        onDragStart={() => !isLocked && setDragColIdx(idx)}
                        onDragOver={(e) => !isLocked && e.preventDefault()}
                        onDrop={() => {
                          if (!isLocked) reorderColumn(dragColIdx, idx);
                          setDragColIdx(null);
                        }}
                        style={colColor?.bg ? { background: colColor.bg, color: colColor.text || "#0f172a" } : undefined}
                        onClick={(e) => handleSubjectHeaderClick(e, idx, col)}
                        title={
                          isLocked
                            ? "Sheet is Final Locked"
                            : col.locked
                              ? `${col.name} Locked · Triple-click to Unlock`
                              : "Double-click subject to Lock (blank → AB)"
                        }
                      >
                        {!isLocked && !col.locked && (
                          <button
                            type="button"
                            className="anv-mt-th-del anv-mt-no-print"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeColumn(idx);
                            }}
                            title="Remove Subject"
                          >
                            <X size={11} />
                          </button>
                        )}
                        <input
                          className="anv-mt-th-name"
                          size={Math.max(4, String(col.name || "").length)}
                          value={col.name}
                          readOnly={isLocked || col.locked}
                          onChange={(e) => updateColumn(idx, { name: e.target.value.toUpperCase() })}
                          style={colColor?.text ? { color: colColor.text } : undefined}
                        />
                        <div className="anv-mt-th-max">
                          MM:{" "}
                          <input
                            type="text"
                            inputMode="numeric"
                            value={col.max === 0 ? "" : col.max}
                            disabled={isLocked || col.locked}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9]/g, "");
                              updateColumn(idx, { max: raw === "" ? 0 : Math.min(500, Number(raw)) });
                            }}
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
                    <tr
                      key={row.id || rIdx}
                      draggable={!isLocked}
                      onDragStart={() => !isLocked && setDragRowIdx(rIdx)}
                      onDragOver={(e) => !isLocked && e.preventDefault()}
                      onDrop={() => {
                        if (!isLocked) reorderRow(dragRowIdx, rIdx);
                        setDragRowIdx(null);
                      }}
                    >
                      <td className="col-sr" title={isLocked ? "Sheet is Final Locked" : "Drag row to reorder"}>
                        <span>{rIdx + 1}</span>
                        {!isLocked && (
                          <button
                            type="button"
                            className="anv-mt-row-del anv-mt-no-print"
                            onClick={() => removeRow(rIdx)}
                            title="Remove Row"
                          >
                            <Trash2 size={10} />
                          </button>
                        )}
                      </td>
                      <td className="col-adm">
                        <input
                          className="anv-mt-cell-num"
                          value={row.admissionNo || students.find((s) => String(s._id) === String(row.studentId))?.admissionNo || ""}
                          disabled={isLocked}
                          onChange={(e) => updateRow(rIdx, { admissionNo: e.target.value })}
                          placeholder="Adm"
                        />
                      </td>
                      <td className="col-name">
                        <input
                          className="anv-mt-cell-text"
                          value={row.name}
                          disabled={isLocked}
                          onChange={(e) => updateRow(rIdx, { name: e.target.value })}
                          placeholder="Student Name"
                        />
                      </td>
                      <td>
                        <input
                          className="anv-mt-cell-text"
                          value={row.fatherName}
                          disabled={isLocked}
                          onChange={(e) => updateRow(rIdx, { fatherName: e.target.value })}
                          placeholder="Father's Name"
                        />
                      </td>
                      {columns.map((col) => {
                        const rawVal = String(row.marks?.[col.id] ?? "").trim().toUpperCase();
                        const manualColorId = row.colors?.[col.id] || col.color || "none";
                        const autoColor =
                          rawVal === ""
                            ? { bg: "#fef9c3", text: "#854d0e" }
                            : rawVal === "AB" || rawVal === "A"
                              ? { bg: "#fee2e2", text: "#991b1b" }
                              : { bg: "#dcfce7", text: "#166534" };
                        const cc = manualColorId !== "none" ? COLOR_MAP[manualColorId] : autoColor;
                        return (
                          <td
                            key={col.id}
                            style={cc?.bg ? { background: cc.bg, color: cc.text } : undefined}
                            onClick={() => toggleCellColor(rIdx, col.id)}
                          >
                            <input
                              className="anv-mt-cell-num"
                              size={4}
                              value={row.marks?.[col.id] ?? ""}
                              disabled={isLocked || col.locked}
                              onChange={(e) => updateCellMark(rIdx, col.id, e.target.value, col.max)}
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
                <tr className="anv-mt-subj-pct-row">
                  <td colSpan={4} style={{ textAlign: "left", paddingLeft: 10, fontWeight: 800 }}>
                    SUBJECT RESULT %
                  </td>
                  {columns.map((col) => {
                    const pct = calcSubjectPct(col);
                    return (
                      <td key={col.id} style={{ fontWeight: 800 }}>
                        {pct !== null ? `${pct}%` : "—"}
                      </td>
                    );
                  })}
                  <td colSpan={4} style={{ fontWeight: 800 }}>
                    AVG: {calcOverallAvgPct()}
                  </td>
                </tr>
                <tr className="anv-mt-sig-row">
                  <td colSpan={4} style={{ textAlign: "left", paddingLeft: 10, fontWeight: 800 }}>
                    SUBJECT TEACHER SIGN
                  </td>
                  {columns.map((col) => (
                    <td key={col.id} className="anv-mt-sig-blank" />
                  ))}
                  <td colSpan={4} className="anv-mt-sig-blank">
                    <span className="anv-mt-sig-lbl">CLASS INCHARGE / PRINCIPAL</span>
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

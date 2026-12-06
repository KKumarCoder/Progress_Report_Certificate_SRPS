import React, { useEffect, useRef, useState } from "react";
import { Download, FileSpreadsheet, Printer, RefreshCw } from "lucide-react";
import { api } from "./api.js";

const EXAM_OPTIONS = ["ALL", "FA-1", "FA-2", "FA-3", "FA-4", "SA-1", "SA-2", "UNIT TEST"];

export default function MyTestPerformance({ config, user, toast }) {
  const isAdminOrPrincipal = ["admin", "principal"].includes(user?.role);

  const [session, setSession] = useState(config?.session || "2026-27");
  const [examName, setExamName] = useState("ALL");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [teacherId, setTeacherId] = useState("ALL");

  const [items, setItems] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [averageResultPct, setAverageResultPct] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);

  const sheetRef = useRef(null);

  const loadPerformance = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        session,
        examName,
        subject: subjectFilter,
        ...(isAdminOrPrincipal && teacherId !== "ALL" ? { teacherId } : {}),
      });
      const res = await api(`/my-test/performance?${qs.toString()}`);
      setItems(Array.isArray(res?.items) ? res.items : []);
      setAverageResultPct(Number(res?.averageResultPct || 0));
      if (Array.isArray(res?.teachers)) setTeachers(res.teachers);
    } catch (e) {
      toast(e.message || "Failed to load Average Result Performance", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerformance();
  }, [session, examName, subjectFilter, teacherId]);

  const uniqueSubjects = [...new Set(items.map((it) => it.subject).filter(Boolean))];
  const selectedTeacherObj = teachers.find((t) => t._id === teacherId);
  const displayTeacherName = isAdminOrPrincipal
    ? teacherId === "ALL"
      ? "All Teachers"
      : selectedTeacherObj?.name || "—"
    : user?.name || "—";

  const displaySubjectLabel =
    subjectFilter !== "ALL"
      ? subjectFilter
      : uniqueSubjects.length
        ? uniqueSubjects.join(", ")
        : "All Subjects";

  const displayExamLabel = examName === "ALL" ? "All Exams" : examName;

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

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
      });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
      const imgW = canvas.width * ratio;
      const imgH = canvas.height * ratio;
      const x = (pageW - imgW) / 2;
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", x, margin, imgW, imgH);
      pdf.save(`Average_Result_Performance_${displayExamLabel}_${session}.pdf`);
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
      const ws = wb.addWorksheet("Average Performance");
      const totalCols = examName === "ALL" ? 6 : 5;

      ws.mergeCells(1, 1, 1, totalCols);
      ws.getCell(1, 1).value = "SHREE RAM PUBLIC SR. SEC. SCHOOL, KANHRA (CH. DADRI)";
      ws.getCell(1, 1).font = { bold: true, size: 14 };
      ws.getCell(1, 1).alignment = { horizontal: "center" };

      ws.mergeCells(2, 1, 2, totalCols);
      ws.getCell(2, 1).value = `AVERAGE RESULT PERFORMANCE · ${displayTeacherName} · SUBJECT: ${displaySubjectLabel} · EXAM: ${displayExamLabel} · SESSION: ${session}`;
      ws.getCell(2, 1).font = { bold: true, size: 10.5 };
      ws.getCell(2, 1).alignment = { horizontal: "center" };

      const colsHeader =
        examName === "ALL"
          ? ["Sr. No", "Class", "Section", "Subject", "Exam", "Result %"]
          : ["Sr. No", "Class", "Section", "Subject", "Result %"];
      const hdr = ws.addRow(colsHeader);
      hdr.eachCell((cell) => {
        cell.font = { bold: true };
        cell.alignment = { horizontal: "center", vertical: "middle" };
        cell.border = { top: { style: "medium" }, left: { style: "thin" }, bottom: { style: "medium" }, right: { style: "thin" } };
      });

      items.forEach((it, idx) => {
        const vals =
          examName === "ALL"
            ? [idx + 1, it.className, it.section, it.subject, it.examName, `${it.resultPct}%`]
            : [idx + 1, it.className, it.section, it.subject, `${it.resultPct}%`];
        const r = ws.addRow(vals);
        r.eachCell((cell) => {
          cell.alignment = { horizontal: "center" };
          cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
        });
      });

      const avgRow = ws.addRow(
        examName === "ALL"
          ? ["", "Average Result", "", "", "", `${averageResultPct}%`]
          : ["", "Average Result", "", "", `${averageResultPct}%`],
      );
      avgRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.alignment = { horizontal: "center" };
        cell.border = { top: { style: "medium" }, left: { style: "thin" }, bottom: { style: "medium" }, right: { style: "thin" } };
      });

      ws.columns.forEach((c, i) => {
        c.width = i === 0 ? 10 : i === 3 ? 22 : 15;
      });

      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Average_Result_Performance_${displayExamLabel}_${session}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Excel downloaded");
    } catch (e) {
      toast("Excel export failed: " + (e?.message || ""), true);
    } finally {
      setExportBusy(false);
    }
  };

  const minRows = Math.max(8, items.length);

  return (
    <div className="anv-mt-root">
      <div className="card anv-mt-toolbar-card">
        <div className="anv-mt-controls-row">
          <div className="anv-mt-filters-grid">
            <select value={session} onChange={(e) => setSession(e.target.value)} aria-label="Session">
              {[...new Set([config?.session || "2026-27", "2025-26", "2026-27"])].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select value={examName} onChange={(e) => setExamName(e.target.value)} aria-label="Exam">
              {EXAM_OPTIONS.map((ex) => (
                <option key={ex} value={ex}>{ex === "ALL" ? "All Exams" : ex}</option>
              ))}
            </select>
            <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} aria-label="Subject">
              <option value="ALL">All Subjects</option>
              {uniqueSubjects.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
            {isAdminOrPrincipal ? (
              <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} aria-label="Teacher">
                <option value="ALL">All Teachers</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            ) : (
              <select value={user?.name || "Teacher"} disabled aria-label="Teacher">
                <option>{user?.name || "Teacher"}</option>
              </select>
            )}
          </div>
        </div>

        <div className="anv-mt-actions-row">
          <div className="anv-mt-status-group">
            <span className="anv-mt-save-badge saved">
              Auto-synced from Final Locked Sheets ✓
            </span>
            <span className="anv-mt-progress-badge ready">
              Avg: {averageResultPct}% ({items.length} entries)
            </span>
          </div>

          <div className="anv-mt-export-group">
            <button
              type="button"
              className="anv-mt-icon-btn tone-blue"
              onClick={loadPerformance}
              disabled={loading}
              title="Refresh Performance"
              aria-label="Refresh Performance"
            >
              <RefreshCw size={17} />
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
              title="Print Performance Sheet"
              aria-label="Print Performance Sheet"
            >
              <Printer size={17} />
            </button>
          </div>
        </div>
      </div>

      <div className="anv-mt-sheet-scroll">
        <div ref={sheetRef} className="anv-mt-sheet anv-perf-sheet">
          <div className="anv-mt-header">
            <img src="/srps-crest-logo.jpg" alt="SRPS Logo" className="anv-mt-logo" />
            <div className="anv-mt-school-info">
              <h2>SHREE RAM PUBLIC SR. SEC. SCHOOL, KANHRA (CH. DADRI)</h2>
              <div className="anv-perf-title">AVERAGE RESULT PERFORMANCE</div>
              <div className="anv-mt-meta-strip">
                <span><b>SESSION:</b> {session}</span>
                <span><b>DAY &amp; DATE:</b> {todayLabel}</span>
              </div>
            </div>
            <img src="/ncc-logo.png" alt="NCC Logo" className="anv-mt-logo" />
          </div>

          <div className="anv-perf-meta-box">
            <div><b>Mr. / Mrs. / Miss :</b> <span>{displayTeacherName}</span></div>
            <div><b>Subject :</b> <span>{displaySubjectLabel}</span></div>
            <div><b>Exam :</b> <span>{displayExamLabel}</span></div>
          </div>

          {loading ? (
            <div style={{ padding: 32, textAlign: "center", fontWeight: 700 }}>
              Loading performance…
            </div>
          ) : (
            <table className="anv-mt-table anv-perf-table">
              <thead>
                <tr>
                  <th style={{ width: 64 }}>Sr. No</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Subject</th>
                  {examName === "ALL" && <th>Exam</th>}
                  <th style={{ width: 120 }}>Result %</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: minRows }).map((_, idx) => {
                  const row = items[idx];
                  return (
                    <tr key={row ? `${row.sheetId}_${row.subject}_${idx}` : `empty_${idx}`}>
                      <td><b>{idx + 1}.</b></td>
                      <td>{row ? row.className : ""}</td>
                      <td>{row ? row.section : ""}</td>
                      <td style={{ fontWeight: row ? 700 : 400 }}>{row ? row.subject : ""}</td>
                      {examName === "ALL" && <td>{row ? row.examName : ""}</td>}
                      <td style={{ fontWeight: 800 }}>
                        {row ? `${row.resultPct}%` : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="anv-perf-avg-row">
                  <td colSpan={examName === "ALL" ? 5 : 4} style={{ textAlign: "left", paddingLeft: 12 }}>
                    <b>Average Result -:</b>
                  </td>
                  <td>
                    <b>{items.length ? `${averageResultPct}%` : "—"}</b>
                  </td>
                </tr>
                <tr>
                  <td colSpan={examName === "ALL" ? 6 : 5} className="anv-perf-sign-cell">
                    <div className="anv-perf-sign-row">
                      <span>Exam In charge</span>
                      <span>Principal</span>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          )}

          {!loading && items.length === 0 && (
            <div className="anv-perf-empty-note anv-mt-no-print">
              Abhi koi bhi Final Locked result sheet nahi hai. Jaise hi teacher <b>My_Test</b> sheet me <b>Final Lock</b> submit karega, uska Result % aur Average yahan automatically aa jayega.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

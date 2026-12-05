import React, { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  FileText,
  Image as ImageIcon,
  Plus,
  Save,
  Sliders,
  Trash2,
} from "lucide-react";
import { api } from "./api.js";

export default function CbseReportConfig({ masters, config, toast }) {
  const [cfg, setCfg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("branding");

  const allClasses = (masters?.classes || [])
    .filter((c) => c.active !== false)
    .map((c) => String(c.name || c.id));
  const [selectedClass, setSelectedClass] = useState(allClasses[0] || "1");
  const [newCoArea, setNewCoArea] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api("/cbse-config")
      .then((res) => {
        if (active && res?.cbseConfig) setCfg(res.cbseConfig);
      })
      .catch((e) => toast(e.message || "Failed to load CBSE configuration", true))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (allClasses.length && !allClasses.includes(selectedClass)) {
      setSelectedClass(allClasses[0]);
    }
  }, [masters]);

  if (loading || !cfg) {
    return (
      <div className="card" style={{ padding: 28, textAlign: "center" }}>
        Loading CBSE Report Configuration…
      </div>
    );
  }

  const updateField = (key, value) => setCfg((prev) => ({ ...prev, [key]: value }));

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const max = 260;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        updateField("logoUrl", canvas.toDataURL("image/png"));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const defaultSubjects = (config?.subjects || []).map((s) => s.name || s);
  const currentClassSubjects =
    cfg.classSubjects?.[selectedClass]?.length
      ? cfg.classSubjects[selectedClass]
      : defaultSubjects;

  const setClassSubjectsText = (text) => {
    const list = text
      .split("\n")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    setCfg((prev) => ({
      ...prev,
      classSubjects: { ...(prev.classSubjects || {}), [selectedClass]: list },
    }));
  };

  const applySubjectsToAll = () => {
    const list = [...currentClassSubjects];
    const nextMap = { ...(cfg.classSubjects || {}) };
    for (const c of allClasses) nextMap[c] = [...list];
    setCfg((prev) => ({ ...prev, classSubjects: nextMap }));
    toast(`Applied ${list.length} subjects to all ${allClasses.length} classes`);
  };

  const updateComp = (termKey, idx, field, value) => {
    setCfg((prev) => {
      const list = [...(prev.components?.[termKey] || [])];
      list[idx] = {
        ...list[idx],
        [field]: field === "max" ? Number(value) || 0 : value,
      };
      return {
        ...prev,
        components: { ...(prev.components || {}), [termKey]: list },
      };
    });
  };

  const addRule = () => {
    setCfg((prev) => ({
      ...prev,
      classRules: [
        ...(prev.classRules || []),
        {
          id: `rule_${Date.now()}`,
          label: "Custom Class Rule",
          classes: [],
          ptMax: 10,
          nbMax: 5,
          seMax: 5,
          examMax: 80,
        },
      ],
    }));
  };

  const updateRule = (idx, patch) => {
    setCfg((prev) => {
      const rules = [...(prev.classRules || [])];
      rules[idx] = { ...rules[idx], ...patch };
      return { ...prev, classRules: rules };
    });
  };

  const toggleRuleClass = (idx, className) => {
    const rule = cfg.classRules?.[idx];
    if (!rule) return;
    const set = new Set(rule.classes || []);
    if (set.has(className)) set.delete(className);
    else set.add(className);
    updateRule(idx, { classes: Array.from(set) });
  };

  const removeRule = (idx) => {
    setCfg((prev) => ({
      ...prev,
      classRules: (prev.classRules || []).filter((_, i) => i !== idx),
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await api("/cbse-config", {
        method: "PUT",
        body: cfg,
      });
      if (res?.cbseConfig) setCfg(res.cbseConfig);
      toast("CBSE Report configuration saved & synced");
    } catch (e) {
      toast(e.message || "Failed to save configuration", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cbse-config-root" style={{ display: "grid", gap: 16 }}>
      <div className="card" style={{ padding: "18px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>Configure your Report (CBSE)</h2>
          <p style={{ margin: "4px 0 0", opacity: 0.75, fontSize: 13 }}>
            Customize school branding, headings, logo, class subjects, co-scholastic indicators, and exam marks rules. Changes sync immediately to CBSE Report Studio.
          </p>
        </div>
        <button type="button" className="btn primary" onClick={save} disabled={saving}>
          <Save size={16} /> {saving ? "Saving…" : "Save Configuration"}
        </button>
      </div>

      <div className="segmented" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        <button type="button" className={tab === "branding" ? "active" : ""} onClick={() => setTab("branding")}>
          <FileText size={15} /> School Header, Logo &amp; Text
        </button>
        <button type="button" className={tab === "subjects" ? "active" : ""} onClick={() => setTab("subjects")}>
          <BookOpen size={15} /> Class Subject Profiles
        </button>
        <button type="button" className={tab === "coscholastic" ? "active" : ""} onClick={() => setTab("coscholastic")}>
          <Award size={15} /> Co-Scholastic Indicators
        </button>
        <button type="button" className={tab === "marks" ? "active" : ""} onClick={() => setTab("marks")}>
          <Sliders size={15} /> Exam Marks &amp; Class Rules
        </button>
      </div>

      {tab === "branding" && (
        <div className="card" style={{ padding: 20, display: "grid", gap: 16 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, paddingBottom: 14, borderBottom: "1px solid var(--border)" }}>
            <img
              src={cfg.logoUrl || "/srps-crest-logo.jpg"}
              alt="School Logo"
              style={{ width: 72, height: 72, objectFit: "contain", borderRadius: 10, border: "1px solid var(--border)", background: "#fff", padding: 4 }}
            />
            <div style={{ flex: 1, minWidth: 220, display: "grid", gap: 8 }}>
              <label style={{ fontWeight: 700, fontSize: 13 }}>School Crest / Logo URL or Upload</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <input
                  value={cfg.logoUrl || ""}
                  onChange={(e) => updateField("logoUrl", e.target.value)}
                  placeholder="/srps-crest-logo.jpg"
                  style={{ flex: 1, minWidth: 200 }}
                />
                <label className="btn" style={{ cursor: "pointer" }}>
                  <ImageIcon size={15} /> Upload Logo
                  <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                </label>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>School Name</span>
              <input value={cfg.schoolName || ""} onChange={(e) => updateField("schoolName", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Address Line</span>
              <input value={cfg.addressLine || ""} onChange={(e) => updateField("addressLine", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Affiliation Line</span>
              <input value={cfg.affiliationLine || ""} onChange={(e) => updateField("affiliationLine", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Phone &amp; Email Line</span>
              <input value={cfg.contactLine || ""} onChange={(e) => updateField("contactLine", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Report Heading</span>
              <input value={cfg.reportTitle || ""} onChange={(e) => updateField("reportTitle", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Academic Session Override (optional)</span>
              <input
                value={cfg.sessionLabel || ""}
                onChange={(e) => updateField("sessionLabel", e.target.value)}
                placeholder={`Auto (${config?.session || "2026-27"})`}
              />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Scholastic Section Banner</span>
              <input value={cfg.scholasticBanner || ""} onChange={(e) => updateField("scholasticBanner", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Cursive Celebration Text</span>
              <input value={cfg.congratsText || ""} onChange={(e) => updateField("congratsText", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Left Signature Label</span>
              <input value={cfg.teacherLabel || ""} onChange={(e) => updateField("teacherLabel", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 5 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>Right Signature Label</span>
              <input value={cfg.principalLabel || ""} onChange={(e) => updateField("principalLabel", e.target.value)} />
            </label>
          </div>

          <label style={{ display: "grid", gap: 5 }}>
            <span style={{ fontWeight: 700, fontSize: 12.5 }}>Default Class Teacher’s Remarks</span>
            <input value={cfg.defaultRemarks || ""} onChange={(e) => updateField("defaultRemarks", e.target.value)} />
          </label>
        </div>
      )}

      {tab === "subjects" && (
        <div className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>Class Subject Profiles</h3>
            <p style={{ margin: "4px 0 0", opacity: 0.75, fontSize: 13 }}>
              Configure subjects taught in each class. Subject mappings determine marks entry and report cards.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <label style={{ fontWeight: 700, fontSize: 13 }}>Class:</label>
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {allClasses.map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
            <button type="button" className="btn" onClick={applySubjectsToAll}>
              <Check size={15} /> Copy to All Classes
            </button>
          </div>
          <textarea
            rows={8}
            value={currentClassSubjects.join("\n")}
            onChange={(e) => setClassSubjectsText(e.target.value)}
            placeholder={"ENGLISH\nHINDI\nMATHEMATICS\nSCIENCE\nSOCIAL SCIENCE"}
            style={{ width: "100%", fontFamily: "monospace", padding: 12 }}
          />
          <small style={{ opacity: 0.7 }}>Enter one subject per line. Click “Save Configuration” at the top to publish.</small>
        </div>
      )}

      {tab === "coscholastic" && (
        <div className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>Co-Scholastic Indicators &amp; Activity Profiles</h3>
            <p style={{ margin: "4px 0 0", opacity: 0.75, fontSize: 13 }}>
              Configure indicators assessed across terms. Changes apply instantly to CBSE Report Studio and student report cards.
            </p>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {(cfg.coAreas || []).map((area, idx) => (
              <div key={idx} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  value={area}
                  onChange={(e) => {
                    const next = [...cfg.coAreas];
                    next[idx] = e.target.value;
                    updateField("coAreas", next);
                  }}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn"
                  onClick={() => updateField("coAreas", cfg.coAreas.filter((_, i) => i !== idx))}
                  title="Remove"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={newCoArea}
              onChange={(e) => setNewCoArea(e.target.value)}
              placeholder="Add new indicator (e.g. Moral Values)"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (!newCoArea.trim()) return;
                updateField("coAreas", [...(cfg.coAreas || []), newCoArea.trim()]);
                setNewCoArea("");
              }}
            >
              <Plus size={15} /> Add Indicator
            </button>
          </div>
        </div>
      )}

      {tab === "marks" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
            <div>
              <h3 style={{ margin: 0 }}>Term I &amp; Term II Assessment Components</h3>
              <p style={{ margin: "4px 0 0", opacity: 0.75, fontSize: 13 }}>
                Modify P.T, N.B, S.E &amp; S.A-1 / S.A-2 labels and maximum marks. Changes sync in real time to Teachers &amp; Principal.
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 16 }}>
              {["term1", "term2"].map((tk) => (
                <div key={tk} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 12, display: "grid", gap: 8 }}>
                  <b>{tk === "term1" ? "Term I Components" : "Term II Components"}</b>
                  {(cfg.components?.[tk] || []).map((c, idx) => (
                    <div key={c.id} style={{ display: "grid", gridTemplateColumns: "56px 1fr 74px", gap: 8, alignItems: "center" }}>
                      <small style={{ fontWeight: 700, opacity: 0.7 }}>{c.id.toUpperCase()}</small>
                      <input
                        value={c.label}
                        onChange={(e) => updateComp(tk, idx, "label", e.target.value)}
                        placeholder="Label"
                      />
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={c.max}
                        onChange={(e) => updateComp(tk, idx, "max", e.target.value)}
                        placeholder="Max"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 20, display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <h3 style={{ margin: 0 }}>Class-Wise SA / FA Marks Rules (Custom Class Ranges)</h3>
                <p style={{ margin: "4px 0 0", opacity: 0.75, fontSize: 13 }}>
                  Override default component max marks for specific classes (e.g. Balvatika or Classes 1–5).
                </p>
              </div>
              <button type="button" className="btn" onClick={addRule}>
                <Plus size={15} /> Add Rule
              </button>
            </div>

            {(cfg.classRules || []).length === 0 ? (
              <p style={{ margin: 0, opacity: 0.7, fontSize: 13 }}>No custom class rules yet. Default Term I &amp; II limits apply to all classes.</p>
            ) : (
              (cfg.classRules || []).map((rule, idx) => (
                <div key={rule.id || idx} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 14, display: "grid", gap: 10 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input
                      value={rule.label || ""}
                      onChange={(e) => updateRule(idx, { label: e.target.value })}
                      placeholder="Rule name (e.g. Primary 1–5)"
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn" onClick={() => removeRule(idx)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {allClasses.map((c) => {
                      const active = (rule.classes || []).includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          className={`btn ${active ? "primary" : ""}`}
                          style={{ padding: "4px 10px", fontSize: 12 }}
                          onClick={() => toggleRuleClass(idx, c)}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(80px, 1fr))", gap: 8 }}>
                    <label style={{ display: "grid", gap: 4 }}>
                      <small>P.T Max</small>
                      <input type="number" value={rule.ptMax ?? 10} onChange={(e) => updateRule(idx, { ptMax: Number(e.target.value) || 0 })} />
                    </label>
                    <label style={{ display: "grid", gap: 4 }}>
                      <small>N.B Max</small>
                      <input type="number" value={rule.nbMax ?? 5} onChange={(e) => updateRule(idx, { nbMax: Number(e.target.value) || 0 })} />
                    </label>
                    <label style={{ display: "grid", gap: 4 }}>
                      <small>S.E Max</small>
                      <input type="number" value={rule.seMax ?? 5} onChange={(e) => updateRule(idx, { seMax: Number(e.target.value) || 0 })} />
                    </label>
                    <label style={{ display: "grid", gap: 4 }}>
                      <small>Exam (SA) Max</small>
                      <input type="number" value={rule.examMax ?? 80} onChange={(e) => updateRule(idx, { examMax: Number(e.target.value) || 0 })} />
                    </label>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

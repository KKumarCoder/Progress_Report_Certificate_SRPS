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
  Sparkles,
  Trash2,
} from "lucide-react";
import { api } from "./api.js";

const TABS = [
  { id: "branding", label: "School Header, Logo & Text", icon: FileText, desc: "Branding, titles & signatures" },
  { id: "subjects", label: "Class Subject Profiles", icon: BookOpen, desc: "Subjects mapped per class" },
  { id: "coscholastic", label: "Co-Scholastic Indicators", icon: Award, desc: "Term-wise activity areas" },
  { id: "marks", label: "Exam Marks & Class Rules", icon: Sliders, desc: "PT / NB / SE / SA limits" },
];

export default function CbseReportConfig({ masters, config, toast }) {
  const [cfg, setCfg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("branding");

  const allClasses = (masters?.classes || [])
    .filter((c) => c.active !== false)
    .map((c) => String(c.name || c.id));
  const allSections = (masters?.sections || [])
    .filter((s) => s.active !== false)
    .map((s) => String(s.name || s.id));
  const [selectedClass, setSelectedClass] = useState(allClasses[0] || "1");
  const [selectedSection, setSelectedSection] = useState("");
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
      <div className="anv-cbse-cfg-loading">
        <div className="anv-cbse-cfg-spinner" />
        <span>Loading CBSE Report Configuration…</span>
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
  const profileKey = selectedSection ? `${selectedClass}::${selectedSection}` : selectedClass;
  const hasSectionOverride = Boolean(selectedSection && cfg.classSubjects?.[profileKey]?.length);
  const currentClassSubjects =
    cfg.classSubjects?.[profileKey]?.length
      ? cfg.classSubjects[profileKey]
      : cfg.classSubjects?.[selectedClass]?.length
        ? cfg.classSubjects[selectedClass]
        : defaultSubjects;

  const setClassSubjectsText = (text) => {
    const list = text
      .split("\n")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    setCfg((prev) => ({
      ...prev,
      classSubjects: { ...(prev.classSubjects || {}), [profileKey]: list },
    }));
  };

  const clearSectionOverride = () => {
    if (!selectedSection) return;
    const nextMap = { ...(cfg.classSubjects || {}) };
    delete nextMap[profileKey];
    setCfg((prev) => ({ ...prev, classSubjects: nextMap }));
    toast(`Cleared custom subjects for Class ${selectedClass} (${selectedSection})`);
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
    <div className="anv-cbse-cfg-root">
      {/* Hero Banner */}
      <div className="anv-cbse-cfg-hero">
        <div className="anv-cbse-cfg-hero-left">
          <div className="anv-cbse-cfg-hero-badge">
            <Sparkles size={13} />
            <span>REAL-TIME TEMPLATE SYNC</span>
          </div>
          <h2>Configure your Report (CBSE)</h2>
          <p>
            Customize school branding, headings, crest logo, class subjects, co-scholastic indicators, and Term I &amp; II marks rules.
          </p>
        </div>
        <button
          type="button"
          className="anv-cbse-cfg-save-btn"
          onClick={save}
          disabled={saving}
        >
          <Save size={16} />
          <span>{saving ? "Saving Changes…" : "Save Configuration"}</span>
        </button>
      </div>

      {/* Animated Navigation Tabs */}
      <div className="anv-cbse-cfg-tabs" role="tablist">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`anv-cbse-cfg-tab ${active ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              <span className="anv-cbse-cfg-tab-icon">
                <Icon size={16} />
              </span>
              <span className="anv-cbse-cfg-tab-text">
                <b>{t.label}</b>
                <small>{t.desc}</small>
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Branding, Logo & Text */}
      {tab === "branding" && (
        <div key="branding" className="anv-cbse-cfg-panel">
          <div className="anv-cbse-cfg-card anv-cbse-cfg-logo-card">
            <div className="anv-cbse-cfg-logo-preview">
              <img src={cfg.logoUrl || "/srps-crest-logo.jpg"} alt="School Logo" />
            </div>
            <div className="anv-cbse-cfg-logo-controls">
              <label>School Crest / Logo URL or Upload</label>
              <div className="anv-cbse-cfg-logo-row">
                <input
                  value={cfg.logoUrl || ""}
                  onChange={(e) => updateField("logoUrl", e.target.value)}
                  placeholder="/srps-crest-logo.jpg"
                />
                <label className="anv-cbse-cfg-btn-outline">
                  <ImageIcon size={15} />
                  <span>Upload Logo</span>
                  <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                </label>
              </div>
              <small>Recommended: Square PNG or JPG crest logo with transparent or light background.</small>
            </div>
          </div>

          <div className="anv-cbse-cfg-card">
            <div className="anv-cbse-cfg-card-head">
              <h3>Header &amp; Certificate Text</h3>
              <span>Displayed directly on the Annual Progress Report card</span>
            </div>
            <div className="anv-cbse-cfg-grid">
              <label className="anv-cbse-cfg-field">
                <span>School Name</span>
                <input value={cfg.schoolName || ""} onChange={(e) => updateField("schoolName", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Address Line</span>
                <input value={cfg.addressLine || ""} onChange={(e) => updateField("addressLine", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Affiliation Line</span>
                <input value={cfg.affiliationLine || ""} onChange={(e) => updateField("affiliationLine", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Phone &amp; Email Line</span>
                <input value={cfg.contactLine || ""} onChange={(e) => updateField("contactLine", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Report Heading</span>
                <input value={cfg.reportTitle || ""} onChange={(e) => updateField("reportTitle", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Academic Session Override (optional)</span>
                <input
                  value={cfg.sessionLabel || ""}
                  onChange={(e) => updateField("sessionLabel", e.target.value)}
                  placeholder={`Auto (${config?.session || "2026-27"})`}
                />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Scholastic Section Banner</span>
                <input value={cfg.scholasticBanner || ""} onChange={(e) => updateField("scholasticBanner", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Cursive Celebration Text</span>
                <input value={cfg.congratsText || ""} onChange={(e) => updateField("congratsText", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Left Signature Label</span>
                <input value={cfg.teacherLabel || ""} onChange={(e) => updateField("teacherLabel", e.target.value)} />
              </label>
              <label className="anv-cbse-cfg-field">
                <span>Right Signature Label</span>
                <input value={cfg.principalLabel || ""} onChange={(e) => updateField("principalLabel", e.target.value)} />
              </label>
            </div>
            <label className="anv-cbse-cfg-field" style={{ marginTop: 12 }}>
              <span>Default Class Teacher’s Remarks</span>
              <input value={cfg.defaultRemarks || ""} onChange={(e) => updateField("defaultRemarks", e.target.value)} />
            </label>
          </div>
        </div>
      )}

      {/* Tab 2: Class Subject Profiles */}
      {tab === "subjects" && (
        <div key="subjects" className="anv-cbse-cfg-panel">
          <div className="anv-cbse-cfg-card">
            <div className="anv-cbse-cfg-card-head">
              <h3>Class Subject Profiles</h3>
              <span>Configure subjects taught in each class. Subject mappings determine marks entry and report cards.</span>
            </div>

            <div className="anv-cbse-cfg-toolbar">
              <div className="anv-cbse-cfg-select-wrap">
                <label>Selected Class</label>
                <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                  {allClasses.map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </div>
              <div className="anv-cbse-cfg-select-wrap">
                <label>Selected Section</label>
                <select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)}>
                  <option value="">All Sections (Default)</option>
                  {allSections.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {hasSectionOverride && (
                <button type="button" className="anv-cbse-cfg-btn-outline" onClick={clearSectionOverride}>
                  <Trash2 size={14} />
                  <span>Reset to Class Default</span>
                </button>
              )}
              <button type="button" className="anv-cbse-cfg-btn-outline" onClick={applySubjectsToAll}>
                <Check size={15} />
                <span>Copy to All {allClasses.length} Classes</span>
              </button>
            </div>

            <div className="anv-cbse-cfg-chip-preview">
              {currentClassSubjects.map((s) => (
                <span key={s} className="anv-cbse-cfg-chip">{s}</span>
              ))}
            </div>

            <textarea
              className="anv-cbse-cfg-textarea"
              rows={8}
              value={currentClassSubjects.join("\n")}
              onChange={(e) => setClassSubjectsText(e.target.value)}
              placeholder={"ENGLISH\nHINDI\nMATHEMATICS\nSCIENCE\nSOCIAL SCIENCE"}
            />
            <small className="anv-cbse-cfg-hint">Enter one subject per line. Click “Save Configuration” at the top to publish.</small>
          </div>
        </div>
      )}

      {/* Tab 3: Co-Scholastic Indicators */}
      {tab === "coscholastic" && (
        <div key="coscholastic" className="anv-cbse-cfg-panel">
          <div className="anv-cbse-cfg-card">
            <div className="anv-cbse-cfg-card-head">
              <h3>Co-Scholastic Indicators &amp; Activity Profiles</h3>
              <span>Configure indicators assessed across terms. Changes apply instantly to Report Studio and student report cards.</span>
            </div>

            <div className="anv-cbse-cfg-list">
              {(cfg.coAreas || []).map((area, idx) => (
                <div key={idx} className="anv-cbse-cfg-list-row">
                  <span className="anv-cbse-cfg-idx">{idx + 1}</span>
                  <input
                    value={area}
                    onChange={(e) => {
                      const next = [...cfg.coAreas];
                      next[idx] = e.target.value;
                      updateField("coAreas", next);
                    }}
                  />
                  <button
                    type="button"
                    className="anv-cbse-cfg-btn-danger"
                    onClick={() => updateField("coAreas", cfg.coAreas.filter((_, i) => i !== idx))}
                    title="Remove indicator"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="anv-cbse-cfg-add-row">
              <input
                value={newCoArea}
                onChange={(e) => setNewCoArea(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newCoArea.trim()) {
                    updateField("coAreas", [...(cfg.coAreas || []), newCoArea.trim()]);
                    setNewCoArea("");
                  }
                }}
                placeholder="Add new indicator (e.g. Moral Values, Yoga & Sports)"
              />
              <button
                type="button"
                className="anv-cbse-cfg-btn-outline"
                onClick={() => {
                  if (!newCoArea.trim()) return;
                  updateField("coAreas", [...(cfg.coAreas || []), newCoArea.trim()]);
                  setNewCoArea("");
                }}
              >
                <Plus size={15} />
                <span>Add Indicator</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Exam Marks & Class Rules */}
      {tab === "marks" && (
        <div key="marks" className="anv-cbse-cfg-panel">
          <div className="anv-cbse-cfg-card">
            <div className="anv-cbse-cfg-card-head">
              <h3>Term I &amp; Term II Assessment Components</h3>
              <span>Modify P.T, N.B, S.E &amp; S.A-1 / S.A-2 labels and maximum marks. Changes sync in real time to Teachers &amp; Principal.</span>
            </div>

            <div className="anv-cbse-cfg-terms-grid">
              {["term1", "term2"].map((tk) => (
                <div key={tk} className="anv-cbse-cfg-term-box">
                  <div className="anv-cbse-cfg-term-head">
                    <b>{tk === "term1" ? "Term I Components" : "Term II Components"}</b>
                    <span>Max: {(cfg.components?.[tk] || []).reduce((sum, c) => sum + (Number(c.max) || 0), 0)}</span>
                  </div>
                  {(cfg.components?.[tk] || []).map((c, idx) => (
                    <div key={c.id} className="anv-cbse-cfg-comp-row">
                      <span className="anv-cbse-cfg-comp-id">{c.id.toUpperCase()}</span>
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

          <div className="anv-cbse-cfg-card">
            <div className="anv-cbse-cfg-card-head-row">
              <div className="anv-cbse-cfg-card-head" style={{ marginBottom: 0 }}>
                <h3>Class-Wise SA / FA Marks Rules</h3>
                <span>Override default component max marks for specific classes (e.g. Balvatika or Classes 1–5).</span>
              </div>
              <button type="button" className="anv-cbse-cfg-btn-accent" onClick={addRule}>
                <Plus size={15} />
                <span>Add New Rule</span>
              </button>
            </div>

            {(cfg.classRules || []).length === 0 ? (
              <div className="anv-cbse-cfg-empty" style={{ marginTop: 14 }}>
                No custom class rules yet. Default Term I &amp; II limits apply to all classes.
              </div>
            ) : (
              <div className="anv-cbse-cfg-rules-list" style={{ marginTop: 14 }}>
                {(cfg.classRules || []).map((rule, idx) => {
                  const ruleTotal =
                    (Number(rule.ptMax) || 0) +
                    (Number(rule.nbMax) || 0) +
                    (Number(rule.seMax) || 0) +
                    (Number(rule.examMax) || 0);
                  const prePrimary = allClasses.filter((c) => /balvatika/i.test(c));
                  const numbered = allClasses.filter((c) => !/balvatika/i.test(c));
                  return (
                    <div key={rule.id || idx} className="anv-cbse-cfg-rule-card">
                      <div className="anv-cbse-cfg-rule-header">
                        <span className="anv-cbse-cfg-rule-badge">Rule #{idx + 1}</span>
                        <span className="anv-cbse-cfg-rule-total">Total: {ruleTotal} Marks</span>
                        <button
                          type="button"
                          className="anv-cbse-cfg-btn-danger"
                          onClick={() => removeRule(idx)}
                          title="Delete rule"
                          style={{ marginLeft: "auto" }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <label className="anv-cbse-cfg-field">
                        <span>Rule Name</span>
                        <input
                          value={rule.label || ""}
                          onChange={(e) => updateRule(idx, { label: e.target.value })}
                          placeholder="e.g. Primary Classes 1–5"
                        />
                      </label>

                      <div className="anv-cbse-cfg-rule-sec">
                        <div className="anv-cbse-cfg-rule-sec-head">
                          <span>APPLICABLE CLASSES</span>
                          <b>{(rule.classes || []).length} selected</b>
                        </div>
                        {prePrimary.length > 0 && (
                          <div className="anv-cbse-cfg-class-grid pre">
                            {prePrimary.map((c) => {
                              const active = (rule.classes || []).includes(c);
                              return (
                                <button
                                  key={c}
                                  type="button"
                                  className={`anv-cbse-cfg-pill ${active ? "active" : ""}`}
                                  onClick={() => toggleRuleClass(idx, c)}
                                >
                                  {c}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {numbered.length > 0 && (
                          <div className="anv-cbse-cfg-class-grid">
                            {numbered.map((c) => {
                              const active = (rule.classes || []).includes(c);
                              return (
                                <button
                                  key={c}
                                  type="button"
                                  className={`anv-cbse-cfg-pill ${active ? "active" : ""}`}
                                  onClick={() => toggleRuleClass(idx, c)}
                                >
                                  {c}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="anv-cbse-cfg-rule-sec">
                        <div className="anv-cbse-cfg-rule-sec-head">
                          <span>MAX MARKS PER TERM</span>
                        </div>
                        <div className="anv-cbse-cfg-rule-limits">
                          <label className="anv-cbse-cfg-field">
                            <span>P.T Max</span>
                            <input type="number" value={rule.ptMax ?? 10} onChange={(e) => updateRule(idx, { ptMax: Number(e.target.value) || 0 })} />
                          </label>
                          <label className="anv-cbse-cfg-field">
                            <span>N.B Max</span>
                            <input type="number" value={rule.nbMax ?? 5} onChange={(e) => updateRule(idx, { nbMax: Number(e.target.value) || 0 })} />
                          </label>
                          <label className="anv-cbse-cfg-field">
                            <span>S.E Max</span>
                            <input type="number" value={rule.seMax ?? 5} onChange={(e) => updateRule(idx, { seMax: Number(e.target.value) || 0 })} />
                          </label>
                          <label className="anv-cbse-cfg-field">
                            <span>Exam (SA) Max</span>
                            <input type="number" value={rule.examMax ?? 80} onChange={(e) => updateRule(idx, { examMax: Number(e.target.value) || 0 })} />
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

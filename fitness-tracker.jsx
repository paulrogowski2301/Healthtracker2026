import { useState } from "react";

const STORAGE_KEY = "fitness-tracker-2026";
const getTodayKey = () => new Date().toISOString().split("T")[0];

const defaultEntry = () => ({
  sleep: "", recovery: "", weight: "", waist: "",
  nutrition: null, alcohol: null, protein: "", calories: "",
  sports: null, steps: "",
  gym: false, gymPart: [],
  running: false, stretching: false, golf: false,
});

const GYM_PARTS = ["Chest", "Back", "Legs", "Shoulders", "Full Body"];

function loadData() {
  try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : {}; } catch { return {}; }
}
function saveData(d) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {} }

const getSleepStatus = (v) => {
  if (!v) return "neutral";
  const [h, m] = v.split(":").map(Number);
  return (h + (m || 0) / 60) >= 7.5 ? "green" : "red";
};
const getRecoveryStatus = (v) => { const n = parseFloat(v); return isNaN(n) ? "neutral" : n >= 75 ? "green" : "red"; };
const getWeightStatus = (v) => { const n = parseFloat(v); if (isNaN(n)) return "neutral"; if (n > 74.5) return "red"; if (n >= 73) return "yellow"; return "green"; };
const getWaistStatus = (v) => { const n = parseFloat(v); if (isNaN(n)) return "neutral"; if (n > 84.5) return "red"; if (n >= 83) return "yellow"; return "green"; };
const getProteinStatus = (v) => { const n = parseFloat(v); return isNaN(n) ? "neutral" : n >= 165 ? "green" : "red"; };
const getCaloriesStatus = (v) => { const n = parseFloat(v); return isNaN(n) ? "neutral" : n <= 2150 ? "green" : "red"; };
const getStepsStatus = (v) => { const n = parseFloat(v); return isNaN(n) ? "neutral" : n >= 10000 ? "green" : "red"; };

const C = { green: "#22c55e", yellow: "#eab308", red: "#ef4444", neutral: "#52525b" };
const BG = { green: "#14532d22", yellow: "#71310822", red: "#7f1d1d22", neutral: "transparent" };

const Dot = ({ status, size = 8 }) => (
  <span style={{ display: "inline-block", width: size, height: size, borderRadius: "50%", background: C[status], flexShrink: 0, boxShadow: status !== "neutral" ? `0 0 5px ${C[status]}88` : "none" }} />
);

const FieldInput = ({ value, onChange, placeholder }) => (
  <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
    style={{ background: "transparent", border: "none", borderBottom: "1px solid #27272a", padding: "2px 0", color: "#f4f4f5", fontSize: 13, fontFamily: "inherit", width: "100%", outline: "none", textAlign: "right" }} />
);

const Toggle = ({ value, onChange, options, colors }) => (
  <div style={{ display: "flex", gap: 3 }}>
    {options.map((opt, i) => (
      <button key={opt} onClick={() => onChange(opt === value ? null : opt)} style={{
        padding: "4px 11px", borderRadius: 4, fontSize: 11, cursor: "pointer",
        border: `1px solid ${value === opt ? (colors?.[i] || "#3b82f6") : "#27272a"}`,
        background: value === opt ? (colors?.[i] || "#3b82f6") + "18" : "transparent",
        color: value === opt ? (colors?.[i] || "#3b82f6") : "#71717a",
        fontFamily: "inherit", transition: "all 0.12s",
      }}>{opt}</button>
    ))}
  </div>
);

const Chip = ({ icon, label, active, onClick, color = "#3b82f6" }) => (
  <button onClick={onClick} style={{
    padding: "10px 6px 8px", borderRadius: 8,
    border: `1px solid ${active ? color : "#27272a"}`,
    background: active ? color + "18" : "transparent",
    color: active ? color : "#71717a",
    fontSize: 11, cursor: "pointer", fontFamily: "inherit", transition: "all 0.12s",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
  }}>
    <span style={{ fontSize: 18, filter: active ? "none" : "grayscale(1)", opacity: active ? 1 : 0.4 }}>{icon}</span>
    <span>{label}</span>
  </button>
);

const SectionLabel = ({ children }) => (
  <div style={{ fontSize: 10, color: "#71717a", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10, paddingBottom: 6, borderBottom: "1px solid #18181b" }}>{children}</div>
);

// ── DAILY LOG ───────────────────────────────────────────────────────────────
function DailyLog({ allData, setAllData }) {
  const today = getTodayKey();
  const entry = allData[today] || defaultEntry();
  const upd = (f, v) => { const n = { ...allData, [today]: { ...entry, [f]: v } }; setAllData(n); saveData(n); };
  const toggleGymPart = (p) => { const cur = entry.gymPart || []; upd("gymPart", cur.includes(p) ? cur.filter(x => x !== p) : [...cur, p]); };

  const Row = ({ label, target, status, children }) => (
    <div style={{ display: "grid", gridTemplateColumns: "110px 1fr 68px", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: "1px solid #18181b" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}><Dot status={status} /><span style={{ fontSize: 12, color: "#a1a1aa" }}>{label}</span></div>
      <div>{children}</div>
      <div style={{ fontSize: 10, color: "#71717a", textAlign: "right" }}>{target}</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <SectionLabel>Vitals & Recovery</SectionLabel>
        <Row label="Sleep" target="≥ 7:30" status={getSleepStatus(entry.sleep)}><FieldInput value={entry.sleep} onChange={v => upd("sleep", v)} placeholder="8:00" /></Row>
        <Row label="Recovery" target="≥ 75%" status={getRecoveryStatus(entry.recovery)}><FieldInput value={entry.recovery} onChange={v => upd("recovery", v)} placeholder="82" /></Row>
        <Row label="Weight" target="< 73 kg" status={getWeightStatus(entry.weight)}><FieldInput value={entry.weight} onChange={v => upd("weight", v)} placeholder="72.5" /></Row>
        <Row label="Waist" target="< 83 cm" status={getWaistStatus(entry.waist)}><FieldInput value={entry.waist} onChange={v => upd("waist", v)} placeholder="82" /></Row>
      </div>

      <div style={{ marginBottom: 24 }}>
        <SectionLabel>Nutrition</SectionLabel>
        <Row label="Nutrition" target="Yes" status={entry.nutrition === "Yes" ? "green" : entry.nutrition === "No" ? "red" : "neutral"}>
          <div style={{ display: "flex", justifyContent: "flex-end" }}><Toggle value={entry.nutrition} onChange={v => upd("nutrition", v)} options={["Yes", "No"]} colors={["#22c55e", "#ef4444"]} /></div>
        </Row>
        <Row label="Alcohol" target="No" status={entry.alcohol === "No" ? "green" : entry.alcohol === "Yes" ? "red" : "neutral"}>
          <div style={{ display: "flex", justifyContent: "flex-end" }}><Toggle value={entry.alcohol} onChange={v => upd("alcohol", v)} options={["Yes", "No"]} colors={["#ef4444", "#22c55e"]} /></div>
        </Row>
        <Row label="Protein" target="≥ 165g" status={getProteinStatus(entry.protein)}><FieldInput value={entry.protein} onChange={v => upd("protein", v)} placeholder="170" /></Row>
        <Row label="Calories" target="≤ 2150" status={getCaloriesStatus(entry.calories)}><FieldInput value={entry.calories} onChange={v => upd("calories", v)} placeholder="2000" /></Row>
      </div>

      <div>
        <SectionLabel>Activities</SectionLabel>
        <Row label="Sports" target="Yes" status={entry.sports === "Yes" ? "green" : entry.sports === "Rest" ? "yellow" : entry.sports === "No" ? "red" : "neutral"}>
          <div style={{ display: "flex", justifyContent: "flex-end" }}><Toggle value={entry.sports} onChange={v => upd("sports", v)} options={["Yes", "No", "Rest"]} colors={["#22c55e", "#ef4444", "#eab308"]} /></div>
        </Row>
        <Row label="Steps" target="≥ 10k" status={getStepsStatus(entry.steps)}><FieldInput value={entry.steps} onChange={v => upd("steps", v)} placeholder="10500" /></Row>

        <div style={{ paddingTop: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 12 }}>
            <Chip icon="🏋️" label="Gym"     active={entry.gym}        onClick={() => upd("gym", !entry.gym)}               color="#818cf8" />
            <Chip icon="🧘" label="Stretch" active={entry.stretching}  onClick={() => upd("stretching", !entry.stretching)} color="#60a5fa" />
            <Chip icon="⛳" label="Golf"    active={entry.golf}        onClick={() => upd("golf", !entry.golf)}             color="#a78bfa" />
            <Chip icon="🏃" label="Run"     active={entry.running}     onClick={() => upd("running", !entry.running)}       color="#34d399" />
          </div>
          {entry.gym && (
            <div>
              <div style={{ fontSize: 10, color: "#71717a", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>Gym Focus</div>
              <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 2 }}>
                {GYM_PARTS.map(p => (
                  <button key={p} onClick={() => toggleGymPart(p)} style={{
                    flexShrink: 0, padding: "4px 11px", borderRadius: 4, fontSize: 11, cursor: "pointer",
                    border: `1px solid ${(entry.gymPart || []).includes(p) ? "#818cf8" : "#27272a"}`,
                    background: (entry.gymPart || []).includes(p) ? "#818cf818" : "transparent",
                    color: (entry.gymPart || []).includes(p) ? "#818cf8" : "#71717a",
                    fontFamily: "inherit", transition: "all 0.12s", whiteSpace: "nowrap",
                  }}>{p}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── TODAY DASHBOARD ─────────────────────────────────────────────────────────
function TodayDash({ allData }) {
  const today = getTodayKey();
  const e = allData[today] || defaultEntry();

  const kpis = [
    { label: "Sleep",    value: e.sleep    ? e.sleep + "hr"   : "—", status: getSleepStatus(e.sleep),       target: "≥7:30hr" },
    { label: "Recovery", value: e.recovery ? e.recovery + "%"  : "—", status: getRecoveryStatus(e.recovery), target: "≥75%" },
    { label: "Weight",   value: e.weight   ? e.weight + "kg"   : "—", status: getWeightStatus(e.weight),     target: "<73kg" },
    { label: "Waist",    value: e.waist    ? e.waist  + "cm"   : "—", status: getWaistStatus(e.waist),       target: "<83cm" },
    { label: "Protein",  value: e.protein  ? e.protein + "g"   : "—", status: getProteinStatus(e.protein),   target: "≥165g" },
    { label: "Calories", value: e.calories ? e.calories + "kcal" : "—", status: getCaloriesStatus(e.calories), target: "≤2150kcal" },
    { label: "Steps",    value: e.steps    ? Number(e.steps).toLocaleString() : "—", status: getStepsStatus(e.steps), target: "≥10k" },
  ];

  const activities = [
    { key: "gym",        label: "Gym",     icon: "🏋️", sub: (e.gymPart || []).join(" · "), color: "#818cf8", active: e.gym },
    { key: "stretching", label: "Stretch", icon: "🧘",  sub: "",                            color: "#60a5fa", active: e.stretching },
    { key: "golf",       label: "Golf",    icon: "⛳",  sub: "",                            color: "#a78bfa", active: e.golf },
    { key: "running",    label: "Run",     icon: "🏃",  sub: "",                            color: "#34d399", active: e.running },
  ];
  const logged = activities.filter(a => a.active);
  const skipped = activities.filter(a => !a.active);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <SectionLabel>Key Metrics</SectionLabel>
        {kpis.map((k, i) => (
          <div key={k.label} style={{ display: "grid", gridTemplateColumns: "110px 1fr 120px 56px", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < kpis.length - 1 ? "1px solid #18181b" : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <Dot status={k.status} />
              <span style={{ fontSize: 12, color: "#a1a1aa" }}>{k.label}</span>
            </div>
            <div style={{ height: 2, background: "#18181b", borderRadius: 2, overflow: "hidden" }}>
              {k.status !== "neutral" && <div style={{ width: "100%", height: "100%", background: C[k.status], opacity: 0.4 }} />}
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: k.status !== "neutral" ? C[k.status] : "#71717a" }}>{k.value}</span>
            </div>
            <div style={{ fontSize: 10, color: "#71717a", textAlign: "right" }}>{k.target}</div>
          </div>
        ))}
      </div>

      <div>
        <SectionLabel>Activities</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {activities.map(a => (
            <div key={a.key} style={{
              borderRadius: 10, padding: "14px 12px",
              background: a.active ? a.color + "14" : "#18181b",
              border: `1px solid ${a.active ? a.color + "44" : "#27272a"}`,
              transition: "all 0.15s",
            }}>
              <div style={{ fontSize: 18, marginBottom: 8, filter: a.active ? "none" : "grayscale(1)", opacity: a.active ? 1 : 0.3 }}>{a.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: a.active ? a.color : "#71717a" }}>{a.label}</div>
              {a.sub && a.active && <div style={{ fontSize: 9, color: "#71717a", marginTop: 3, lineHeight: 1.4 }}>{a.sub}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── WEEKLY DASHBOARD ─────────────────────────────────────────────────────────
function WeeklyDash({ allData }) {
  const days = (() => {
    const today = new Date();
    const dow = today.getDay(); // 0=Sun,1=Mon...
    const diffToMon = (dow === 0 ? -6 : 1 - dow); // days back to this week's Monday
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + diffToMon + i);
      return d.toISOString().split("T")[0];
    });
  })();
  const dayLabels = days.map(d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase());
  const filled = days.map(d => allData[d]).filter(Boolean);

  const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  const weights = filled.map(e => parseFloat(e.weight)).filter(n => !isNaN(n));
  const avgWeight = weights.length ? avg(weights).toFixed(1) : null;
  const stepsArr = filled.map(e => parseFloat(e.steps)).filter(n => !isNaN(n));
  const avgSteps = stepsArr.length ? Math.round(avg(stepsArr)) : null;
  const proteinArr = filled.filter(e => e.protein).map(e => parseFloat(e.protein)).filter(n => !isNaN(n));
  const avgProtein = proteinArr.length ? Math.round(avg(proteinArr)) : null;
  const avgSleep = (() => {
    const vals = filled.map(e => { if (!e.sleep) return null; const [h, m] = e.sleep.split(":").map(Number); return h + (m || 0) / 60; }).filter(v => v !== null);
    if (!vals.length) return null;
    const a = avg(vals); const h = Math.floor(a); const m = Math.round((a - h) * 60);
    return `${h}:${String(m).padStart(2, "0")}`;
  })();
  const avgRecoveryArr = filled.filter(e => e.recovery).map(e => parseFloat(e.recovery)).filter(n => !isNaN(n));
  const avgRecovery = avgRecoveryArr.length ? Math.round(avg(avgRecoveryArr)) : null;

  const allDays = Object.keys(allData).sort();
  const allEntries = allDays.map(d => allData[d]);
  const totalDays = allDays.length || 1;

  const activityList = [
    { key: "gym",        label: "Gym",     icon: "🏋️", color: "#818cf8" },
    { key: "stretching", label: "Stretch", icon: "🧘",  color: "#60a5fa" },
    { key: "golf",       label: "Golf",    icon: "⛳",  color: "#a78bfa" },
    { key: "running",    label: "Run",     icon: "🏃",  color: "#34d399" },
  ];

  const complianceRows = [
    { label: "Sleep",    fn: e => getSleepStatus(e.sleep) },
    { label: "Recovery", fn: e => getRecoveryStatus(e.recovery) },
    { label: "Nutrition",fn: e => e.nutrition === "Yes" ? "green" : e.nutrition === "No" ? "red" : "neutral" },
    { label: "Alcohol",  fn: e => e.alcohol === "No" ? "green" : e.alcohol === "Yes" ? "red" : "neutral" },
    { label: "Protein",  fn: e => getProteinStatus(e.protein) },
    { label: "Calories", fn: e => getCaloriesStatus(e.calories) },
    { label: "Steps",    fn: e => getStepsStatus(e.steps) },
  ];

  const DayStrip = ({ title, rightLabel, renderCell }) => (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontSize: 10, color: "#71717a", letterSpacing: "0.12em", textTransform: "uppercase" }}>{title}</div>
        {rightLabel && <div style={{ fontSize: 11, color: "#60a5fa" }}>{rightLabel}</div>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
        {days.map((d, i) => (
          <div key={d} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 9, color: "#71717a", marginBottom: 4 }}>{dayLabels[i]}</div>
            {renderCell(d, i)}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <SectionLabel>Weight · Daily</SectionLabel>
        <DayStrip title="" rightLabel={avgWeight ? `AVG  ${avgWeight} kg` : null} renderCell={(d) => {
          const e = allData[d]; const w = e ? parseFloat(e.weight) : NaN;
          const st = isNaN(w) ? "neutral" : getWeightStatus(w);
          return <div style={{ height: 32, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: BG[st], border: `1px solid ${C[st]}44`, color: st !== "neutral" ? C[st] : "#71717a", fontSize: 11, fontWeight: 600 }}>{isNaN(w) ? "—" : w.toFixed(1)}</div>;
        }} />
      </div>

      <div style={{ marginBottom: 24 }}>
        <SectionLabel>Steps · Daily</SectionLabel>
        <DayStrip title="" rightLabel={avgSteps ? `AVG  ${avgSteps.toLocaleString()}` : null} renderCell={(d) => {
          const e = allData[d]; const s = e ? parseFloat(e.steps) : NaN;
          const st = isNaN(s) ? "neutral" : getStepsStatus(s);
          const pct = isNaN(s) ? 0 : Math.min((s / 15000) * 100, 100);
          return (
            <div>
              <div style={{ background: "#18181b", borderRadius: 6, height: 38, overflow: "hidden", display: "flex", alignItems: "flex-end" }}>
                <div style={{ width: "100%", height: `${pct}%`, background: C[st], opacity: 0.75 }} />
              </div>
              <div style={{ fontSize: 9, color: st !== "neutral" ? C[st] : "#71717a", marginTop: 3 }}>{isNaN(s) ? "—" : s >= 1000 ? `${(s / 1000).toFixed(1)}k` : s}</div>
            </div>
          );
        }} />
      </div>

      <div style={{ marginBottom: 24 }}>
        <SectionLabel>Weekly Averages</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[
            { label: "Sleep",    value: avgSleep,    unit: "hrs", status: getSleepStatus(avgSleep),       target: "≥ 7:30" },
            { label: "Recovery", value: avgRecovery, unit: "%",   status: getRecoveryStatus(avgRecovery), target: "≥ 75%" },
            { label: "Protein",  value: avgProtein,  unit: "g",   status: getProteinStatus(avgProtein),   target: "≥ 165g" },
          ].map(k => (
            <div key={k.label} style={{ background: "#18181b", borderRadius: 10, padding: "14px 14px 12px", border: `1px solid ${k.status !== "neutral" ? C[k.status] + "33" : "#27272a"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <Dot status={k.status} size={7} />
                <span style={{ fontSize: 10, color: "#71717a", letterSpacing: "0.08em", textTransform: "uppercase" }}>{k.label}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: k.status !== "neutral" ? C[k.status] : "#71717a", lineHeight: 1 }}>
                {k.value ?? "—"}<span style={{ fontSize: 10, fontWeight: 400, color: "#71717a", marginLeft: 3 }}>{k.unit}</span>
              </div>
              <div style={{ fontSize: 10, color: "#71717a", marginTop: 4 }}>{k.target}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <SectionLabel>Activities</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {activityList.map(({ key, label, icon, color }) => {
            const count = allEntries.filter(e => e[key]).length;
            const pct = Math.round((count / totalDays) * 100);
            return (
              <div key={key} style={{ background: "#18181b", borderRadius: 10, padding: "14px 14px 12px", border: `1px solid ${color}22` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 15 }}>{icon}</span>
                  <span style={{ fontSize: 10, color: "#71717a" }}>{pct}%</span>
                </div>
                <div style={{ fontSize: 11, color: "#71717a", marginBottom: 5 }}>{label}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginBottom: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1 }}>{count}</span>
                  <span style={{ fontSize: 10, color: "#71717a" }}>/ {totalDays}</span>
                </div>
                <div style={{ background: "#27272a", borderRadius: 2, height: 2 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 2 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <SectionLabel>Compliance · 7 Days</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {complianceRows.map(({ label, fn }) => (
            <div key={label} style={{ display: "grid", gridTemplateColumns: "72px repeat(7, 1fr)", gap: 4, alignItems: "center" }}>
              <div style={{ fontSize: 10, color: "#71717a" }}>{label}</div>
              {days.map(d => {
                const e = allData[d]; const st = e ? fn(e) : "neutral";
                return <div key={d} style={{ height: 20, borderRadius: 4, background: st !== "neutral" ? C[st] + "28" : "#18181b", border: `1px solid ${st !== "neutral" ? C[st] + "55" : "#27272a"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{st !== "neutral" && <Dot status={st} size={5} />}</div>;
              })}
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "72px repeat(7, 1fr)", gap: 4, marginTop: 4 }}>
            <div />
            {dayLabels.map(l => <div key={l} style={{ fontSize: 8, color: "#71717a", textAlign: "center" }}>{l}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ROOT ────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("input");
  const [allData, setAllData] = useState(() => loadData());
  const tabs = [{ id: "input", label: "Daily Log" }, { id: "daily", label: "Today" }, { id: "weekly", label: "Weekly" }];
  const dateStr = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).toUpperCase();

  return (
    <div style={{ minHeight: "100vh", background: "#09090b", color: "#e4e4e7", fontFamily: "'SF Mono', 'Fira Code', ui-monospace, monospace", fontSize: 13 }}>
      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; } input::placeholder { color: #71717a; } input:focus { border-bottom-color: #71717a !important; } ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #27272a; } button { font-family: inherit; }`}</style>

      <div style={{ borderBottom: "1px solid #18181b", padding: "13px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: "#09090b", zIndex: 10 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#f4f4f5", letterSpacing: "0.01em" }}>Health Tracker</div>
          <div style={{ fontSize: 10, color: "#71717a", marginTop: 1 }}>{dateStr}</div>
        </div>
        <div style={{ display: "flex", gap: 1, background: "#18181b", borderRadius: 8, padding: 3 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer", background: tab === t.id ? "#27272a" : "transparent", color: tab === t.id ? "#f4f4f5" : "#71717a", fontSize: 11, fontFamily: "inherit", transition: "all 0.12s" }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "24px 20px", maxWidth: 560, margin: "0 auto" }}>
        {tab === "input"  && <DailyLog   allData={allData} setAllData={setAllData} />}
        {tab === "daily"  && <TodayDash  allData={allData} />}
        {tab === "weekly" && <WeeklyDash allData={allData} />}
      </div>
    </div>
  );
}

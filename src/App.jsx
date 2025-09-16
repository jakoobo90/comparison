import { useEffect, useState } from "react";

export default function App() {
  const [theme, setTheme] = useState("light");
  const [nums, setNums] = useState({ a: "", b: "", c: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // ---- Theme bootstrapping & persistence ----
  useEffect(() => {
    // 1) read saved theme or OS preference once
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const initial = saved ?? (prefersDark ? "dark" : "light");
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  // ---- Number logic (same as before) ----
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (/^-?$/.test(value) || /^-?\d+(\.\d+)?$/.test(value) || value === "") {
      setNums((n) => ({ ...n, [name]: value }));
    }
  };

  const analyze = () => {
    setError(""); setResult(null);
    const a = Number(nums.a), b = Number(nums.b), c = Number(nums.c);
    if ([nums.a, nums.b, nums.c].some((v) => v === "")) return setError("Please enter all three numbers.");
    if ([a, b, c].some((v) => Number.isNaN(v))) return setError("Only valid numbers are allowed.");

    const arr = [a, b, c];
    const desc = [...arr].sort((x, y) => y - x);
    const asc  = [...arr].sort((x, y) => x - y);
    const [max, mid, min] = desc;
    setResult({ inputs: arr, max, mid, min, desc, asc, equalityMsg: getEqualityMessage(a,b,c) });
  };

  const reset = () => { setNums({ a:"", b:"", c:"" }); setResult(null); setError(""); };

  return (
    <div className="app-bg d-flex align-items-start py-5">
      <div className="container">
        <div className="glass shadow-lg overflow-hidden">
          {/* Header */}
          <div className="hero p-4 p-md-5 d-flex justify-content-between align-items-start gap-3">
            <div>
              <h2 className="mb-1">Number Analyzer <span className="opacity-75">(3 values)</span></h2>
              <div className="sub">Enter three numbers. We’ll sort them, find max/middle/min and detect equalities.</div>
            </div>
            <button
              className="btn btn-light theme-toggle d-flex align-items-center gap-2"
              onClick={toggleTheme}
              title="Toggle light/dark"
            >
              {theme === "dark" ? (
                <>
                  <i className="bi bi-sun"></i><span>Light</span>
                </>
              ) : (
                <>
                  <i className="bi bi-moon-stars"></i><span>Dark</span>
                </>
              )}
            </button>
          </div>

          {/* Body */}
          <div className="p-4 p-md-5">
            <div className="row g-3">
              <Field label="Number 1" name="a" value={nums.a} onChange={handleChange} />
              <Field label="Number 2" name="b" value={nums.b} onChange={handleChange} />
              <Field label="Number 3" name="c" value={nums.c} onChange={handleChange} />
            </div>

            <div className="d-flex gap-2 mt-4">
              <button className="btn btn-primary px-4" onClick={analyze}>
                <i className="bi bi-magic me-2"></i>Analyze
              </button>
              <button className="btn btn-outline-secondary" onClick={reset}>
                <i className="bi bi-arrow-counterclockwise me-2"></i>Reset
              </button>
            </div>

            {error && (
              <div className="alert alert-danger mt-4 mb-0">
                <i className="bi bi-shield-exclamation me-2"></i>{error}
              </div>
            )}

            {result && (
              <div className="mt-4">
                <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
                  <span className="section-title">Inputs</span>
                  {result.inputs.map((n, i) => (
                    <span key={i} className="badge-chip muted">{n}</span>
                  ))}
                </div>

                <div className="row g-3">
                  <Stat title="Max (Mayor)"   value={result.max}   icon="graph-up-arrow"   className="text-success" />
                  <Stat title="Middle (Centro)" value={result.mid} icon="dash-square-dotted" className="text-warning" />
                  <Stat title="Min (Menor)"    value={result.min}  icon="graph-down-arrow" className="text-danger" />
                </div>

                <div className="row g-3 mt-1">
                  <ListCard title="De mayor a menor" items={result.desc} pill="dark" />
                  <ListCard title="De menor a mayor" items={result.asc}  pill="slate" />
                </div>

                {result.equalityMsg && (
                  <>
                    <hr className="hr-soft my-4" />
                    <div className="alert alert-secondary mb-0">
                      <i className="bi bi-info-circle me-2"></i>{result.equalityMsg}
                    </div>
                  </>
                )}

                <hr className="hr-soft my-4" />
                <p className="text-muted mb-2">Quick test cases</p>
                <div className="d-flex flex-wrap gap-2">
                  {[[4,4,2],[4,2,4],[2,4,4],[7,7,7],[-3,10,10]].map((t,i)=>(
                    <button key={i} className="btn btn-outline-dark btn-sm"
                      onClick={()=>setNums({a:String(t[0]), b:String(t[1]), c:String(t[2])})}>
                      {t.join(", ")}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="text-center py-3 app-footer">
  <a
    href="https://github.com/jakoobo90"
    target="_blank"
    rel="noopener noreferrer"
    className="text-decoration-none"
  >
    <span>Jacov Covarrubias Romero</span>
  </a>
</div>

        </div>
      </div>
    </div>
  );
}

/* --- UI bits --- */

function Field({ label, name, value, onChange }) {
  return (
    <div className="col-md-4 position-relative">
      <label className="form-label fw-semibold">{label}</label>
      <input
        type="text"
        inputMode="decimal"
        className="form-control form-control-lg"
        placeholder="e.g. 10"
        name={name}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

function Stat({ title, value, icon, className }) {
  return (
    <div className="col-md-4">
      <div className="card stat">
        <div className="card-body">
          <div className={`title text-uppercase small mb-1 ${className}`}>
            <i className={`bi bi-${icon} me-1`}></i>{title}
          </div>
          <div className={`value ${className}`}>{value}</div>
        </div>
      </div>
    </div>
  );
}

function ListCard({ title, items, pill="muted" }) {
  return (
    <div className="col-md-6">
      <div className="card stat h-100">
        <div className="card-body">
          <div className="section-title mb-2">{title}</div>
          <div className="d-flex flex-wrap gap-2">
            {items.map((n,i)=>(
              <span key={i} className={`badge-chip ${pill}`}>{n}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getEqualityMessage(a,b,c){
  if (a===b && b===c) return `All three numbers are equal: ${a}, ${b}, ${c}.`;
  const pairs=[];
  if (a===b) pairs.push(`1st and 2nd (${a})`);
  if (a===c) pairs.push(`1st and 3rd (${a})`);
  if (b===c) pairs.push(`2nd and 3rd (${b})`);
  return pairs.length ? `There are equal numbers — ${pairs.join(" | ")}.` : "";
}

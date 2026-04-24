"use client";

import { useState } from "react";

function Node({ name, children, isRoot }) {
  const kids = Object.keys(children || {});
  return (
    <li className={`tree-node ${isRoot ? "tree-root" : ""}`}>
      <span className="node-label">
        <span className="char">{name}</span>
      </span>
      {kids.length > 0 && (
        <ul>
          {kids.map((k) => (
            <Node key={k} name={k} children={children[k]} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const EXAMPLE = `{
 "data": [
 "A->B", "A->C", "B->D", "C->E", "E->F",
 "X->Y", "Y->Z", "Z->X",
 "P->Q", "Q->R",
 "G->H", "G->H", "G->I",
 "hello", "1->2", "A->"
 ]
}`;

  const submit = async () => {
    setError(null);
    setResult(null);
    const t = input.trim();
    if (!t) return setError("Enter valid input.");

    let parsedData;
    if (t.startsWith("{") || t.startsWith("[")) {
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) {
          parsedData = parsed;
        } else if (parsed && Array.isArray(parsed.data)) {
          parsedData = parsed.data;
        } else {
          throw new Error("Input JSON must contain a 'data' array.");
        }
      } catch (e) {
        return setError(e.message || "Invalid JSON format.");
      }
    } else {
      parsedData = t.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean);
    }

    setLoading(true);

    try {
      const res = await fetch("/api/bfhl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: parsedData }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Error ${res.status}`);
      setResult(await res.json());
    } catch (e) {
      setError(e.message || "API request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="ambient" />
      <main className="container">
        <header className="header">
          <div className="header-tag">
            <span className="pulse" />
            Bajaj Finserv Challenge
          </div>
          <h1>
            Hierarchy<em>QL</em>
          </h1>
          <p>Parse node relationships, detect cycles, and visualize tree structures in real time.</p>
        </header>

        <div className="input-card">
          <div className="input-label">Node Relationships</div>
          <textarea
            placeholder='Supports raw lists (A->B, C->D) or full JSON { "data": [...] }'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && submit()}
            id="node-input"
          />
          <div className="hint">
            Format: Raw list (comma/newline separated) OR valid JSON. &nbsp;<code>⌘ Enter</code> to submit.
          </div>
          <div className="actions">
            <button className="btn btn-main" onClick={submit} disabled={loading} id="submit-btn">
              {loading ? <><span className="spinner" /> Analyzing…</> : "Analyze"}
            </button>
            <button className="btn btn-ghost" onClick={() => { setInput(EXAMPLE); setResult(null); setError(null); }} id="example-btn">
              Load Example
            </button>
            <button className="btn btn-ghost" onClick={() => { setInput(""); setResult(null); setError(null); }} id="clear-btn">
              Clear
            </button>
          </div>
        </div>

        {error && <div className="error"><span>✕</span> {error}</div>}

        {/* Results */}
        {result && (
          <div className="results">
            <div className="results-title">Results</div>

            <div className="user-bar">
              <div className="user-chip"><span className="k">ID</span><span className="v">{result.user_id}</span></div>
              <div className="user-chip"><span className="k">Email</span><span className="v">{result.email_id}</span></div>
              <div className="user-chip"><span className="k">Roll</span><span className="v">{result.college_roll_number}</span></div>
            </div>

            <div className="stats">
              <div className="stat">
                <div className="stat-num">{result.summary.total_trees}</div>
                <div className="stat-label">Trees</div>
              </div>
              <div className="stat">
                <div className="stat-num">{result.summary.total_cycles}</div>
                <div className="stat-label">Cycles</div>
              </div>
              <div className="stat accent">
                <div className="stat-num">{result.summary.largest_tree_root || "—"}</div>
                <div className="stat-label">Largest Root</div>
              </div>
            </div>

            {result.hierarchies?.length > 0 && (
              <div className="hierarchies">
                <div className="section-heading">Hierarchies</div>
                {result.hierarchies.map((h, i) => (
                  <div className="h-card" key={i}>
                    <div className="h-top">
                      <div className="h-root">
                        <div className="root-icon">{h.root}</div>
                        <span className="root-text">Root</span>
                      </div>
                      <div className="badges">
                        {h.has_cycle ? (
                          <span className="badge badge-cycle">⟳ Cycle</span>
                        ) : (
                          <>
                            <span className="badge badge-ok">✓ Tree</span>
                            <span className="badge badge-depth">Depth {h.depth}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {h.has_cycle ? (
                      <div className="cycle-msg">
                        <span>🔄</span> Circular dependency — no tree structure
                      </div>
                    ) : (
                      <div className="tree">
                        <ul>
                          {Object.keys(h.tree).map((k) => (
                            <Node key={k} name={k} children={h.tree[k]} isRoot />
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="tag-section">
              <div className="section-heading">Invalid Entries</div>
              {result.invalid_entries?.length > 0 ? (
                <div className="tags">
                  {result.invalid_entries.map((e, i) => (
                    <span className="tag tag-red" key={i}>
                      {e === "" ? <span className="tag-empty">(empty)</span> : e}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="none-msg"><span className="dot">●</span> None</div>
              )}
            </div>

            <div className="tag-section">
              <div className="section-heading">Duplicate Edges</div>
              {result.duplicate_edges?.length > 0 ? (
                <div className="tags">
                  {result.duplicate_edges.map((e, i) => (
                    <span className="tag tag-amber" key={i}>{e}</span>
                  ))}
                </div>
              ) : (
                <div className="none-msg"><span className="dot">●</span> None</div>
              )}
            </div>

            <details className="json-section">
              <summary>View raw JSON</summary>
              <div className="json-box">
                <pre>{JSON.stringify(result, null, 2)}</pre>
              </div>
            </details>
          </div>
        )}
      </main>
    </>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import { createItem, deleteItem, listItems, toggleItem, updateItem } from "./api.js";

function formatUpdatedAt(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

export function App() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all"); // all | open | done
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");

  const completedParam = useMemo(() => {
    if (filter === "open") return false;
    if (filter === "done") return true;
    return "all";
  }, [filter]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await listItems({ completed: completedParam, q });
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load items");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function onCreate(e) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setError(null);
    try {
      const created = await createItem({ title: t, tags, notes });
      setItems((prev) => [created, ...prev]);
      setTitle("");
      setTags("");
      setNotes("");
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : "Create failed");
    }
  }

  async function onToggle(id) {
    setError(null);
    const prev = items;
    setItems((p) => p.map((it) => (it.id === id ? { ...it, completed: !it.completed } : it)));
    try {
      const updated = await toggleItem(id);
      setItems((p) => p.map((it) => (it.id === id ? updated : it)));
    } catch (e) {
      setItems(prev);
      setError(e instanceof Error ? e.message : "Toggle failed");
    }
  }

  async function onDelete(id) {
    setError(null);
    const prev = items;
    setItems((p) => p.filter((it) => it.id !== id));
    try {
      await deleteItem(id);
    } catch (e) {
      setItems(prev);
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  }

  async function onQuickEdit(id, patch) {
    setError(null);
    const prev = items;
    setItems((p) => p.map((it) => (it.id === id ? { ...it, ...patch } : it)));
    try {
      const updated = await updateItem(id, patch);
      setItems((p) => p.map((it) => (it.id === id ? updated : it)));
    } catch (e) {
      setItems(prev);
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  const openCount = items.filter((i) => !i.completed).length;
  const doneCount = items.filter((i) => i.completed).length;

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Interview Prep Tracker</h1>
          <p className="sub">Track what you’re learning, what’s done, and what’s next.</p>
        </div>
        <div className="pillRow">
          <span className="pill">Open: {openCount}</span>
          <span className="pill">Done: {doneCount}</span>
        </div>
      </header>

      <section className="card">
        <h2>Create item</h2>
        <form className="form" onSubmit={onCreate}>
          <div className="row">
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Practice two-pointer problems"
                maxLength={200}
              />
            </label>
            <label>
              Tags
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g. arrays, leetcode, system-design"
                maxLength={200}
              />
            </label>
          </div>
          <label>
            Notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key takeaways, links, what to revisit…"
              rows={3}
            />
          </label>
          <div className="actions">
            <button type="submit">Add</button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setTitle("");
                setTags("");
                setNotes("");
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <h2>Items</h2>
          <div className="toolbarRight">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="open">Open</option>
              <option value="done">Done</option>
            </select>
            <input
              className="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
            />
            <button type="button" className="secondary" onClick={() => void refresh()}>
              Refresh
            </button>
          </div>
        </div>

        {error ? <div className="error">{error}</div> : null}
        {loading ? <div className="muted">Loading…</div> : null}

        {!loading && items.length === 0 ? (
          <div className="muted">No items yet. Add one above.</div>
        ) : null}

        <ul className="list">
          {items.map((it) => (
            <li key={it.id} className={`item ${it.completed ? "done" : ""}`}>
              <div className="itemMain">
                <div className="itemTop">
                  <button
                    type="button"
                    className={`check ${it.completed ? "checked" : ""}`}
                    onClick={() => void onToggle(it.id)}
                    aria-label={it.completed ? "Mark as not done" : "Mark as done"}
                    title={it.completed ? "Mark as not done" : "Mark as done"}
                  />
                  <EditableText
                    value={it.title}
                    onSave={(v) => void onQuickEdit(it.id, { title: v })}
                    className="title"
                  />
                </div>

                <div className="meta">
                  <EditableText
                    value={it.tags}
                    onSave={(v) => void onQuickEdit(it.id, { tags: v })}
                    className="tags"
                    placeholder="tags…"
                  />
                  <span className="dot">•</span>
                  <span className="muted">Updated {formatUpdatedAt(it.updated_at)}</span>
                </div>

                {it.notes ? <p className="notes">{it.notes}</p> : null}
              </div>

              <div className="itemActions">
                <button type="button" className="danger" onClick={() => void onDelete(it.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="footer">
        <span className="muted">
          Tip: keep items small and measurable (practice, review, implement, explain).
        </span>
      </footer>
    </div>
  );
}

function EditableText({ value, onSave, className, placeholder }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  if (!editing) {
    return (
      <button
        type="button"
        className={`editable ${className ?? ""}`}
        onClick={() => setEditing(true)}
        title="Click to edit"
      >
        {value || placeholder || "—"}
      </button>
    );
  }

  return (
    <form
      className="editForm"
      onSubmit={(e) => {
        e.preventDefault();
        setEditing(false);
        onSave(draft.trim());
      }}
    >
      <input
        className={`editInput ${className ?? ""}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        autoFocus
        onBlur={() => setEditing(false)}
      />
    </form>
  );
}


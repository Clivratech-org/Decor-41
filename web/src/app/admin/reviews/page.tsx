"use client";

import { useCallback, useEffect, useState } from "react";

type ReviewRow = {
  id: string;
  author: string;
  text: string;
  rating: number;
  visible: boolean;
  sortOrder: number;
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ author: "", text: "", rating: 5, visible: true });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/reviews", { cache: "no-store" });
    if (res.ok) setReviews(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startEdit(r: ReviewRow) {
    setEditingId(r.id);
    setForm({ author: r.author, text: r.text, rating: r.rating, visible: r.visible });
    setMsg("");
  }

  function resetForm() {
    setEditingId(null);
    setForm({ author: "", text: "", rating: 5, visible: true });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.author.trim() || !form.text.trim()) {
      setMsg("Customer name and review text are required.");
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/reviews", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      });
      if (res.ok) {
        await load();
        resetForm();
        setMsg(editingId ? "Review updated." : "Review added.");
      } else {
        const data = await res.json().catch(() => ({}));
        setMsg(data.error || "Could not save review.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleVisible(r: ReviewRow) {
    const res = await fetch("/api/admin/reviews", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, visible: !r.visible }),
    });
    if (res.ok) await load();
  }

  async function remove(r: ReviewRow) {
    if (!confirm(`Delete review by ${r.author}?`)) return;
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(r.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingId === r.id) resetForm();
      await load();
    }
  }

  if (loading) return <h1>Reviews</h1>;

  return (
    <>
      <h1>Reviews</h1>
      <p className="hint" style={{ marginTop: -8, marginBottom: 18 }}>
        Manage customer reviews shown on the homepage. More than 4 visible reviews auto-scroll horizontally.
      </p>
      {msg ? <p style={{ color: "var(--a)", marginBottom: 12 }}>{msg}</p> : null}

      <form className="bx" onSubmit={save}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Edit review" : "Add review"}</h3>
        <label>Customer name</label>
        <input
          value={form.author}
          placeholder="e.g. Meera S."
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          required
        />
        <label>Rating (1–5)</label>
        <select
          value={form.rating}
          onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {"★".repeat(n)} ({n})
            </option>
          ))}
        </select>
        <label>Review text</label>
        <textarea
          rows={3}
          value={form.text}
          placeholder="What did the customer say?"
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          required
        />
        <label className="check" style={{ margin: "10px 0 14px" }}>
          <input
            type="checkbox"
            checked={form.visible}
            onChange={(e) => setForm({ ...form, visible: e.target.checked })}
          />
          Visible on homepage
        </label>
        <div className="actions">
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Saving…" : editingId ? "Update review" : "Add review"}
          </button>
          {editingId ? (
            <button className="btn g" type="button" onClick={resetForm}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="bx">
        <h3 style={{ marginTop: 0 }}>
          All reviews ({reviews.length} · {reviews.filter((r) => r.visible).length} visible)
        </h3>
        {reviews.length === 0 ? (
          <p className="hint">No reviews yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {reviews.map((r) => (
              <div
                key={r.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 14,
                  padding: 14,
                  borderRadius: 12,
                  border: "1px solid var(--ln)",
                  opacity: r.visible ? 1 : 0.55,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <b>{r.author}</b>
                    <span style={{ color: "#f59e0b" }}>{"★".repeat(r.rating)}</span>
                    <span className={`pill ${r.visible ? "Paid" : "Pending"}`}>
                      {r.visible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <p style={{ margin: 0 }}>{r.text}</p>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn g" type="button" onClick={() => startEdit(r)}>
                    Edit
                  </button>
                  <button className="btn g" type="button" onClick={() => toggleVisible(r)}>
                    {r.visible ? "Hide" : "Unhide"}
                  </button>
                  <button className="btn d" type="button" onClick={() => remove(r)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

import { useEffect, useState } from "react";
import { api } from "../api.js";
import Modal from "../components/Modal.jsx";
import { formData, useFetch } from "../components/hooks.js";

export default function Movements() {
  const movements = useFetch("/api/movements");
  const products = useFetch("/api/products");
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  useEffect(() => setFormError(""), [open]);

  const list = movements.data || [];
  const rows = list.filter((m) => !filter || m.movement_type === filter);

  const guard = (fn) => async (...a) => {
    try {
      setPageError("");
      await fn(...a);
    } catch (e) {
      setPageError(e.message);
    }
  };

  const openAdd = guard(async () => {
    await products.reload();
    if (!(products.data || []).length) {
      // reload() is async state; re-check against a fresh fetch
      const fresh = await api("GET", "/api/products");
      if (!fresh.length) throw new Error("Add a product first before recording stock movements.");
    }
    setOpen(true);
  });

  const save = async (e) => {
    try {
      await api("POST", "/api/movements", formData(e.currentTarget));
      setOpen(false);
      await movements.reload();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const remove = guard(async (m) => {
    if (!window.confirm(`Delete movement #${m.movement_id} from history? This will not change stock.`)) return;
    await api("DELETE", `/api/movements/${m.movement_id}`);
    await movements.reload();
  });

  const clearAll = guard(async () => {
    if (!list.length) return;
    if (!window.confirm(`Delete all ${list.length} movement records from history? This will not change stock.`)) return;
    await api("DELETE", "/api/movements");
    await movements.reload();
  });

  return (
    <section className="view">
      {(pageError || movements.error) && <p className="form-error" role="alert">{pageError || movements.error}</p>}
      <div className="section-toolbar">
        <div>
          <h2>Inventory Movements</h2>
          <p>Track stock in and stock out.</p>
        </div>
        <div className="movement-toolbar-actions">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All movement types</option>
            <option>STOCK_IN</option>
            <option>STOCK_OUT</option>
            <option>RETURN</option>
          </select>
          <button className="primary-btn" type="button" onClick={openAdd}>＋ Record Movement</button>
          <button className="delete-btn" type="button" disabled={!list.length} onClick={clearAll}>Clear History</button>
        </div>
      </div>
      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Product</th><th>Type</th><th>Stock Change</th><th>Recorded By</th><th>Date</th><th>Reference</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((m) => (
                  <tr key={m.movement_id}>
                    <td>{m.movement_id}</td>
                    <td>{m.product_name}</td>
                    <td><span className={`pill ${m.movement_type.toLowerCase()}`}>{m.movement_type.replace("_", " ")}</span></td>
                    <td>{m.movement_type === "STOCK_OUT" ? "−" : "+"}{m.quantity} units</td>
                    <td>{m.user_name}</td>
                    <td>{m.movement_date}</td>
                    <td>{m.reference_number || ""}</td>
                    <td><button className="delete-btn" type="button" onClick={() => remove(m)}>Delete</button></td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="8">{movements.data === null ? "Loading…" : "No inventory movements yet."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} onSubmit={save} title="Record Movement" subtitle="Stock in (e.g. delivery), stock out, or a customer return.">
        <label>
          Product
          <select name="product_id" required>
            {(products.data || []).map((p) => (
              <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
            ))}
          </select>
        </label>
        <div className="form-row">
          <label>
            Type
            <select name="movement_type" required>
              <option value="STOCK_IN">STOCK_IN</option>
              <option value="STOCK_OUT">STOCK_OUT</option>
              <option value="RETURN">RETURN</option>
            </select>
          </label>
          <label>Quantity<input name="quantity" type="number" min="1" step="1" required /></label>
        </div>
        <label>Reference<input name="reference_number" maxLength="100" placeholder="e.g. PO-001" /></label>
        <label>Remarks<input name="remarks" maxLength="50" /></label>
        <p className="form-error">{formError}</p>
        <button className="primary-btn full-btn" type="submit">Save Movement</button>
      </Modal>
    </section>
  );
}

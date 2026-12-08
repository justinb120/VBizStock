import { useState } from "react";
import { Link } from "react-router-dom";
import { api, money } from "../api.js";
import { useFetch } from "../components/hooks.js";

export default function Dashboard() {
  const { data: d, error, setError, reload } = useFetch("/api/dashboard");
  const [msg, setMsg] = useState("");

  const reset = async () => {
    if (!window.confirm("Reset the total sales? Sales history and inventory will remain unchanged. Future sales will count toward the new total.")) return;
    try {
      await api("POST", "/api/dashboard/reset-sales");
      await reload();
    } catch (e) {
      setMsg(e.message);
    }
  };

  const today = new Date().toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

  return (
    <section className="view">
      {(error || msg) && <p className="form-error" role="alert">{error || msg}</p>}
      <div className="welcome-row">
        <div>
          <h2>Good day!</h2>
          <p>Here's what's happening in your store.</p>
        </div>
        <span className="date-label">{today}</span>
      </div>
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon purple">▣</div>
          <p>Total Products</p>
          <strong>{d?.products ?? 0}</strong>
          <small>Registered products</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon green">₱</div>
          <p>Total Sales</p>
          <strong>{money(d?.total_sales ?? 0)}</strong>
          <small>From recorded sales</small>
          <button className="delete-btn" type="button" aria-label="Reset total sales" disabled={!d || d.total_sales === 0} onClick={reset}>
            Reset
          </button>
        </article>
        <article className="stat-card">
          <div className="stat-icon orange">↕</div>
          <p>Inventory Movements</p>
          <strong>{d?.movements ?? 0}</strong>
          <small>Stock activity records</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon blue">!</div>
          <p>Low Stock Items</p>
          <strong>{d?.low_stock ?? 0}</strong>
          <small>At or below reorder level</small>
        </article>
      </div>
      <div className="content-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Inventory Movements</h3>
              <p>Latest stock activity</p>
            </div>
            <Link className="text-button" to="/movements">View all →</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th>Movement</th><th>Quantity</th><th>Date</th></tr>
              </thead>
              <tbody>
                {d?.recent_movements.length ? (
                  d.recent_movements.map((m) => (
                    <tr key={m.movement_id}>
                      <td>{m.product_name}</td>
                      <td><span className={`pill ${m.movement_type.toLowerCase()}`}>{m.movement_type.replace("_", " ")}</span></td>
                      <td>{m.quantity}</td>
                      <td>{String(m.movement_date).slice(0, 10)}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4">No inventory movements yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </article>
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h3>Stock Overview</h3>
              <p>Current quantity by product</p>
            </div>
          </div>
          <div className="stock-list">
            {d?.stock_overview.length ? (
              d.stock_overview.map((p) => {
                const pct = Math.min(100, (p.stock_quantity / Math.max(p.reorder_level * 3, 1)) * 100);
                return (
                  <div key={p.product_id}>
                    <div className="stock-item-head">
                      <strong>{p.product_name}</strong>
                      <span>{p.stock_quantity} units</span>
                    </div>
                    <div className="progress"><span style={{ width: `${pct}%` }}></span></div>
                  </div>
                );
              })
            ) : (
              <p>No products yet. Add products to see stock levels.</p>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

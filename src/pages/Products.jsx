import { useEffect, useState } from "react";
import { api, money } from "../api.js";
import Modal from "../components/Modal.jsx";
import { formData, useFetch } from "../components/hooks.js";

/*
  Products = the main table with full CRUD (Create / Read / Update / Delete).
  Categories = lookup table: read for the dropdown + filter, with a small manager dialog.
*/
export default function Products() {
  const products = useFetch("/api/products");
  const categories = useFetch("/api/categories");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [pageError, setPageError] = useState("");
  const [dialog, setDialog] = useState(null); // {mode:"add"} | {mode:"edit", product} | {mode:"categories"}
  const [formError, setFormError] = useState("");

  const list = products.data || [];
  const cats = categories.data || [];

  useEffect(() => setFormError(""), [dialog]);

  const rows = list.filter(
    (p) =>
      (p.product_name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || String(p.category_id) === cat),
  );

  const openAdd = () => {
    if (!cats.length) return setPageError("Add at least one category first (click “Categories”).");
    setPageError("");
    setDialog({ mode: "add" });
  };

  const save = async (e) => {
    const data = formData(e.currentTarget);
    try {
      if (dialog.mode === "add") await api("POST", "/api/products", data);
      else await api("PUT", `/api/products/${dialog.product.product_id}`, data);
      setDialog(null);
      await products.reload();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.product_name}"? This cannot be undone.`)) return;
    try {
      setPageError("");
      await api("DELETE", `/api/products/${p.product_id}`);
      await products.reload();
    } catch (err) {
      setPageError(err.message);
    }
  };

  const p = dialog?.product;

  return (
    <section className="view">
      {(pageError || products.error || categories.error) && (
        <p className="form-error" role="alert">{pageError || products.error || categories.error}</p>
      )}
      <div className="section-toolbar">
        <div>
          <h2>Product Inventory</h2>
          <p>Manage products, prices, and stock levels.</p>
        </div>
        <div className="movement-toolbar-actions">
          <button className="primary-btn update-btn" type="button" onClick={() => setDialog({ mode: "categories" })}>
            Categories
          </button>
          <button className="primary-btn" type="button" onClick={openAdd}>＋ Add Product</button>
        </div>
      </div>
      <div className="panel">
        <div className="table-tools">
          <input type="search" placeholder="Search product name or SKU..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All categories</option>
            {cats.map((c) => (
              <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
            ))}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th><th>SKU</th><th>Category</th><th>Unit Price</th><th>Cost Price</th><th>Stock</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((x) => (
                  <tr key={x.product_id}>
                    <td>{x.product_name}</td>
                    <td>{x.sku}</td>
                    <td>{x.category_name}</td>
                    <td>{money(x.unit_price)}</td>
                    <td>{money(x.cost_price)}</td>
                    <td>{x.stock_quantity}</td>
                    <td>
                      <span className={`pill ${x.status === "Inactive" ? "inactive" : "good"}`}>{x.status}</span>{" "}
                      {x.stock_quantity === 0 ? (
                        <span className="pill out-of-stock">Out of stock</span>
                      ) : x.stock_quantity <= x.reorder_level ? (
                        <span className="pill low">Low stock</span>
                      ) : null}
                    </td>
                    <td>
                      <button className="primary-btn update-btn" type="button" onClick={() => setDialog({ mode: "edit", product: x })}>Update</button>{" "}
                      <button className="delete-btn" type="button" onClick={() => remove(x)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    {products.data === null ? "Loading…" : list.length ? "No products match your search." : "No products yet. Click “Add Product” to create your first one."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={dialog?.mode === "add" || dialog?.mode === "edit"}
        onClose={() => setDialog(null)}
        onSubmit={save}
        title={dialog?.mode === "edit" ? "Update Product" : "Add Product"}
        subtitle={dialog?.mode === "edit" ? `Update details for ${p?.product_name}.` : "Add a product to your inventory."}
      >
        <label>Product name<input name="product_name" required maxLength="50" defaultValue={p?.product_name} placeholder="e.g. Bottled Juice" /></label>
        <div className="form-row">
          <label>SKU<input name="sku" required maxLength="30" defaultValue={p?.sku} placeholder="e.g. BEV-003" /></label>
          <label>
            Category
            <select name="category_id" required defaultValue={p?.category_id}>
              {cats.map((c) => (
                <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>Unit price<input name="unit_price" type="number" min="0" step="0.01" required defaultValue={p?.unit_price} /></label>
          <label>Cost price<input name="cost_price" type="number" min="0" step="0.01" required defaultValue={p?.cost_price} /></label>
        </div>
        <div className="form-row">
          <label>Stock quantity<input name="stock_quantity" type="number" min="0" step="1" required defaultValue={p ? p.stock_quantity : 0} /></label>
          <label>Reorder level<input name="reorder_level" type="number" min="0" step="1" required defaultValue={p ? p.reorder_level : 10} /></label>
        </div>
        {dialog?.mode === "edit" && (
          <div className="form-row">
            <label>
              Status
              <select name="status" required defaultValue={p?.status}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>
        )}
        <p className="form-error">{formError}</p>
        <button className="primary-btn full-btn" type="submit">{dialog?.mode === "edit" ? "Save Changes" : "Save Product"}</button>
      </Modal>

      <CategoriesDialog
        open={dialog?.mode === "categories"}
        onClose={() => setDialog(null)}
        categories={cats}
        reload={categories.reload}
      />
    </section>
  );
}

function CategoriesDialog({ open, onClose, categories, reload }) {
  const [error, setError] = useState("");
  useEffect(() => setError(""), [open]);

  const add = async (e) => {
    const form = e.currentTarget;
    try {
      await api("POST", "/api/categories", { category_name: form.elements.category_name.value });
      form.reset();
      setError("");
      await reload();
    } catch (err) {
      setError(err.message);
    }
  };
  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.category_name}"?`)) return;
    try {
      await api("DELETE", `/api/categories/${c.category_id}`);
      setError("");
      await reload();
    } catch (err) {
      setError(/used by other records/.test(err.message) ? "This category still has products. Move or delete those products first." : err.message);
    }
  };

  return (
    <Modal open={open} onClose={onClose} onSubmit={add} title="Categories" subtitle="Add the categories you use to group products.">
      <label>New category<input name="category_name" maxLength="50" placeholder="e.g. Beverages" required /></label>
      <p className="form-error">{error}</p>
      <button className="primary-btn full-btn" type="submit">Add Category</button>
      <div className="table-wrap">
        <table>
          <tbody>
            {categories.length ? (
              categories.map((c) => (
                <tr key={c.category_id}>
                  <td>{c.category_name}</td>
                  <td style={{ textAlign: "right" }}>
                    <button className="delete-btn" type="button" onClick={() => remove(c)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td>No categories yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

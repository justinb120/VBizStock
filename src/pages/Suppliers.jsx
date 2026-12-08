import { useEffect, useState } from "react";
import { api, money } from "../api.js";
import Modal from "../components/Modal.jsx";
import { formData, useFetch } from "../components/hooks.js";

export default function Suppliers() {
  const suppliers = useFetch("/api/suppliers");
  const links = useFetch("/api/product-suppliers");
  const products = useFetch("/api/products");
  const [dialog, setDialog] = useState(null); // {type:"supplier"} | {type:"link", mapping?}
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  useEffect(() => setFormError(""), [dialog]);

  const sList = suppliers.data || [];
  const lList = links.data || [];
  const pList = products.data || [];
  const reloadAll = () => Promise.all([suppliers.reload(), links.reload()]);

  const guard = (fn) => async () => {
    try {
      setPageError("");
      await fn();
    } catch (e) {
      setPageError(e.message);
    }
  };

  const saveSupplier = async (e) => {
    try {
      await api("POST", "/api/suppliers", formData(e.currentTarget));
      setDialog(null);
      await suppliers.reload();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const removeSupplier = (s) =>
    guard(async () => {
      const n = lList.filter((x) => x.supplier_id === s.supplier_id).length;
      if (!window.confirm(`Delete "${s.supplier_name}"${n ? ` and its ${n} product supplier link(s)` : ""}? This cannot be undone.`)) return;
      await api("DELETE", `/api/suppliers/${s.supplier_id}`);
      await reloadAll();
    })();

  const openLink = (mapping = null) => {
    if (!mapping && (!pList.length || !sList.length)) return setPageError("Add at least one product and one supplier before linking them.");
    setPageError("");
    setDialog({ type: "link", mapping });
  };

  const saveLink = async (e) => {
    const data = formData(e.currentTarget);
    const m = dialog.mapping;
    try {
      if (m) await api("PUT", `/api/product-suppliers/${m.product_id}/${m.supplier_id}`, data);
      else await api("POST", "/api/product-suppliers", data);
      setDialog(null);
      await links.reload();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const removeLink = (x) =>
    guard(async () => {
      if (!window.confirm("Delete this supplier link? This will not change product stock.")) return;
      await api("DELETE", `/api/product-suppliers/${x.product_id}/${x.supplier_id}`);
      await links.reload();
    })();

  const m = dialog?.mapping;

  return (
    <section className="view">
      {(pageError || suppliers.error || links.error) && <p className="form-error" role="alert">{pageError || suppliers.error || links.error}</p>}
      <div className="section-toolbar">
        <div>
          <h2>Add Suppliers</h2>
          <p>Supplier directory and product supply information.</p>
        </div>
        <button className="primary-btn" type="button" onClick={() => setDialog({ type: "supplier" })}>＋ Add Supplier</button>
      </div>
      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Supplier</th><th>Contact Number</th><th>Email</th><th>Address</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {sList.length ? (
                sList.map((s) => (
                  <tr key={s.supplier_id}>
                    <td>{s.supplier_id}</td>
                    <td>{s.supplier_name}</td>
                    <td>{s.contact_number || ""}</td>
                    <td>{s.email || ""}</td>
                    <td>{s.address || ""}</td>
                    <td><button className="delete-btn" type="button" onClick={() => removeSupplier(s)}>Delete</button></td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="6">{suppliers.data === null ? "Loading…" : "No suppliers yet. Click “Add Supplier”."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel sales-detail">
        <div className="cart-heading">
          <h3>Product Suppliers</h3>
          <button className="primary-btn" type="button" onClick={() => openLink()}>＋ Link Product</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Supplier</th><th>Supplier Product Code</th><th>Supply Price</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {lList.length ? (
                lList.map((x) => (
                  <tr key={`${x.product_id}-${x.supplier_id}`}>
                    <td>{x.product_name}</td>
                    <td>{x.supplier_name}</td>
                    <td>{x.supplier_product_code}</td>
                    <td>{money(x.supply_price)}</td>
                    <td>
                      <button className="primary-btn update-btn" type="button" onClick={() => openLink(x)}>Edit</button>{" "}
                      <button className="delete-btn" type="button" onClick={() => removeLink(x)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5">{links.data === null ? "Loading…" : "No product suppliers linked yet."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={dialog?.type === "supplier"} onClose={() => setDialog(null)} onSubmit={saveSupplier} title="Add Supplier" subtitle="Add a supplier to the directory.">
        <label>Supplier name<input name="supplier_name" required maxLength="50" placeholder="e.g. Northside Wholesale" /></label>
        <label>Contact number<input name="contact_number" type="tel" maxLength="30" placeholder="e.g. 09123456789" /></label>
        <label>Email<input name="email" type="email" maxLength="50" placeholder="e.g. contact@supplier.com" /></label>
        <label>Address<input name="address" maxLength="80" placeholder="Supplier address" /></label>
        <p className="form-error">{formError}</p>
        <button className="primary-btn full-btn" type="submit">Save Supplier</button>
      </Modal>

      <Modal
        open={dialog?.type === "link"}
        onClose={() => setDialog(null)}
        onSubmit={saveLink}
        title={m ? "Edit Product Supplier" : "Link Product to Supplier"}
        subtitle="Which supplier provides this product, and at what price."
      >
        <label>
          Product
          <select name="product_id" required defaultValue={m?.product_id}>
            {pList.map((p) => <option key={p.product_id} value={p.product_id}>{p.product_name}</option>)}
          </select>
        </label>
        <label>
          Supplier
          <select name="supplier_id" required defaultValue={m?.supplier_id}>
            {sList.map((s) => <option key={s.supplier_id} value={s.supplier_id}>{s.supplier_name}</option>)}
          </select>
        </label>
        <label>Supplier product code<input name="supplier_product_code" required maxLength="30" defaultValue={m?.supplier_product_code} placeholder="Supplier's product code" /></label>
        <label>Supply price<input name="supply_price" type="number" min="0" step="0.01" required defaultValue={m?.supply_price} /></label>
        <p className="form-error">{formError}</p>
        <button className="primary-btn full-btn" type="submit">Save</button>
      </Modal>
    </section>
  );
}

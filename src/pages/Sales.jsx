import { useState } from "react";
import { api, money } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useFetch } from "../components/hooks.js";

export default function Sales() {
  const { user } = useAuth();
  const isStaff = user.role === "Staff";
  const products = useFetch("/api/products", isStaff);
  const items = useFetch("/api/sales/items");
  const [cart, setCart] = useState({}); // product_id -> {quantity, unit_price}
  const [qty, setQty] = useState({}); // product_id -> typed quantity
  const [message, setMessage] = useState("");
  const [pageError, setPageError] = useState("");

  const list = products.data || [];
  const saleItems = items.data || [];
  const cartEntries = Object.entries(cart);
  const total = cartEntries.reduce((s, [, i]) => s + i.quantity * i.unit_price, 0);

  const addToCart = (p) => {
    const quantity = Number(qty[p.product_id] ?? 1);
    const have = cart[p.product_id]?.quantity || 0;
    if (!Number.isInteger(quantity) || quantity < 1 || have + quantity > p.stock_quantity)
      return setMessage("Enter a valid quantity that does not exceed available stock.");
    setCart({ ...cart, [p.product_id]: { quantity: have + quantity, unit_price: p.unit_price } });
    setMessage("");
  };

  const removeFromCart = (id) => {
    const next = { ...cart };
    delete next[id];
    setCart(next);
    setMessage("");
  };

  const checkout = async () => {
    try {
      const result = await api("POST", "/api/sales", {
        items: cartEntries.map(([product_id, i]) => ({ product_id: Number(product_id), quantity: i.quantity })),
      });
      setCart({});
      await Promise.all([products.reload(), items.reload()]);
      setMessage(`${result.reference} completed. Inventory has been reduced.`);
    } catch (err) {
      setMessage(err.message);
      const fresh = await api("GET", "/api/products").catch(() => null);
      if (fresh) {
        products.reload();
        const next = {};
        for (const [id, i] of cartEntries) {
          const p = fresh.find((x) => x.product_id === Number(id));
          if (p && p.status !== "Inactive" && i.quantity <= p.stock_quantity) next[id] = i;
        }
        setCart(next);
      }
    }
  };

  const guard = (fn) => async () => {
    try {
      setPageError("");
      await fn();
    } catch (e) {
      setPageError(e.message);
    }
  };

  const removeItem = (i) =>
    guard(async () => {
      if (!window.confirm(`Delete this item from sale #${i.sale_id} history? This will not change stock or sales totals.`)) return;
      await api("DELETE", `/api/sales/items/${i.sale_id}/${i.product_id}`);
      await items.reload();
    })();

  const clearItems = guard(async () => {
    if (!saleItems.length) return;
    if (!window.confirm(`Delete all ${saleItems.length} sale item records from history? This will not change stock or sales totals.`)) return;
    await api("DELETE", "/api/sales/items");
    await items.reload();
  });

  return (
    <section className="view">
      {(pageError || items.error || products.error) && <p className="form-error" role="alert">{pageError || items.error || products.error}</p>}
      {!isStaff && (
        <div className="section-toolbar">
          <div>
            <h2>Sale Items</h2>
            <p>Admins can view sale items; only staff can create sales.</p>
          </div>
        </div>
      )}
      {isStaff && (
        <div>
          <div className="section-toolbar">
            <div>
              <h2>Create a Sale</h2>
              <p>Add products to the cart, then complete checkout.</p>
            </div>
          </div>
          <div className="panel">
            <h3>Products</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Product</th><th>Unit Price</th><th>In Stock</th><th>Quantity</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {list.filter((p) => p.status !== "Inactive").length ? (
                    list.filter((p) => p.status !== "Inactive").map((p) => (
                      <tr key={p.product_id}>
                        <td>{p.product_name}</td>
                        <td>{money(p.unit_price)}</td>
                        <td>{p.stock_quantity}</td>
                        <td>
                          <input
                            className="cart-quantity"
                            type="number"
                            min="1"
                            max={p.stock_quantity}
                            value={qty[p.product_id] ?? 1}
                            onChange={(e) => setQty({ ...qty, [p.product_id]: e.target.value })}
                            aria-label={`Quantity of ${p.product_name}`}
                            disabled={p.stock_quantity === 0}
                          />
                        </td>
                        <td>
                          <button className="primary-btn add-to-cart-btn" type="button" disabled={p.stock_quantity === 0} onClick={() => addToCart(p)}>
                            Add to Cart
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="5">{products.data === null ? "Loading…" : "No products available."}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="panel">
            <div className="cart-heading"><h3>Cart</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Subtotal</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {cartEntries.length ? (
                    cartEntries.map(([id, i]) => (
                      <tr key={id}>
                        <td>{list.find((p) => p.product_id === Number(id))?.product_name || "Unknown"}</td>
                        <td>{i.quantity}</td>
                        <td>{money(i.unit_price)}</td>
                        <td>{money(i.quantity * i.unit_price)}</td>
                        <td><button className="delete-btn" type="button" onClick={() => removeFromCart(id)}>Remove</button></td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="5">Your cart is empty.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="cart-footer">
              <p className="form-error" role="status" aria-live="polite">{message}</p>
              <strong>Total: <span>{money(total)}</span></strong>
              <button className="primary-btn" type="button" disabled={!cartEntries.length} onClick={checkout}>Complete Sale</button>
            </div>
          </div>
        </div>
      )}
      <div className="panel sales-detail">
        <div className="cart-heading">
          <h3>Sale Items</h3>
          {isStaff && (
            <button className="delete-btn" type="button" disabled={!saleItems.length} onClick={clearItems}>Clear History</button>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sale ID</th><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Discount</th><th>Subtotal</th>
                {isStaff && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {saleItems.length ? (
                saleItems.map((i) => (
                  <tr key={`${i.sale_id}-${i.product_id}`}>
                    <td>#{i.sale_id}</td>
                    <td>{i.product_name}</td>
                    <td>{i.quantity}</td>
                    <td>{money(i.unit_price)}</td>
                    <td>{money(i.discount)}</td>
                    <td>{money(i.subtotal)}</td>
                    {isStaff && <td><button className="delete-btn" type="button" onClick={() => removeItem(i)}>Delete</button></td>}
                  </tr>
                ))
              ) : (
                <tr><td colSpan={isStaff ? 7 : 6}>{items.data === null ? "Loading…" : "No sales yet."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const LINKS = [
  { to: "/dashboard", icon: "▦", label: "Dashboard" },
  { to: "/products", icon: "□", label: "Products" },
  { to: "/movements", icon: "↕", label: "Inventory Movements" },
  { to: "/sales", icon: "₱", label: "Sales" },
  { to: "/suppliers", icon: "▤", label: "Suppliers" },
  { to: "/users", icon: "♙", label: "Users" },
];

export default function Layout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const links = user.role === "Staff" ? LINKS.filter((l) => l.to === "/sales") : LINKS;

  // The stylesheet opens the mobile sidebar through a class on <body>.
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.title = `${title} · VBizStock`;
  }, [title]);

  return (
    <>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">VB</span>
          <div>
            <strong>VBizStock</strong>
            <small>Sales &amp; Inventory Management</small>
          </div>
        </div>
        <nav aria-label="Main navigation">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <span>{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </nav>
        <button className="sidebar-close" type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)}>
          &times;
        </button>
      </aside>
      <button className="sidebar-backdrop" type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)} />
      <main className="main">
        <header className="topbar">
          <button
            className="menu-toggle"
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div>
            <p className="eyebrow">SMALL BUSINESS MANAGEMENT</p>
            {title === "Dashboard" && <h1>Dashboard</h1>}
          </div>
          <div className="user-chip">
            <div className="avatar">{`${user.first_name[0]}${user.last_name[0]}`.toUpperCase()}</div>
            <div>
              <strong>{`${user.first_name} ${user.last_name}`}</strong>
              <small>{user.role}</small>
            </div>
            <button
              className="logout-btn"
              type="button"
              onClick={async () => {
                await logout();
                navigate("/login", { replace: true });
              }}
            >
              Log out
            </button>
          </div>
        </header>
        {children}
      </main>
    </>
  );
}

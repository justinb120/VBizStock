import { useEffect, useState } from "react";
import { api } from "../api.js";
import Modal from "../components/Modal.jsx";
import { formData, useFetch } from "../components/hooks.js";

export default function Users() {
  const users = useFetch("/api/users");
  const [dialog, setDialog] = useState(null); // {user?}
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  useEffect(() => setFormError(""), [dialog]);

  const list = users.data || [];
  const u = dialog?.user;

  const save = async (e) => {
    const data = formData(e.currentTarget);
    try {
      if (u) await api("PUT", `/api/users/${u.user_id}`, data);
      else await api("POST", "/api/users", data);
      setDialog(null);
      await users.reload();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const remove = async (x) => {
    if (!window.confirm(`Delete ${x.first_name} ${x.last_name}'s account?`)) return;
    try {
      setPageError("");
      await api("DELETE", `/api/users/${x.user_id}`);
      await users.reload();
    } catch (err) {
      setPageError(/cannot be deleted/.test(err.message) ? "This user has recorded sales or stock movements and cannot be deleted. Set the account to Inactive instead." : err.message);
    }
  };

  return (
    <section className="view">
      {(pageError || users.error) && <p className="form-error" role="alert">{pageError || users.error}</p>}
      <div className="section-toolbar">
        <div>
          <h2>System Users</h2>
          <p>Registered accounts and assigned roles.</p>
        </div>
        <button className="primary-btn" type="button" onClick={() => setDialog({})}>Add User</button>
      </div>
      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Name</th><th>Username</th><th>Role</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.user_id}>
                  <td>{x.user_id}</td>
                  <td>{x.first_name} {x.last_name}</td>
                  <td>{x.username}</td>
                  <td>{x.role}</td>
                  <td><span className={`pill ${x.is_active ? "good" : "inactive"}`}>{x.is_active ? "Active" : "Inactive"}</span></td>
                  <td>
                    <button className="primary-btn update-btn" type="button" onClick={() => setDialog({ user: x })}>Edit</button>{" "}
                    <button className="delete-btn" type="button" onClick={() => remove(x)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal id="user-dialog" open={!!dialog} onClose={() => setDialog(null)} onSubmit={save} title={u ? "Edit user" : "Add user"} subtitle="IDs are generated automatically and cannot be changed.">
        <label>ID<input type="text" readOnly placeholder="Auto" value={u ? u.user_id : ""} /></label>
        <div className="form-row">
          <label>First name<input name="first_name" type="text" maxLength="50" required defaultValue={u?.first_name} /></label>
          <label>Last name<input name="last_name" type="text" maxLength="50" required defaultValue={u?.last_name} /></label>
        </div>
        <label>Username<input name="username" type="text" maxLength="50" autoComplete="username" required defaultValue={u?.username} /></label>
        <div className="form-row">
          <label>
            Role
            <select name="role" required defaultValue={u?.role || "Staff"}>
              <option value="Admin">Admin</option>
              <option value="Staff">Staff</option>
            </select>
          </label>
          <label>
            Status
            <select name="is_active" required defaultValue={u ? String(u.is_active) : "1"}>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </label>
        </div>
        <label>
          Password <span id="user-password-hint">{u ? "(leave blank to keep current)" : "(required, min. 8 characters)"}</span>
          <input name="password" type="password" autoComplete="new-password" required={!u} />
        </label>
        <label>
          Confirm password
          <input name="confirm_password" type="password" autoComplete="new-password" required={!u} />
        </label>
        <p className="form-error" role="alert">{formError}</p>
        <button className="primary-btn full-btn" type="submit">Save User</button>
      </Modal>
    </section>
  );
}

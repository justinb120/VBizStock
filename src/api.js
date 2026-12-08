// Shared fetch helper. The cookie set by /api/auth/login is sent automatically (same origin).
export async function api(method, url, body) {
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw new Error("Cannot reach the server. Please check your connection.");
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    /* no body (e.g. 204) */
  }
  if (!response.ok) {
    const err = new Error((data && data.error) || `Request failed (${response.status}).`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const money = (n) =>
  "₱" + Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

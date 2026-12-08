import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

// Loads a GET endpoint and exposes reload(); errors surface through `error`.
export function useFetch(url, enabled = true) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    try {
      setData(await api("GET", url));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [url]);
  useEffect(() => {
    if (enabled) reload();
  }, [enabled, reload]);
  return { data, error, setError, reload };
}

export const formData = (form) => Object.fromEntries(new FormData(form));

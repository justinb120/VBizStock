import { useEffect, useRef } from "react";

// Wraps the native <dialog> element used by the stylesheet. Content is a <form> (the CSS targets `dialog form`).
export default function Modal({ open, onClose, onSubmit, title, subtitle, id, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} id={id} onClose={onClose}>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit?.(e);
          }}
        >
          <div className="dialog-heading">
            <div>
              <h2>{title}</h2>
              {subtitle && <p>{subtitle}</p>}
            </div>
            <button type="button" className="close-btn" aria-label="Close dialog" onClick={onClose}>
              ×
            </button>
          </div>
          {children}
        </form>
      )}
    </dialog>
  );
}

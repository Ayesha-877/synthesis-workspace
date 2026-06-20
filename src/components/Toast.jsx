import { useState, useCallback, createContext, useContext } from "react";
import { AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts(t => t.filter(toast => toast.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(t => t.filter(toast => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div style={{
        position: "fixed", bottom: 20, right: 20, zIndex: 1000,
        display: "flex", flexDirection: "column", gap: 8, maxWidth: 360,
      }}>
        {toasts.map(toast => (
          <div key={toast.id} style={{
            display: "flex", alignItems: "flex-start", gap: 10,
            padding: "11px 14px", borderRadius: 10,
            background: toast.type === "error" ? "var(--danger-soft)" : "var(--accent-soft)",
            border: `1px solid ${toast.type === "error" ? "#F5C6C6" : "#C7D5FA"}`,
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
            animation: "toastIn 0.25s ease-out",
            fontSize: 13, color: toast.type === "error" ? "var(--danger)" : "var(--accent)",
            lineHeight: 1.4,
          }}>
            {toast.type === "error" ? <AlertCircle size={15} style={{ minWidth: 15, marginTop: 1 }} /> : <Info size={15} style={{ minWidth: 15, marginTop: 1 }} />}
            <div style={{ flex: 1 }}>{toast.message}</div>
            <button onClick={() => dismissToast(toast.id)} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "inherit", opacity: 0.6, padding: 0, display: "flex",
            }}>
              <X size={13} />
            </button>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

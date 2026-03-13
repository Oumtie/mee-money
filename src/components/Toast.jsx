import { useTheme } from "../context/ThemeContext";

export function Toast({ toast }) {
  const { theme } = useTheme();
  const borderColor = toast.kind === "income" ? theme.income : toast.kind === "expense" ? theme.expense : theme.accent;
  return (
    <div style={{
      position: "fixed", bottom: "2rem", right: "2rem",
      background: theme.surface2, border: `1px solid ${theme.border}`,
      borderLeft: `3px solid ${borderColor}`,
      borderRadius: 10, padding: "0.8rem 1.3rem",
      fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem",
      boxShadow: "0 4px 24px rgba(0,0,0,0.5)", zIndex: 9999, maxWidth: 300,
      transform: toast.visible ? "translateY(0)" : "translateY(80px)",
      opacity: toast.visible ? 1 : 0,
      transition: "all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
      pointerEvents: "none",
    }}>
      {toast.icon} {toast.msg}
    </div>
  );
}

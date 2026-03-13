import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { THEMES, THEME_ORDER } from "../constants/themes";

export function ThemeSwitcher() {
  const { theme, themeId, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen((p) => !p)}
        title="เปลี่ยนธีม"
        style={{
          display: "flex", alignItems: "center", gap: "0.45rem",
          background: theme.surface2,
          border: `1px solid ${theme.border}`,
          borderRadius: 20,
          padding: "0.4rem 0.85rem",
          cursor: "pointer",
          color: theme.text2,
          fontSize: "0.8rem",
          fontFamily: "'Noto Sans Thai','Segoe UI',sans-serif",
          transition: "border-color 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = theme.accent)}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = theme.border)}
      >
        <span style={{ fontSize: "1rem" }}>{THEMES[themeId].icon}</span>
        <span>{THEMES[themeId].label}</span>
        <span style={{ fontSize: "0.65rem", opacity: 0.6 }}>▾</span>
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            style={{ position: "fixed", inset: 0, zIndex: 199 }}
            onClick={() => setOpen(false)}
          />

          <div style={{
            position: "absolute", top: "calc(100% + 8px)", right: 0,
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
            zIndex: 200,
            minWidth: 160,
          }}>
            <div style={{ padding: "0.5rem 0.9rem 0.4rem", fontSize: "0.7rem", color: theme.text3, textTransform: "uppercase", letterSpacing: "0.08em", borderBottom: `1px solid ${theme.border}` }}>
              เลือกธีม
            </div>

            {THEME_ORDER.map((id) => {
              const t   = THEMES[id];
              const active = id === themeId;
              return (
                <button
                  key={id}
                  onClick={() => { setTheme(id); setOpen(false); }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "0.7rem",
                    padding: "0.65rem 1rem",
                    background: active ? `${theme.accent}18` : "transparent",
                    border: "none", cursor: "pointer",
                    fontFamily: "'Noto Sans Thai','Segoe UI',sans-serif",
                    fontSize: "0.85rem",
                    color: active ? theme.accent : theme.text,
                    transition: "background 0.15s",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = theme.surface2; }}
                  onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                >
                  {/* Color preview dots */}
                  <div style={{ display: "flex", gap: 3, flexShrink: 0 }}>
                    {[t.accent, t.income, t.expense].map((c, i) => (
                      <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
                    ))}
                  </div>
                  <span style={{ fontSize: "0.95rem" }}>{t.icon}</span>
                  <span>{t.label}</span>
                  {active && <span style={{ marginLeft: "auto", fontSize: "0.8rem" }}>✓</span>}
                </button>
              );
            })}

            {/* Preview strip */}
            <div style={{ display: "flex", height: 4, marginTop: 2 }}>
              {THEME_ORDER.map((id) => (
                <div key={id} style={{ flex: 1, background: THEMES[id].accent, opacity: id === themeId ? 1 : 0.3, transition: "opacity 0.2s" }} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

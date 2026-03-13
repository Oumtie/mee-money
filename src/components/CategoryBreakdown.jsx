import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import { CAT_EMOJI, CAT_COLORS } from "../constants";
import { fmt } from "../utils";

export function CategoryBreakdown({ transactions }) {
  const { theme } = useTheme();
  const cats = useMemo(() => {
    const totals = {};
    transactions.filter(t=>t.type==="expense").forEach(t=>{ totals[t.cat]=(totals[t.cat]||0)+t.amount; });
    return Object.entries(totals).sort((a,b)=>b[1]-a[1]);
  }, [transactions]);
  const max = cats[0]?.[1] || 1;

  return (
    <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 12, overflow: "hidden" }}>
      <div style={{ padding: "1rem 1.4rem", borderBottom: `1px solid ${theme.border}`, fontSize: "0.88rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem", color: theme.text }}>
        <span style={{ color: theme.accent }}>🏷</span> รายจ่ายตามหมวดหมู่
      </div>
      <div style={{ padding: "1.4rem" }}>
        {cats.length === 0
          ? <div style={{ color: theme.text3, fontSize: "0.85rem", textAlign: "center", padding: "0.5rem" }}>ยังไม่มีรายจ่าย</div>
          : <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {cats.map(([cat, amt], i) => (
                <div key={cat} style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: CAT_COLORS[i%CAT_COLORS.length], flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: "0.82rem", color: theme.text2 }}>{CAT_EMOJI[cat]||""} {cat}</div>
                  <div style={{ flex: 2, height: 6, background: theme.surface2, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 3, background: CAT_COLORS[i%CAT_COLORS.length], width: `${(amt/max)*100}%`, transition: "width 0.5s" }} />
                  </div>
                  <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "0.75rem", color: theme.text2, minWidth: 90, textAlign: "right" }}>{fmt(amt)}</div>
                </div>
              ))}
            </div>
        }
      </div>
    </div>
  );
}

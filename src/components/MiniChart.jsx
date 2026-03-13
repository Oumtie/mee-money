import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import { MONTH_TH } from "../constants";
import { fmt } from "../utils";

export function MiniChart({ transactions, currentMonth }) {
  const { theme } = useTheme();
  const months = useMemo(() =>
    Array.from({ length: 6 }, (_, i) => {
      const d = new Date(currentMonth); d.setMonth(d.getMonth() - 5 + i);
      const y = d.getFullYear(), m = d.getMonth();
      const data = transactions.filter(t => { const td = new Date(t.date); return td.getFullYear()===y && td.getMonth()===m; });
      return { label: MONTH_TH[m], inc: data.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0), exp: data.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0) };
    }),
  [transactions, currentMonth]);
  const max = Math.max(...months.flatMap(m=>[m.inc,m.exp]),1);

  return (
    <div style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 12, overflow: "hidden" }}>
      <div style={{ padding: "1rem 1.4rem", borderBottom: `1px solid ${theme.border}`, fontSize: "0.88rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem", color: theme.text }}>
        <span style={{ color: theme.accent }}>📊</span> ภาพรวม 6 เดือน
      </div>
      <div style={{ padding: "1.4rem" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 90, marginBottom: 6 }}>
          {months.map((m, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, height: "100%", justifyContent: "flex-end" }}>
              <div title={`รายรับ ${fmt(m.inc)}`}  style={{ width: "100%", background: theme.income,  opacity: 0.8, borderRadius: "4px 4px 0 0", minHeight: 4, height: `${(m.inc/max)*84}px`, transition: "height 0.5s" }} />
              <div title={`รายจ่าย ${fmt(m.exp)}`} style={{ width: "100%", background: theme.expense, opacity: 0.8, borderRadius: "4px 4px 0 0", minHeight: 4, height: `${(m.exp/max)*84}px`, transition: "height 0.5s" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {months.map((m, i) => <div key={i} style={{ flex: 1, textAlign: "center", fontFamily: "'DM Mono',monospace", fontSize: "0.62rem", color: theme.text3 }}>{m.label}</div>)}
        </div>
        <div style={{ display: "flex", gap: "1.2rem", marginTop: "0.8rem" }}>
          {[[theme.income,"รายรับ"],[theme.expense,"รายจ่าย"]].map(([c,l]) => (
            <span key={l} style={{ fontSize: "0.72rem", color: c, display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ display: "inline-block", width: 8, height: 8, background: c, borderRadius: 2 }} />{l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useTheme } from "../context/ThemeContext";
import { fmt } from "../utils";

export function SummaryCards({ income, expense, balance, monthTxns }) {
  const { theme } = useTheme();
  const cards = [
    { label: "💼 ยอดคงเหลือ", amt: balance, color: balance >= 0 ? theme.text : theme.expense, accent: theme.accent, sub: "เดือนนี้" },
    { label: "↑ รายรับ",      amt: income,  color: theme.income,  accent: theme.income,  sub: `${monthTxns.filter(t=>t.type==="income").length} รายการ` },
    { label: "↓ รายจ่าย",     amt: expense, color: theme.expense, accent: theme.expense, sub: `${monthTxns.filter(t=>t.type==="expense").length} รายการ` },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
      {cards.map(card => (
        <div key={card.label}
          style={{ background: theme.surface, border: `1px solid ${theme.border}`, borderRadius: 12, padding: "1.4rem", borderTop: `3px solid ${card.accent}`, transition: "transform 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseLeave={e => e.currentTarget.style.transform = "none"}
        >
          <div style={{ fontSize: "0.75rem", color: theme.text2, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.4rem" }}>{card.label}</div>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: "1.7rem", fontWeight: 500, color: card.color, letterSpacing: "-0.02em" }}>{fmt(card.amt)}</div>
          <div style={{ fontSize: "0.75rem", color: theme.text3, fontFamily: "'DM Mono',monospace", marginTop: "0.3rem" }}>{card.sub}</div>
        </div>
      ))}
    </div>
  );
}

import { useState, useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import { CAT_EMOJI, MONTH_TH } from "../constants";
import { fmt } from "../utils";

function TxnItem({ txn, onDelete }) {
  const { theme } = useTheme();
  const [hovered, setHovered] = useState(false);
  const d = new Date(txn.date);
  const dateStr = `${d.getDate()} ${MONTH_TH[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
  return (
    <div
      style={{ display:"flex", alignItems:"center", gap:"0.9rem", padding:"0.9rem 1.4rem", borderBottom:`1px solid ${theme.border}`, background: hovered ? theme.surface2 : "transparent", transition:"background 0.15s" }}
      onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
    >
      <div style={{ width:38, height:38, borderRadius:10, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem", background: txn.type==="income" ? `${theme.income}20` : `${theme.expense}20` }}>
        {CAT_EMOJI[txn.cat]||"•"}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:"0.88rem", fontWeight:500, marginBottom:"0.15rem", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", color: theme.text }}>{txn.desc}</div>
        <div style={{ fontSize:"0.72rem", color:theme.text3, fontFamily:"'DM Mono',monospace", display:"flex", gap:"0.4rem", flexWrap:"wrap" }}>
          <span>{dateStr}</span>
          <span style={{ background:theme.surface2, padding:"0.1rem 0.4rem", borderRadius:4, border:`1px solid ${theme.border}` }}>{txn.cat}</span>
        </div>
      </div>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.92rem", fontWeight:500, flexShrink:0, color: txn.type==="income" ? theme.income : theme.expense }}>
        {txn.type==="income"?"+":"−"}{fmt(txn.amount).replace("฿","")}
      </div>
      <button onClick={()=>onDelete(txn.id)}
        style={{ background:"none", border:"none", color: hovered ? theme.expense : theme.text3, cursor:"pointer", padding:"0.3rem", borderRadius:6, fontSize:"0.85rem", transition:"color 0.2s", opacity: hovered?1:0 }}>✕</button>
    </div>
  );
}

export function TransactionList({ transactions, onDelete }) {
  const { theme } = useTheme();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let data = [...transactions];
    if (filter !== "all") data = data.filter(t=>t.type===filter);
    if (search) data = data.filter(t=>t.desc.toLowerCase().includes(search.toLowerCase())||t.cat.includes(search));
    return data.sort((a,b)=>new Date(b.date)-new Date(a.date));
  }, [transactions, filter, search]);

  return (
    <div style={{ background:theme.surface, border:`1px solid ${theme.border}`, borderRadius:12, overflow:"hidden" }}>
      <div style={{ padding:"1rem 1.4rem", borderBottom:`1px solid ${theme.border}`, fontSize:"0.88rem", fontWeight:600, display:"flex", alignItems:"center", justifyContent:"space-between", color:theme.text }}>
        <span style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}><span style={{ color:theme.accent }}>📋</span> รายการทั้งหมด</span>
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.73rem", color:theme.text3 }}>{filtered.length} รายการ</span>
      </div>
      <div style={{ padding:"0.9rem 1.4rem", borderBottom:`1px solid ${theme.border}`, display:"flex", gap:"0.6rem", alignItems:"center" }}>
        <input
          style={{ flex:1, background:theme.surface2, border:`1px solid ${theme.border}`, borderRadius:8, padding:"0.5rem 0.9rem", color:theme.text, fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.85rem", outline:"none" }}
          placeholder="ค้นหารายการ..." value={search} onChange={e=>setSearch(e.target.value)}
        />
        {["all","income","expense"].map(f => (
          <button key={f} onClick={()=>setFilter(f)}
            style={{ padding:"0.4rem 0.9rem", background: filter===f ? `${theme.accent}25` : theme.surface2, border:`1px solid ${filter===f ? theme.accent : theme.border}`, borderRadius:8, color: filter===f ? theme.accent : theme.text2, fontSize:"0.8rem", cursor:"pointer", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", transition:"all 0.2s" }}>
            {f==="all"?"ทั้งหมด":f==="income"?"รายรับ":"รายจ่าย"}
          </button>
        ))}
      </div>
      <div style={{ maxHeight:400, overflowY:"auto" }}>
        {filtered.length===0
          ? <div style={{ padding:"2.5rem", textAlign:"center", color:theme.text3 }}><div style={{ fontSize:"2.5rem", marginBottom:"0.6rem" }}>🔍</div>ยังไม่มีรายการ</div>
          : filtered.map(t=><TxnItem key={t.id} txn={t} onDelete={onDelete}/>)
        }
      </div>
    </div>
  );
}

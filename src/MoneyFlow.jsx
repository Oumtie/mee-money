import { useState, useEffect, useMemo, useCallback } from "react";

// ── CONSTANTS ──────────────────────────────────────────────────────────────
const STORAGE_KEY = "moneyflow_react_v1";

const CATEGORIES = {
  income:  ["เงินเดือน","ธุรกิจ","ลงทุน","ของขวัญ","อื่นๆ (รายรับ)"],
  expense: ["อาหาร & เครื่องดื่ม","ที่พัก","เดินทาง","ช้อปปิ้ง","สุขภาพ","บันเทิง","การศึกษา","ค่าสาธารณูปโภค","อื่นๆ (รายจ่าย)"],
};

const CAT_EMOJI = {
  "เงินเดือน":"💰","ธุรกิจ":"🏢","ลงทุน":"📈","ของขวัญ":"🎁","อื่นๆ (รายรับ)":"💵",
  "อาหาร & เครื่องดื่ม":"🍜","ที่พัก":"🏠","เดินทาง":"🚗","ช้อปปิ้ง":"🛍","สุขภาพ":"💊",
  "บันเทิง":"🎮","การศึกษา":"📚","ค่าสาธารณูปโภค":"💡","อื่นๆ (รายจ่าย)":"📦",
};

const CAT_COLORS = ["#6366f1","#f59e0b","#ec4899","#14b8a6","#8b5cf6","#f97316","#06b6d4","#84cc16","#ef4444"];

const MONTH_TH = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];

function fmt(n) {
  return "฿" + Number(n).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toDateKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}`;
}

// ── STYLES ─────────────────────────────────────────────────────────────────
const S = {
  app: {
    fontFamily: "'Noto Sans Thai', 'Segoe UI', sans-serif",
    background: "#0f1117",
    color: "#e8eaf0",
    minHeight: "100vh",
    paddingBottom: "3rem",
  },
  header: {
    background: "rgba(24,28,39,0.9)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid #2a3048",
    padding: "1rem 2rem",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    position: "sticky", top: 0, zIndex: 100,
  },
  logo: { display:"flex", alignItems:"center", gap:"0.6rem", fontSize:"1.2rem", fontWeight:700 },
  logoDot: { width:10, height:10, borderRadius:"50%", background:"#6366f1" },
  container: { maxWidth:1100, margin:"0 auto", padding:"1.5rem 2rem" },
  summaryGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1rem", marginBottom:"1.5rem" },
  summaryCard: (accent) => ({
    background:"#181c27", border:"1px solid #2a3048", borderRadius:12,
    padding:"1.4rem", position:"relative", overflow:"hidden",
    borderTop:`3px solid ${accent}`,
    transition:"transform 0.2s",
  }),
  cardLabel: { fontSize:"0.75rem", color:"#7c8099", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"0.4rem" },
  cardAmt: (color) => ({ fontFamily:"'DM Mono',monospace", fontSize:"1.7rem", fontWeight:500, color, letterSpacing:"-0.02em" }),
  cardSub: { fontSize:"0.75rem", color:"#4a5068", fontFamily:"'DM Mono',monospace", marginTop:"0.3rem" },
  contentGrid: { display:"grid", gridTemplateColumns:"360px 1fr", gap:"1.5rem", alignItems:"start" },
  panel: { background:"#181c27", border:"1px solid #2a3048", borderRadius:12, overflow:"hidden" },
  panelHeader: {
    padding:"1rem 1.4rem", borderBottom:"1px solid #2a3048",
    fontSize:"0.88rem", fontWeight:600,
    display:"flex", alignItems:"center", gap:"0.5rem",
  },
  formBody: { padding:"1.4rem", display:"flex", flexDirection:"column", gap:"0.9rem" },
  typeToggle: { display:"grid", gridTemplateColumns:"1fr 1fr", background:"#1e2333", borderRadius:8, padding:4, gap:4 },
  typeBtn: (active, type) => ({
    padding:"0.6rem", border:"none", borderRadius:6,
    fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.85rem", fontWeight:600,
    cursor:"pointer", transition:"all 0.2s",
    background: active ? (type==="income" ? "rgba(34,197,94,0.15)" : "rgba(244,63,94,0.15)") : "transparent",
    color: active ? (type==="income" ? "#22c55e" : "#f43f5e") : "#7c8099",
  }),
  fieldWrap: { display:"flex", flexDirection:"column", gap:"0.35rem" },
  label: { fontSize:"0.73rem", color:"#7c8099", textTransform:"uppercase", letterSpacing:"0.07em" },
  input: {
    background:"#1e2333", border:"1px solid #2a3048", borderRadius:8,
    padding:"0.7rem 1rem", color:"#e8eaf0",
    fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.9rem",
    outline:"none", width:"100%", transition:"border-color 0.2s",
  },
  select: {
    background:"#1e2333", border:"1px solid #2a3048", borderRadius:8,
    padding:"0.7rem 1rem", color:"#e8eaf0",
    fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.9rem",
    outline:"none", width:"100%", cursor:"pointer",
  },
  submitBtn: {
    width:"100%", padding:"0.85rem", border:"none", borderRadius:8,
    background:"#6366f1", color:"white",
    fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.92rem", fontWeight:600,
    cursor:"pointer", transition:"all 0.2s",
    display:"flex", alignItems:"center", justifyContent:"center", gap:"0.4rem",
  },
  rightPanel: { display:"flex", flexDirection:"column", gap:"1.2rem" },
  txnItem: {
    display:"flex", alignItems:"center", gap:"0.9rem",
    padding:"0.9rem 1.4rem", borderBottom:"1px solid #2a3048",
    transition:"background 0.15s", cursor:"default",
  },
  txnIcon: (type) => ({
    width:38, height:38, borderRadius:10, flexShrink:0,
    display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem",
    background: type==="income" ? "rgba(34,197,94,0.12)" : "rgba(244,63,94,0.12)",
  }),
  txnName: { fontSize:"0.88rem", fontWeight:500, marginBottom:"0.15rem", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" },
  txnMeta: { fontSize:"0.72rem", color:"#4a5068", fontFamily:"'DM Mono',monospace", display:"flex", gap:"0.4rem", flexWrap:"wrap" },
  txnCatBadge: { background:"#1e2333", padding:"0.1rem 0.4rem", borderRadius:4, border:"1px solid #2a3048" },
  txnAmt: (type) => ({ fontFamily:"'DM Mono',monospace", fontSize:"0.92rem", fontWeight:500, flexShrink:0, color: type==="income"?"#22c55e":"#f43f5e" }),
  delBtn: {
    background:"none", border:"none", color:"#4a5068", cursor:"pointer",
    padding:"0.3rem", borderRadius:6, fontSize:"0.85rem", transition:"all 0.2s", opacity:0,
  },
  searchInput: {
    flex:1, background:"#1e2333", border:"1px solid #2a3048", borderRadius:8,
    padding:"0.5rem 0.9rem", color:"#e8eaf0",
    fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.85rem", outline:"none",
  },
  filterBtn: (active) => ({
    padding:"0.4rem 0.9rem", background: active ? "rgba(99,102,241,0.15)" : "#1e2333",
    border: active ? "1px solid #6366f1" : "1px solid #2a3048",
    borderRadius:8, color: active ? "#6366f1" : "#7c8099",
    fontSize:"0.8rem", cursor:"pointer", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif",
    transition:"all 0.2s",
  }),
  monthNav: { display:"flex", alignItems:"center", gap:"0.8rem" },
  monthBtn: {
    background:"none", border:"1px solid #2a3048", color:"#7c8099",
    padding:"0.3rem 0.6rem", borderRadius:6, cursor:"pointer", fontSize:"0.9rem", transition:"all 0.2s",
  },
  monthLabel: {
    fontFamily:"'DM Mono',monospace", fontSize:"0.8rem", color:"#7c8099",
    background:"#1e2333", padding:"0.35rem 1rem", borderRadius:20, border:"1px solid #2a3048",
  },
};

// ── TOAST COMPONENT ────────────────────────────────────────────────────────
function Toast({ toast }) {
  return (
    <div style={{
      position:"fixed", bottom:"2rem", right:"2rem",
      background:"#1e2333", border:`1px solid #2a3048`,
      borderLeft: `3px solid ${toast.type==="income"?"#22c55e":"#f43f5e"}`,
      borderRadius:10, padding:"0.8rem 1.2rem",
      fontSize:"0.85rem", display:"flex", alignItems:"center", gap:"0.5rem",
      boxShadow:"0 4px 24px rgba(0,0,0,0.4)",
      zIndex:200, maxWidth:280,
      transform: toast.visible ? "translateY(0)" : "translateY(80px)",
      opacity: toast.visible ? 1 : 0,
      transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
    }}>
      {toast.type==="income" ? "✅" : "🗑️"} {toast.msg}
    </div>
  );
}

// ── CHART ──────────────────────────────────────────────────────────────────
function MiniChart({ transactions, currentMonth }) {
  const months = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(currentMonth);
      d.setMonth(d.getMonth() - 5 + i);
      const y = d.getFullYear(), m = d.getMonth();
      const data = transactions.filter(t => {
        const td = new Date(t.date);
        return td.getFullYear() === y && td.getMonth() === m;
      });
      const inc = data.filter(t => t.type==="income").reduce((s,t) => s+t.amount, 0);
      const exp = data.filter(t => t.type==="expense").reduce((s,t) => s+t.amount, 0);
      return { label: MONTH_TH[m], inc, exp };
    });
  }, [transactions, currentMonth]);

  const maxVal = Math.max(...months.map(m => Math.max(m.inc, m.exp)), 1);

  return (
    <div style={S.panel}>
      <div style={S.panelHeader}><span style={{color:"#6366f1"}}>📊</span> ภาพรวม 6 เดือน</div>
      <div style={{padding:"1.4rem"}}>
        <div style={{display:"flex", alignItems:"flex-end", gap:6, height:100, marginBottom:6}}>
          {months.map((m, i) => (
            <div key={i} style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, height:"100%", justifyContent:"flex-end"}}>
              <div title={`รายรับ ${fmt(m.inc)}`} style={{width:"100%", background:"#22c55e", opacity:0.85, borderRadius:"4px 4px 0 0", minHeight:4, height:`${(m.inc/maxVal*90)}px`, transition:"height 0.5s"}} />
              <div title={`รายจ่าย ${fmt(m.exp)}`} style={{width:"100%", background:"#f43f5e", opacity:0.85, borderRadius:"4px 4px 0 0", minHeight:4, height:`${(m.exp/maxVal*90)}px`, transition:"height 0.5s"}} />
            </div>
          ))}
        </div>
        <div style={{display:"flex", gap:6}}>
          {months.map((m, i) => (
            <div key={i} style={{flex:1, textAlign:"center", fontFamily:"'DM Mono',monospace", fontSize:"0.62rem", color:"#4a5068"}}>{m.label}</div>
          ))}
        </div>
        <div style={{display:"flex", gap:"1.2rem", marginTop:"0.8rem"}}>
          {[["#22c55e","รายรับ"],["#f43f5e","รายจ่าย"]].map(([c,l]) => (
            <span key={l} style={{fontSize:"0.72rem", color:c, display:"flex", alignItems:"center", gap:4}}>
              <span style={{display:"inline-block", width:8, height:8, background:c, borderRadius:2}} />{l}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── CATEGORY BREAKDOWN ─────────────────────────────────────────────────────
function CategoryBreakdown({ transactions }) {
  const cats = useMemo(() => {
    const totals = {};
    transactions.filter(t => t.type==="expense").forEach(t => {
      totals[t.cat] = (totals[t.cat] || 0) + t.amount;
    });
    return Object.entries(totals).sort((a,b) => b[1]-a[1]);
  }, [transactions]);

  const max = cats[0]?.[1] || 1;

  return (
    <div style={S.panel}>
      <div style={S.panelHeader}><span style={{color:"#6366f1"}}>🏷</span> รายจ่ายตามหมวดหมู่</div>
      <div style={{padding:"1.4rem"}}>
        {cats.length === 0
          ? <div style={{color:"#4a5068", fontSize:"0.85rem", textAlign:"center", padding:"1rem"}}>ยังไม่มีรายจ่าย</div>
          : <div style={{display:"flex", flexDirection:"column", gap:"0.6rem"}}>
              {cats.map(([cat, amt], i) => (
                <div key={cat} style={{display:"flex", alignItems:"center", gap:"0.7rem"}}>
                  <div style={{width:8, height:8, borderRadius:"50%", background:CAT_COLORS[i%CAT_COLORS.length], flexShrink:0}} />
                  <div style={{flex:1, fontSize:"0.82rem", color:"#7c8099"}}>{CAT_EMOJI[cat]||""} {cat}</div>
                  <div style={{flex:2, height:6, background:"#1e2333", borderRadius:3, overflow:"hidden"}}>
                    <div style={{height:"100%", borderRadius:3, background:CAT_COLORS[i%CAT_COLORS.length], width:`${(amt/max*100)}%`, transition:"width 0.5s"}} />
                  </div>
                  <div style={{fontFamily:"'DM Mono',monospace", fontSize:"0.75rem", color:"#7c8099", minWidth:80, textAlign:"right"}}>{fmt(amt)}</div>
                </div>
              ))}
            </div>
        }
      </div>
    </div>
  );
}

// ── TRANSACTION ITEM ───────────────────────────────────────────────────────
function TxnItem({ txn, onDelete }) {
  const [hovered, setHovered] = useState(false);
  const d = new Date(txn.date);
  const dateStr = `${d.getDate()} ${MONTH_TH[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
  const sign = txn.type === "income" ? "+" : "−";

  return (
    <div
      style={{...S.txnItem, background: hovered ? "#1e2333" : "transparent"}}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={S.txnIcon(txn.type)}>{CAT_EMOJI[txn.cat] || "•"}</div>
      <div style={{flex:1, minWidth:0}}>
        <div style={S.txnName}>{txn.desc}</div>
        <div style={S.txnMeta}>
          <span>{dateStr}</span>
          <span style={S.txnCatBadge}>{txn.cat}</span>
        </div>
      </div>
      <div style={S.txnAmt(txn.type)}>{sign}{fmt(txn.amount).replace("฿","")}</div>
      <button
        style={{...S.delBtn, opacity: hovered ? 1 : 0}}
        onClick={() => onDelete(txn.id)}
        title="ลบ"
        onMouseEnter={e => { e.currentTarget.style.background="rgba(244,63,94,0.12)"; e.currentTarget.style.color="#f43f5e"; }}
        onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="#4a5068"; }}
      >✕</button>
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function MoneyFlow() {
  const [transactions, setTransactions] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  });
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date(); d.setDate(1); return d;
  });
  const [type, setType] = useState("income");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES.income[0]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState({ visible: false, type: "income", msg: "" });
  const [errors, setErrors] = useState({});

  // Persist
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  // Reset category when type changes
  useEffect(() => {
    setCategory(CATEGORIES[type][0]);
  }, [type]);

  const showToast = (t, msg) => {
    setToast({ visible: true, type: t, msg });
    setTimeout(() => setToast(p => ({...p, visible: false})), 2800);
  };

  // Month filtered data
  const monthTxns = useMemo(() => {
    const y = currentMonth.getFullYear(), m = currentMonth.getMonth();
    return transactions.filter(t => {
      const td = new Date(t.date);
      return td.getFullYear() === y && td.getMonth() === m;
    });
  }, [transactions, currentMonth]);

  const income  = useMemo(() => monthTxns.filter(t => t.type==="income").reduce((s,t) => s+t.amount, 0), [monthTxns]);
  const expense = useMemo(() => monthTxns.filter(t => t.type==="expense").reduce((s,t) => s+t.amount, 0), [monthTxns]);
  const balance = income - expense;

  const filteredTxns = useMemo(() => {
    let data = [...monthTxns];
    if (filter !== "all") data = data.filter(t => t.type === filter);
    if (search) data = data.filter(t => t.desc.toLowerCase().includes(search.toLowerCase()) || t.cat.includes(search));
    return data.sort((a,b) => new Date(b.date) - new Date(a.date));
  }, [monthTxns, filter, search]);

  const addTransaction = useCallback(() => {
    const errs = {};
    if (!desc.trim()) errs.desc = true;
    if (!amount || parseFloat(amount) <= 0) errs.amount = true;
    if (!date) errs.date = true;
    if (Object.keys(errs).length) { setErrors(errs); setTimeout(()=>setErrors({}),1500); return; }

    const txn = { id: Date.now(), type, desc: desc.trim(), amount: parseFloat(amount), cat: category, date };
    setTransactions(prev => [txn, ...prev]);
    setDesc(""); setAmount(""); setDate(new Date().toISOString().split("T")[0]);
    showToast(type, `บันทึก${type==="income"?"รายรับ":"รายจ่าย"}: ${desc.trim()}`);
  }, [desc, amount, date, type, category]);

  const deleteTransaction = useCallback((id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    showToast("expense", "ลบรายการแล้ว");
  }, []);

  const changeMonth = (dir) => {
    setCurrentMonth(prev => {
      const d = new Date(prev); d.setMonth(d.getMonth() + dir); return d;
    });
  };

  const monthLabel = `${MONTH_TH[currentMonth.getMonth()]} ${currentMonth.getFullYear() + 543}`;

  return (
    <div style={S.app}>
      {/* HEADER */}
      <header style={S.header}>
        <div style={S.logo}>
          <div style={S.logoDot} />
          MoneyFlow
        </div>
        <div style={S.monthNav}>
          <button style={S.monthBtn} onClick={() => changeMonth(-1)}>‹</button>
          <span style={S.monthLabel}>{monthLabel}</span>
          <button style={S.monthBtn} onClick={() => changeMonth(1)}>›</button>
        </div>
      </header>

      <div style={S.container}>
        {/* SUMMARY */}
        <div style={S.summaryGrid}>
          {[
            { label:"💼 ยอดคงเหลือ", amt:balance, color: balance>=0?"#e8eaf0":"#f43f5e", accent:"#6366f1", sub:"เดือนนี้" },
            { label:"↑ รายรับ", amt:income, color:"#22c55e", accent:"#22c55e", sub:`${monthTxns.filter(t=>t.type==="income").length} รายการ` },
            { label:"↓ รายจ่าย", amt:expense, color:"#f43f5e", accent:"#f43f5e", sub:`${monthTxns.filter(t=>t.type==="expense").length} รายการ` },
          ].map(card => (
            <div key={card.label} style={S.summaryCard(card.accent)}>
              <div style={S.cardLabel}>{card.label}</div>
              <div style={S.cardAmt(card.color)}>{fmt(card.amt)}</div>
              <div style={S.cardSub}>{card.sub}</div>
            </div>
          ))}
        </div>

        <div style={S.contentGrid}>
          {/* FORM */}
          <div style={{...S.panel, position:"sticky", top:72}}>
            <div style={S.panelHeader}><span style={{color:"#6366f1"}}>＋</span> เพิ่มรายการใหม่</div>
            <div style={S.formBody}>
              {/* Type Toggle */}
              <div style={S.typeToggle}>
                {["income","expense"].map(t => (
                  <button key={t} style={S.typeBtn(type===t,t)} onClick={() => setType(t)}>
                    {t==="income" ? "+ รายรับ" : "− รายจ่าย"}
                  </button>
                ))}
              </div>

              {/* Description */}
              <div style={S.fieldWrap}>
                <label style={S.label}>รายละเอียด</label>
                <input
                  style={{...S.input, borderColor: errors.desc ? "#f43f5e" : "#2a3048"}}
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  placeholder="เช่น ค่าเงินเดือน, ค่าอาหาร..."
                  onKeyDown={e => e.key==="Enter" && addTransaction()}
                  maxLength={60}
                />
              </div>

              {/* Amount */}
              <div style={S.fieldWrap}>
                <label style={S.label}>จำนวนเงิน (บาท)</label>
                <div style={{position:"relative"}}>
                  <span style={{position:"absolute", left:"1rem", top:"50%", transform:"translateY(-50%)", color:"#7c8099", fontFamily:"'DM Mono',monospace", fontSize:"0.9rem"}}>฿</span>
                  <input
                    style={{...S.input, paddingLeft:"2.2rem", borderColor: errors.amount ? "#f43f5e" : "#2a3048", fontFamily:"'DM Mono',monospace"}}
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    onKeyDown={e => e.key==="Enter" && addTransaction()}
                  />
                </div>
              </div>

              {/* Category */}
              <div style={S.fieldWrap}>
                <label style={S.label}>หมวดหมู่</label>
                <select style={S.select} value={category} onChange={e => setCategory(e.target.value)}>
                  {CATEGORIES[type].map(c => (
                    <option key={c} value={c}>{CAT_EMOJI[c]||"•"} {c}</option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div style={S.fieldWrap}>
                <label style={S.label}>วันที่</label>
                <input
                  style={{...S.input, borderColor: errors.date ? "#f43f5e" : "#2a3048"}}
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </div>

              <button
                style={S.submitBtn}
                onClick={addTransaction}
                onMouseEnter={e => { e.currentTarget.style.background="#4f52d9"; e.currentTarget.style.transform="translateY(-1px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background="#6366f1"; e.currentTarget.style.transform="none"; }}
              >
                ＋ บันทึกรายการ
              </button>
            </div>
          </div>

          {/* RIGHT */}
          <div style={S.rightPanel}>
            <MiniChart transactions={transactions} currentMonth={currentMonth} />
            <CategoryBreakdown transactions={monthTxns} />

            {/* Transactions */}
            <div style={S.panel}>
              <div style={{...S.panelHeader, justifyContent:"space-between"}}>
                <span style={{display:"flex", alignItems:"center", gap:"0.5rem"}}>
                  <span style={{color:"#6366f1"}}>📋</span> รายการทั้งหมด
                </span>
                <span style={{fontFamily:"'DM Mono',monospace", fontSize:"0.73rem", color:"#4a5068"}}>{filteredTxns.length} รายการ</span>
              </div>

              {/* Toolbar */}
              <div style={{padding:"0.9rem 1.4rem", borderBottom:"1px solid #2a3048", display:"flex", gap:"0.6rem", alignItems:"center"}}>
                <input
                  style={S.searchInput}
                  placeholder="ค้นหารายการ..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {["all","income","expense"].map(f => (
                  <button key={f} style={S.filterBtn(filter===f)} onClick={() => setFilter(f)}>
                    {f==="all"?"ทั้งหมด":f==="income"?"รายรับ":"รายจ่าย"}
                  </button>
                ))}
              </div>

              {/* List */}
              <div style={{maxHeight:400, overflowY:"auto"}}>
                {filteredTxns.length === 0
                  ? <div style={{padding:"2.5rem", textAlign:"center", color:"#4a5068"}}>
                      <div style={{fontSize:"2.5rem", marginBottom:"0.6rem"}}>🔍</div>
                      ยังไม่มีรายการ
                    </div>
                  : filteredTxns.map(t => (
                      <TxnItem key={t.id} txn={t} onDelete={deleteTransaction} />
                    ))
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

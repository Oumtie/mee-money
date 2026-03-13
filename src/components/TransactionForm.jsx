import { useState, useEffect, useCallback } from "react";
import { useTheme } from "../context/ThemeContext";
import { Field } from "./Field";
import { CATEGORIES, CAT_EMOJI } from "../constants";
import { inputSt } from "../utils";

export function TransactionForm({ onAdd }) {
  const { theme } = useTheme();
  const [txType,   setTxType]   = useState("income");
  const [desc,     setDesc]     = useState("");
  const [amount,   setAmount]   = useState("");
  const [category, setCategory] = useState(CATEGORIES.income[0]);
  const [date,     setDate]     = useState(new Date().toISOString().split("T")[0]);
  const [errors,   setErrors]   = useState({});

  useEffect(() => { setCategory(CATEGORIES[txType][0]); }, [txType]);

  const submit = useCallback(() => {
    const errs = {};
    if (!desc.trim()) errs.desc = true;
    if (!amount || parseFloat(amount) <= 0) errs.amount = true;
    if (!date) errs.date = true;
    if (Object.keys(errs).length) { setErrors(errs); setTimeout(()=>setErrors({}),1500); return; }
    onAdd({ type: txType, desc: desc.trim(), amount: parseFloat(amount), cat: category, date });
    setDesc(""); setAmount(""); setDate(new Date().toISOString().split("T")[0]);
  }, [desc, amount, date, txType, category, onAdd]);

  return (
    <div style={{ background:theme.surface, border:`1px solid ${theme.border}`, borderRadius:12, overflow:"hidden", position:"sticky", top:72 }}>
      <div style={{ padding:"1rem 1.4rem", borderBottom:`1px solid ${theme.border}`, fontSize:"0.88rem", fontWeight:600, display:"flex", alignItems:"center", gap:"0.5rem", color:theme.text }}>
        <span style={{ color:theme.accent }}>＋</span> เพิ่มรายการใหม่
      </div>
      <div style={{ padding:"1.4rem", display:"flex", flexDirection:"column", gap:"0.9rem" }}>
        {/* Type toggle */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", background:theme.surface2, borderRadius:8, padding:4, gap:4 }}>
          {["income","expense"].map(t => (
            <button key={t} onClick={()=>setTxType(t)}
              style={{ padding:"0.6rem", border:"none", borderRadius:6, cursor:"pointer", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.85rem", fontWeight:600, transition:"all 0.2s",
                background: txType===t ? (t==="income" ? `${theme.income}22` : `${theme.expense}22`) : "transparent",
                color:      txType===t ? (t==="income" ? theme.income : theme.expense) : theme.text2 }}>
              {t==="income"?"+ รายรับ":"− รายจ่าย"}
            </button>
          ))}
        </div>

        <Field label="รายละเอียด">
          <input style={inputSt(theme, errors.desc)} value={desc} onChange={e=>setDesc(e.target.value)} placeholder="เช่น ค่าเงินเดือน, ค่าอาหาร..." onKeyDown={e=>e.key==="Enter"&&submit()} maxLength={60} />
        </Field>

        <Field label="จำนวนเงิน (บาท)">
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:"1rem", top:"50%", transform:"translateY(-50%)", color:theme.text2, fontFamily:"'DM Mono',monospace", fontSize:"0.9rem" }}>฿</span>
            <input style={inputSt(theme, errors.amount, { paddingLeft:"2.2rem", fontFamily:"'DM Mono',monospace" })} type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" min="0" step="0.01" onKeyDown={e=>e.key==="Enter"&&submit()} />
          </div>
        </Field>

        <Field label="หมวดหมู่">
          <select style={{ background:theme.surface2, border:`1px solid ${theme.border}`, borderRadius:10, padding:"0.75rem 1rem", color:theme.text, fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.9rem", outline:"none", width:"100%", cursor:"pointer" }}
            value={category} onChange={e=>setCategory(e.target.value)}>
            {CATEGORIES[txType].map(c=><option key={c} value={c}>{CAT_EMOJI[c]||"•"} {c}</option>)}
          </select>
        </Field>

        <Field label="วันที่">
          <input style={inputSt(theme, errors.date)} type="date" value={date} onChange={e=>setDate(e.target.value)} />
        </Field>

        <button onClick={submit}
          style={{ padding:"0.85rem", border:"none", borderRadius:10, background:theme.accent, color:"#fff", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.92rem", fontWeight:700, cursor:"pointer", transition:"all 0.2s", marginTop:"0.2rem" }}
          onMouseEnter={e=>{e.currentTarget.style.opacity="0.85";e.currentTarget.style.transform="translateY(-1px)";}}
          onMouseLeave={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.transform="none";}}>
          ＋ บันทึกรายการ
        </button>
      </div>
    </div>
  );
}

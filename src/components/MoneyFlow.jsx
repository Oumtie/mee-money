import { useState, useMemo, useCallback } from "react";
import { useAuth }           from "../context/AuthContext";
import { useTheme }          from "../context/ThemeContext";
import { useTransactions }   from "../hooks/useTransactions";
import { useToast }          from "../hooks/useToast";
import { Header }            from "./Header";
import { SummaryCards }      from "./SummaryCards";
import { TransactionForm }   from "./TransactionForm";
import { MiniChart }         from "./MiniChart";
import { CategoryBreakdown } from "./CategoryBreakdown";
import { TransactionList }   from "./TransactionList";
import { Toast }             from "./Toast";

export function MoneyFlow() {
  const { user }   = useAuth();
  const { theme }  = useTheme();
  const { transactions, addTransaction, deleteTransaction, getMonthTxns } = useTransactions(user.uid);
  const [currentMonth, setCurrentMonth] = useState(()=>{ const d=new Date(); d.setDate(1); return d; });
  const [toast, showToast] = useToast();

  const monthTxns = useMemo(()=>getMonthTxns(currentMonth),[getMonthTxns,currentMonth]);
  const income    = useMemo(()=>monthTxns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0),[monthTxns]);
  const expense   = useMemo(()=>monthTxns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0),[monthTxns]);

  const handleAdd = useCallback(txn=>{
    addTransaction(txn);
    showToast(txn.type,`บันทึก${txn.type==="income"?"รายรับ":"รายจ่าย"}: ${txn.desc}`,txn.type==="income"?"✅":"💸");
  },[addTransaction,showToast]);

  const handleDelete = useCallback(id=>{
    deleteTransaction(id); showToast("expense","ลบรายการแล้ว","🗑️");
  },[deleteTransaction,showToast]);

  const changeMonth = dir => setCurrentMonth(p=>{ const d=new Date(p); d.setMonth(d.getMonth()+dir); return d; });

  return (
    <div style={{ fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", background:theme.bg, color:theme.text, minHeight:"100vh", paddingBottom:"3rem", transition:"background 0.3s, color 0.3s" }}>
      <Header currentMonth={currentMonth} onChangeMonth={changeMonth}/>
      <div style={{ maxWidth:1100, margin:"0 auto", padding:"1.5rem 2rem" }}>
        <SummaryCards income={income} expense={expense} balance={income-expense} monthTxns={monthTxns}/>
        <div style={{ display:"grid", gridTemplateColumns:"360px 1fr", gap:"1.5rem", alignItems:"start" }}>
          <TransactionForm onAdd={handleAdd}/>
          <div style={{ display:"flex", flexDirection:"column", gap:"1.2rem" }}>
            <MiniChart        transactions={transactions} currentMonth={currentMonth}/>
            <CategoryBreakdown transactions={monthTxns}/>
            <TransactionList  transactions={monthTxns} onDelete={handleDelete}/>
          </div>
        </div>
      </div>
      <Toast toast={toast}/>
    </div>
  );
}

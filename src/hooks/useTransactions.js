import { useState, useEffect, useMemo, useCallback } from "react";
import { loadTxns, saveTxns } from "../utils";

export function useTransactions(uid) {
  const [transactions, setTransactions] = useState(() => loadTxns(uid));

  // Persist on every change
  useEffect(() => {
    saveTxns(uid, transactions);
  }, [uid, transactions]);

  const addTransaction = useCallback((txn) => {
    setTransactions((prev) => [{ ...txn, id: Date.now() }, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Transactions for a given month
  const getMonthTxns = useCallback(
    (month) => {
      const y = month.getFullYear();
      const m = month.getMonth();
      return transactions.filter((t) => {
        const td = new Date(t.date);
        return td.getFullYear() === y && td.getMonth() === m;
      });
    },
    [transactions]
  );

  return { transactions, addTransaction, deleteTransaction, getMonthTxns };
}

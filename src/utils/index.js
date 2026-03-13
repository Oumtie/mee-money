import { USERS_KEY, SESSION_KEY } from "../constants";

export const fmt = (n) =>
  "฿" + Number(n).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const txnKey     = (uid)    => `mf_txn_${uid}_v1`;
export const hashPwd    = (s)      => btoa(encodeURIComponent(s)).split("").reverse().join("");
export const loadUsers  = ()       => { try { return JSON.parse(localStorage.getItem(USERS_KEY))   || {}; } catch { return {}; } };
export const saveUsers  = (u)      => localStorage.setItem(USERS_KEY, JSON.stringify(u));
export const loadTxns   = (uid)    => { try { return JSON.parse(localStorage.getItem(txnKey(uid))) || []; } catch { return []; } };
export const saveTxns   = (uid, d) => localStorage.setItem(txnKey(uid), JSON.stringify(d));
export const loadSession= ()       => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; } catch { return null; } };
export const saveSession= (s)      => localStorage.setItem(SESSION_KEY, JSON.stringify(s));
export const clearSession = ()     => localStorage.removeItem(SESSION_KEY);

const AVATAR_COLORS = ["#6366f1","#f59e0b","#14b8a6","#ec4899","#f97316","#22c55e"];
export const avatarColor = (uid) => {
  let hash = 0;
  for (const c of uid) hash = (hash * 31 + c.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

// inputSt now accepts a theme object as first arg
export const inputSt = (theme, err = false, extra = {}) => ({
  background:   theme.surface2,
  border:       `1px solid ${err ? theme.expense : theme.border}`,
  borderRadius: 10,
  padding:      "0.75rem 1rem",
  color:        theme.text,
  fontFamily:   "'Noto Sans Thai','Segoe UI',sans-serif",
  fontSize:     "0.92rem",
  outline:      "none",
  width:        "100%",
  transition:   "border-color 0.2s",
  boxSizing:    "border-box",
  ...extra,
});

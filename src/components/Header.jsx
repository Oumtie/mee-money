import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { MONTH_TH } from "../constants";
import { avatarColor } from "../utils";

export function Header({ currentMonth, onChangeMonth }) {
  const { user, logout } = useAuth();
  const { theme }        = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const monthLabel = `${MONTH_TH[currentMonth.getMonth()]} ${currentMonth.getFullYear()+543}`;
  const color  = avatarColor(user.uid);
  const initial= user.displayName.charAt(0).toUpperCase();

  return (
    <>
      <header style={{ background: theme.id === "light" ? "rgba(255,255,255,0.9)" : "rgba(24,28,39,0.9)", backdropFilter:"blur(12px)", borderBottom:`1px solid ${theme.border}`, padding:"1rem 2rem", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.6rem", fontSize:"1.2rem", fontWeight:700, color:theme.text }}>
          <div style={{ width:10, height:10, borderRadius:"50%", background:theme.accent }}/>
          MoneyFlow
        </div>

        {/* Month nav */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.8rem" }}>
          <NavBtn theme={theme} onClick={()=>onChangeMonth(-1)}>‹</NavBtn>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.8rem", color:theme.text2, background:theme.surface2, padding:"0.35rem 1rem", borderRadius:20, border:`1px solid ${theme.border}` }}>
            {monthLabel}
          </span>
          <NavBtn theme={theme} onClick={()=>onChangeMonth(1)}>›</NavBtn>
        </div>

        {/* Right side: theme switcher + user menu */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.8rem" }}>
          <ThemeSwitcher />

          <div style={{ position:"relative" }}>
            <button onClick={()=>setMenuOpen(p=>!p)}
              style={{ display:"flex", alignItems:"center", gap:"0.6rem", background:theme.surface2, border:`1px solid ${theme.border}`, borderRadius:20, padding:"0.4rem 1rem 0.4rem 0.5rem", cursor:"pointer", color:theme.text }}>
              <div style={{ width:28, height:28, borderRadius:"50%", background:color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.8rem", fontWeight:700, color:"#fff" }}>{initial}</div>
              <span style={{ fontSize:"0.85rem", maxWidth:120, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.displayName}</span>
              <span style={{ fontSize:"0.7rem", color:theme.text2 }}>▾</span>
            </button>

            {menuOpen && (
              <div style={{ position:"absolute", right:0, top:"calc(100% + 8px)", background:theme.surface, border:`1px solid ${theme.border}`, borderRadius:10, overflow:"hidden", boxShadow:"0 8px 24px rgba(0,0,0,0.3)", minWidth:180, zIndex:200 }}>
                <div style={{ padding:"0.9rem 1.1rem", borderBottom:`1px solid ${theme.border}` }}>
                  <div style={{ fontSize:"0.85rem", fontWeight:600, color:theme.text }}>{user.displayName}</div>
                  <div style={{ fontFamily:"'DM Mono',monospace", fontSize:"0.73rem", color:theme.text3 }}>@{user.username}</div>
                </div>
                <div style={{ padding:"0.4rem" }}>
                  <button onClick={()=>{setMenuOpen(false);logout();}}
                    style={{ width:"100%", padding:"0.6rem 0.8rem", background:"none", border:"none", borderRadius:7, color:theme.expense, cursor:"pointer", fontSize:"0.85rem", textAlign:"left", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif" }}
                    onMouseEnter={e=>e.currentTarget.style.background=`${theme.expense}18`}
                    onMouseLeave={e=>e.currentTarget.style.background="none"}>
                    🚪 ออกจากระบบ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {menuOpen && <div style={{ position:"fixed", inset:0, zIndex:99 }} onClick={()=>setMenuOpen(false)}/>}
    </>
  );
}

function NavBtn({ theme, onClick, children }) {
  return (
    <button onClick={onClick}
      style={{ background:"none", border:`1px solid ${theme.border}`, color:theme.text2, padding:"0.3rem 0.6rem", borderRadius:6, cursor:"pointer", fontSize:"0.9rem", transition:"all 0.2s" }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor=theme.accent;e.currentTarget.style.color=theme.accent;}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor=theme.border;e.currentTarget.style.color=theme.text2;}}>
      {children}
    </button>
  );
}

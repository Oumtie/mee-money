import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../hooks/useToast";
import { Toast } from "./Toast";
import { Field } from "./Field";
import { inputSt } from "../utils";

export function AuthPage() {
  const { login, register } = useAuth();
  const { theme } = useTheme();
  const [mode, setMode]   = useState("login");
  const [form, setForm]   = useState({ username:"", displayName:"", password:"", confirm:"" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [toast, showToast]  = useToast();

  const set = k => e => setForm(p=>({...p,[k]:e.target.value}));
  const switchMode = m => { setMode(m); setError(""); setForm({username:"",displayName:"",password:"",confirm:""}); };

  const submit = async () => {
    setError(""); setLoading(true);
    await new Promise(r=>setTimeout(r,400));
    if (mode==="login") {
      const err = login(form.username, form.password);
      if (err) setError(err);
    } else {
      if (form.password!==form.confirm) { setError("รหัสผ่านไม่ตรงกัน"); setLoading(false); return; }
      const err = register(form.username, form.displayName, form.password);
      if (err) setError(err); else showToast("income","สมัครสมาชิกสำเร็จ! 🎉","✅");
    }
    setLoading(false);
  };

  return (
    <div style={{ fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", background:theme.bg, color:theme.text, minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"1rem", transition:"background 0.3s" }}>
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"15%", left:"50%", transform:"translateX(-50%)", width:600, height:600, background:`radial-gradient(circle, ${theme.accent}18 0%, transparent 70%)`, borderRadius:"50%" }}/>
      </div>

      <div style={{ width:"100%", maxWidth:420, position:"relative" }}>
        <div style={{ textAlign:"center", marginBottom:"2.5rem" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"0.6rem", fontSize:"1.6rem", fontWeight:700, marginBottom:"0.5rem" }}>
            <div style={{ width:12, height:12, borderRadius:"50%", background:theme.accent }}/>
            MoneyFlow
          </div>
          <p style={{ color:theme.text2, fontSize:"0.88rem" }}>{mode==="login"?"ยินดีต้อนรับกลับมา 👋":"สร้างบัญชีใหม่ฟรี"}</p>
        </div>

        <div style={{ background:theme.surface, border:`1px solid ${theme.border}`, borderRadius:16, padding:"2rem", boxShadow:"0 8px 40px rgba(0,0,0,0.2)" }}>
          {/* Tab */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", background:theme.surface2, borderRadius:10, padding:4, gap:4, marginBottom:"1.6rem" }}>
            {["login","register"].map(m=>(
              <button key={m} onClick={()=>switchMode(m)}
                style={{ padding:"0.6rem", border:"none", borderRadius:8, cursor:"pointer", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.85rem", fontWeight:600, transition:"all 0.2s",
                  background: mode===m ? theme.surface : "transparent",
                  color: mode===m ? theme.text : theme.text2,
                  boxShadow: mode===m ? "0 2px 8px rgba(0,0,0,0.15)" : "none" }}>
                {m==="login"?"เข้าสู่ระบบ":"สมัครสมาชิก"}
              </button>
            ))}
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
            {mode==="register" && (
              <Field label="ชื่อที่แสดง">
                <input style={inputSt(theme)} value={form.displayName} onChange={set("displayName")} placeholder="เช่น สมชาย ใจดี" onKeyDown={e=>e.key==="Enter"&&submit()} />
              </Field>
            )}
            <Field label="ชื่อผู้ใช้">
              <input style={inputSt(theme)} value={form.username} onChange={set("username")} placeholder="username" autoComplete="username" onKeyDown={e=>e.key==="Enter"&&submit()} />
            </Field>
            <Field label="รหัสผ่าน">
              <div style={{ position:"relative" }}>
                <input style={{ ...inputSt(theme), paddingRight:"3rem" }} type={showPwd?"text":"password"} value={form.password} onChange={set("password")} placeholder="••••••••" autoComplete={mode==="login"?"current-password":"new-password"} onKeyDown={e=>e.key==="Enter"&&submit()} />
                <button onClick={()=>setShowPwd(p=>!p)} style={{ position:"absolute", right:"0.8rem", top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:theme.text2, cursor:"pointer", fontSize:"1rem" }}>
                  {showPwd?"🙈":"👁"}
                </button>
              </div>
            </Field>
            {mode==="register" && (
              <Field label="ยืนยันรหัสผ่าน">
                <input style={inputSt(theme)} type="password" value={form.confirm} onChange={set("confirm")} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&submit()} />
              </Field>
            )}

            {error && (
              <div style={{ background:`${theme.expense}18`, border:`1px solid ${theme.expense}50`, borderRadius:8, padding:"0.7rem 1rem", fontSize:"0.85rem", color:theme.expense }}>
                ⚠️ {error}
              </div>
            )}

            <button onClick={submit} disabled={loading}
              style={{ padding:"0.9rem", border:"none", borderRadius:10, background:theme.accent, color:"#fff", fontFamily:"'Noto Sans Thai','Segoe UI',sans-serif", fontSize:"0.95rem", fontWeight:700, cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1, transition:"all 0.2s", marginTop:"0.3rem" }}>
              {loading?"⏳ กำลังโหลด...":mode==="login"?"เข้าสู่ระบบ →":"สมัครสมาชิก →"}
            </button>
          </div>
        </div>

        <p style={{ textAlign:"center", marginTop:"1.2rem", fontSize:"0.82rem", color:theme.text3 }}>
          {mode==="login"?"ยังไม่มีบัญชี? ":"มีบัญชีแล้ว? "}
          <span onClick={()=>switchMode(mode==="login"?"register":"login")} style={{ color:theme.accent, cursor:"pointer", textDecoration:"underline" }}>
            {mode==="login"?"สมัครสมาชิก":"เข้าสู่ระบบ"}
          </span>
        </p>
        <p style={{ textAlign:"center", marginTop:"1rem", fontSize:"0.75rem", color:theme.text3 }}>
          🔒 ข้อมูลเก็บใน localStorage บนอุปกรณ์ของคุณ
        </p>
      </div>
      <Toast toast={toast}/>
    </div>
  );
}

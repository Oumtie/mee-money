import { createContext, useContext, useState } from "react";
import { SESSION_KEY } from "../constants";
import {
  loadUsers, saveUsers, loadSession,
  saveSession, clearSession, hashPwd,
} from "../utils";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession());

  const login = (username, password) => {
    const users = loadUsers();
    const u = users[username.toLowerCase()];
    if (!u)                              return "ไม่พบชื่อผู้ใช้นี้";
    if (u.password !== hashPwd(password)) return "รหัสผ่านไม่ถูกต้อง";

    const session = { uid: u.uid, username: u.username, displayName: u.displayName };
    saveSession(session);
    setUser(session);
    return null; // no error
  };

  const register = (username, displayName, password) => {
    if (!username.trim() || !displayName.trim() || !password)
      return "กรุณากรอกข้อมูลให้ครบ";
    if (username.length < 3)
      return "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร";
    if (password.length < 6)
      return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    if (!/^[a-zA-Z0-9_]+$/.test(username))
      return "ชื่อผู้ใช้ใช้ได้เฉพาะ a-z, 0-9, _";

    const users = loadUsers();
    const key   = username.toLowerCase();
    if (users[key]) return "ชื่อผู้ใช้นี้ถูกใช้แล้ว";

    const uid = `uid_${Date.now()}`;
    users[key] = {
      uid,
      username: key,
      displayName: displayName.trim(),
      password: hashPwd(password),
    };
    saveUsers(users);

    const session = { uid, username: key, displayName: displayName.trim() };
    saveSession(session);
    setUser(session);
    return null;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

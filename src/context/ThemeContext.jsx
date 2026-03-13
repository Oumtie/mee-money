import { createContext, useContext, useState, useCallback } from "react";
import { THEMES, THEME_ORDER } from "../constants/themes";

const THEME_KEY = "mf_theme_v1";

const ThemeContext = createContext(null);

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return THEMES[saved] ? saved : "dark";
  });

  const theme = THEMES[themeId];

  const cycleTheme = useCallback(() => {
    const next = THEME_ORDER[(THEME_ORDER.indexOf(themeId) + 1) % THEME_ORDER.length];
    setThemeId(next);
    localStorage.setItem(THEME_KEY, next);
  }, [themeId]);

  const setTheme = useCallback((id) => {
    if (!THEMES[id]) return;
    setThemeId(id);
    localStorage.setItem(THEME_KEY, id);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, themeId, cycleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

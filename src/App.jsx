import { AuthProvider, useAuth }  from "./context/AuthContext";
import { ThemeProvider }          from "./context/ThemeContext";
import { AuthPage }  from "./components/AuthPage";
import { MoneyFlow } from "./components/MoneyFlow";

function AppRouter() {
  const { user } = useAuth();
  return user ? <MoneyFlow /> : <AuthPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}

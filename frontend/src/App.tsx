import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { getUserRole } from "./api";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";

function App() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [token, setToken] = useState(
    () => window.localStorage.getItem("fieldnotes-token"),
  );
  const role = token ? getUserRole(token) : null;

  const handleLogin = (newToken: string) => {
    window.localStorage.setItem("fieldnotes-token", newToken);
    setToken(newToken);
    navigate("/dashboard", { replace: true });
  };

  const handleLogout = () => {
    window.localStorage.removeItem("fieldnotes-token");
    queryClient.removeQueries({ queryKey: ["todos"] });
    queryClient.removeQueries({ queryKey: ["users"] });
    setToken(null);
    navigate("/login", { replace: true });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={token ? "/dashboard" : "/login"} replace />}
      />
      <Route
        path="/login"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="login" onLogin={handleLogin} />
          )
        }
      />
      <Route
        path="/signup"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="signup" onLogin={handleLogin} />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          token ? (
            <Dashboard token={token} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/dashboard/user-list"
        element={
          token ? (
            role === "admin" ? (
              <Dashboard
                token={token}
                onLogout={handleLogout}
                activeScreen="users"
              />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="*"
        element={<Navigate to={token ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;

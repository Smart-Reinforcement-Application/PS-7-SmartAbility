import { Navigate, Outlet, useMatch } from "react-router-dom";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { WorldStatus } from "../components/world/World";

function AccountGate() {
  const { user, loading } = useAuth();
  const login = useMatch("/login");
  if (loading) return <WorldStatus>Loading…</WorldStatus>;
  return login || user ? <Outlet/> : <Navigate to="/login" replace/>;
}

export default function AccountLayout() {
  return <AuthProvider><AccountGate/></AuthProvider>;
}

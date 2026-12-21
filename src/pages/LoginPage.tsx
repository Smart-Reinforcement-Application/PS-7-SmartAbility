import { useState } from "react";
import { Navigate, Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoginForm from "../components/auth/LoginForm";
import SignupForm from "../components/auth/SignupForm";
import { Masthead, Scene, Squirrel, WorldStatus } from "../components/world/World";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<"login" | "signup">(params.get("mode") === "signup" ? "signup" : "login");
  if (loading) return <WorldStatus>Loading…</WorldStatus>;
  if (user) return <Navigate to="/home" replace/>;
  return <div className="village-page"><Masthead><Link className="nav-door" to="/">Back to home</Link></Masthead>
    <main><Scene className="auth-scene">
      <div className="cottage-ledger"><h1>{tab === "login" ? "Welcome back." : "Create an account"}</h1>
        <div className="ledger-tabs" role="group" aria-label="Account access">
          <button type="button" aria-pressed={tab === "login"} onClick={() => setTab("login")}>Sign in</button>
          <button type="button" aria-pressed={tab === "signup"} onClick={() => setTab("signup")}>Register</button></div>
        {tab === "login" ? <LoginForm onSuccess={() => {}}/> : <SignupForm onSuccess={() => setTab("login")}/>}
      </div><Squirrel message="Hi! Ask a grown-up to help you sign in."/>
    </Scene></main></div>;
}

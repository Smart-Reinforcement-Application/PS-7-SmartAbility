import { lazy, Suspense, useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import { WorldMotion, WorldStatus } from "./components/world/World";

const AccountLayout = lazy(() => import("./pages/AccountLayout"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const ChildDetailPage = lazy(() => import("./pages/ChildDetailPage"));

function VillageLayout() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return <WorldMotion><Suspense fallback={<WorldStatus>Loading…</WorldStatus>}><Outlet/></Suspense></WorldMotion>;
}

export default function App() {
  return <BrowserRouter><Routes><Route element={<VillageLayout/>}>
    <Route index element={<LandingPage/>}/>
    <Route element={<AccountLayout/>}>
      <Route path="login" element={<LoginPage/>}/>
      <Route path="home" element={<HomePage/>}/>
      <Route path="child/:childId" element={<ChildDetailPage/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes></BrowserRouter>;
}

import { useState, useEffect } from "react";
import { useDashboardSounds } from "../components/world/DashboardSounds";
import { DashboardSoundButton, Masthead, Scene, Squirrel } from "../components/world/World";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import type { Child } from "../types/child";
import ChildCard from "../components/home/ChildCard";
import AddChildModal from "../components/child/AddChildModal";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const { user, logout } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const sound = useDashboardSounds("village", !modalOpen);
  const [editing, setEditing] = useState<Child | undefined>();
  const [loadError, setLoadError] = useState(false);
  function openRegister(child?: Child) {
    setEditing(child);
    setModalOpen(true);
  }
  const displayName = user?.displayName?.split(" ")[0] ?? "there";

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "parents", user.uid, "children"),
      orderBy("createdAt", "asc")
    );

    const unsub = onSnapshot(
      q,
      { includeMetadataChanges: false },
      (snap) => {
        const docs = snap.docs
          // Filter out docs that are still pending a server timestamp
          // (createdAt is null while serverTimestamp() hasn't resolved yet).
          // They will arrive in a follow-up snapshot once the write commits.
          .filter((d) => d.data().createdAt !== null)
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Child, "id">),
          })) as Child[];
        setLoadError(false);
        setChildren(docs);
        setLoading(false);
      },
      (err) => {
        console.error("Firestore children listener error:", err);
        setLoadError(true);
        setLoading(false);
      }
    );

    return unsub;
  }, [user]);

  return <div className="village-page">
    <Masthead to="/home"><a className="nav-worlds" href="#profiles">Child profiles</a><button type="button" className="nav-door" id="logout-button" onClick={logout}>Log out</button><DashboardSoundButton {...sound}/></Masthead>
    <main><Scene className="home-scene" dashboardVideo covered={modalOpen}><div className="scene-copy">
      <h1>{getGreeting()},<br/><em>{displayName}.</em></h1>
      <p className="scene-summary">Pick a child to play, or add a new child.</p>
      <div className="scene-actions"><a className="gold-button" href="#profiles">Choose a child ↓</a>
        <button id="header-add-child" className="trail-link" type="button" onClick={() => openRegister()}>Add child +</button></div></div>
      <Squirrel onGreet={sound.greet} message="Tap a name to play!"/>
    </Scene><section id="profiles" className="village-register content-width"><div className="atlas-heading"><div>
      <h2>Your children</h2></div>
      <button className="line-button" type="button" onClick={() => openRegister()}>+ Add child</button></div>
      {loading ? <p role="status">Loading profiles…</p> : loadError ? <p role="alert">We couldn’t load the profiles. Check your connection and try again.</p> :
        children.length ? <ul className="explorer-list">{children.map(child => <li key={child.id}><ChildCard child={child} onEdit={() => openRegister(child)}/></li>)}</ul> :
        <div className="empty-register"><img src="/worlds/squirrel.webp" alt="" width="80"/><div><h3>Add your first child</h3><p>Pick their favourite animal and a place to play.</p></div></div>}
    </section></main>
    {modalOpen && <AddChildModal key={editing?.id ?? "new"} child={editing} isOpen={modalOpen} onClose={() => setModalOpen(false)} onChildAdded={() => {}}/>}
  </div>;
}

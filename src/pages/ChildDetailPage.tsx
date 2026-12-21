import { lazy, Suspense, useState, useEffect, useRef, type CSSProperties } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import type { Child } from "../types/child";
import type { RewardLevel } from "../types/reward";
import { useDashboardSounds } from "../components/world/DashboardSounds";
import { DashboardSoundButton, Masthead, Scene, Plant, RewardReveal, WorldStatus } from "../components/world/World";
import PetGuide from "../components/world/PetGuide";
import { childWorld, GROWTH, GROWTH_POINTS, STAGE_NAMES } from "../components/world/worldSettings";
import { CHAPTERS } from "../components/garden/gardenSettings";
import Button from "../components/ui/Button";
import RewardEngine from "../components/rewards/RewardEngine";
import StickerSheetGallery from "../components/rewards/StickerSheetGallery";
import WebcamScanner from "../components/rewards/WebcamScanner";


const GardenPreview = import.meta.env.DEV
  ? lazy(() => import("../components/garden/GardenStory"))
  : null;

interface RewardCardDef {
  level: RewardLevel;
  title: string;
}

const REWARD_CARDS: RewardCardDef[] = [
  {
    level: 1,
    title: "Stamp Video",
  },
  {
    level: 2,
    title: "Balloon Burst",
  },
  {
    level: 3,
    title: "Character Friend",
  },
  {
    level: 4,
    title: "Rhyme Time",
  },
  {
    level: 5,
    title: "Slice the Cake",
  },
];

export default function ChildDetailPage() {
  const { childId } = useParams<{ childId: string }>();
  return <ChildAdventure key={childId} childId={childId} />;
}

function ChildAdventure({ childId }: { childId?: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeLevel, setActiveLevel] = useState<RewardLevel | null>(null);

  const world = childWorld(child ?? {});
  const sound = useDashboardSounds(child && !notFound ? world.art : undefined, activeLevel === null, { pet: world.companion ?? "pip" });
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (activeLevel === null || !element) return;
    element.showModal();
    return () => element.close();
  }, [activeLevel]);

  // Real-time listener — keeps stickerSheet and stickerCount live
  useEffect(() => {
    if (!user || !childId) return;

    const ref = doc(db, "parents", user.uid, "children", childId);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setChild({ id: snap.id, ...(snap.data() as Omit<Child, "id">) } as Child);
        } else {
          setNotFound(true);
        }
        setLoading(false);
      },
      (err) => {
        console.error("[ChildDetailPage] snapshot error:", err);
        setLoading(false);
      },
    );

    return unsub;
  }, [user, childId]);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return <WorldStatus>Loading your world…</WorldStatus>;
  }

  // ── Not found ──────────────────────────────────────────────────────────────
  if (notFound || !child) {
    return (
      <div className="world-status">
        <span className="text-6xl">🌱</span>
        <h1>Garden not found</h1>
        <p>This garden doesn't seem to exist.</p>
        <Button onClick={() => navigate("/home")} variant="primary">← Back to Home</Button>
      </div>
    );
  }

  const stickerSheet = child.stickerSheet ?? [];

  const preview = GardenPreview && new URLSearchParams(window.location.search).get("gardenPreview") === "1";

  const [stageName, guide] = [STAGE_NAMES[world.stage], world.companion ?? "squirrel"];
  return <div className="village-page child-world" data-theme={world.theme}
    style={{ "--world-accent": world.accent, "--world-tint": world.tint, "--reward-art": 'url("/worlds/' + world.art + '-small.webp")' } as CSSProperties}>
    <Masthead to="/home"><Link id="back-to-home" className="nav-door" to="/home">← Back</Link><DashboardSoundButton {...sound}/></Masthead>
    <main><Scene art={world.art} className="child-scene" dashboardVideo covered={activeLevel !== null}>
      <div className="scene-copy"><p className="scene-kicker"><i/>{world.name}</p>
        <h1>Hi, <em>{child.name}!</em></h1><p className="scene-summary">Tap your {guide} for a message.</p>
        <div className="scene-actions"><a className="gold-button" href="#scanner-station">Scan a reward →</a><a className="trail-link" href="#growing-garden">See my garden ↓</a></div>
      </div>
      <PetGuide key={user!.uid + "/" + child.id} parentId={user!.uid} childId={child.id} childName={child.name}
        petName={child.petName} animal={world.companion} onGreet={sound.greet} onListen={sound.read}
        soundsEnabled={sound.enabled}/>
    </Scene>
    <nav className="world-wayfinding" aria-label="In this world"><a href="#growing-garden">Garden</a><a href="#reward-trail">Rewards</a><a href="#scanner-station">Scanner</a><a href="#sticker-book">Sticker book</a></nav>
    <div className="world-journal content-width">
      <section id="growing-garden" className="growth-bed"><div className="plant-window"><Plant stage={world.stage}/><small className="specimen-label">{stageName}</small></div><div>
        <h2>My garden</h2><p aria-live="polite">{CHAPTERS[GROWTH[world.stage]]}</p>
        <dl className="progress-tally"><div><dt>Stickers</dt><dd>{world.count}</dd></div><div><dt>Badges</dt><dd>{child.badges?.length ?? 0}</dd></div><div><dt>Growth points</dt><dd>{world.points}</dd></div></dl>
        <p aria-live="polite">{world.nextAt === undefined
          ? "Your garden is in full bloom!"
          : `${world.nextAt - world.points} more growth point${world.nextAt - world.points === 1 ? "" : "s"} to reach ${STAGE_NAMES[world.stage + 1]}.`}</p>
      </div></section>
      {GardenPreview && preview && <details open className="storybook-link"><summary>Storybook garden preview</summary>
        <Link to={{search: preview ? "" : "?gardenPreview=1"}} preventScrollReset>{preview ? "Back to standard garden" : "Preview storybook garden"}</Link>
        {preview && <Suspense fallback={<p role="status">Opening garden…</p>}><GardenPreview child={child} covered={activeLevel !== null}/></Suspense>}</details>}
      <div className="activity-spread"><section id="reward-trail"><h2>My rewards</h2>
        <p className="section-detail">All five rewards are ready. Scan a number, then collect your reward to grow your garden.</p>
        <a className="current-station" href="#scanner-station"><strong>Go to the scanner →</strong></a>
        <ol className="station-trail">{REWARD_CARDS.map(card => <li key={card.level} id={'reward-card-' + card.level}>
          <b aria-label={'Level ' + card.level}>{card.level}</b><span>{card.title}</span>
          <small>+{GROWTH_POINTS[card.level]} growth</small></li>)}</ol>
      </section><aside id="scanner-station" tabIndex={-1} className="scanner-station">
        <WebcamScanner onRewardDetected={setActiveLevel} unlockedCount={5}/></aside></div>
      <section id="sticker-book" className="sticker-book"><h2>My sticker book</h2>
        <StickerSheetGallery entries={stickerSheet}/></section>
      {Boolean(child.culturalInterests?.length) && <aside className="interest-note"><h3>Things {child.name} loves</h3><p>{child.culturalInterests.join(" · ")}</p></aside>}
    </div></main>
    {activeLevel !== null && <dialog ref={dialog} className="reward-room" aria-label={REWARD_CARDS[activeLevel - 1].title}
      onCancel={e => e.preventDefault()}>
      <RewardEngine key={activeLevel} level={activeLevel} child={child} onComplete={() => setActiveLevel(null)}/>
      <RewardReveal key={"reveal-" + activeLevel} level={activeLevel} treasure={world.treasure}/>
    </dialog>}
  </div>;
}

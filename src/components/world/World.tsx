import { createContext, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { MotionConfig, motion, useInView, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ANIMALS } from "./worldSettings";
import type { FavouriteAnimal } from "../../types/child";
import SceneVideo from "./SceneVideo";
import "./world.css";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function watchMotion(notify: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const readReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;

const MotionPreference = createContext({ quiet: false, paused: false, toggle: () => {} });
export function WorldMotion({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(watchMotion, readReducedMotion, () => true);
  const [paused, setPaused] = useState(false);
  return <MotionPreference.Provider value={{ quiet: Boolean(reduced) || paused, paused, toggle: () => setPaused(v => !v) }}>
    <MotionConfig reducedMotion={paused ? "always" : "user"}>
      <div className="atlas" data-quiet={Boolean(reduced) || paused}>{children}</div>
    </MotionConfig>
  </MotionPreference.Provider>;
}

export function Compass() {
  return <svg viewBox="0 0 48 48" className="compass" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="19.5" stroke="currentColor"/><circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeDasharray="1 5"/><path d="m32 11-4 17-12 9 4-17z" fill="currentColor"/><path d="m24 24 8-13-4 17z" fill="#935a31"/><circle cx="24" cy="24" r="2.4" fill="#ffe9b3"/></svg>;
}
export function Masthead({ children, to = "/" }: { children?: ReactNode; to?: string }) {
  const { paused, toggle } = useContext(MotionPreference);
  return <header className="village-nav"><Link className="village-brand" to={to} aria-label="YapAway home"><Compass/>YapAway</Link>
    <nav aria-label="Main navigation">{children}<button type="button" className="motion-switch" onClick={toggle} aria-pressed={paused} aria-label="Pause scenery motion" title={paused ? "Resume scenery motion" : "Pause scenery motion"}>{paused ? "▷" : "Ⅱ"}</button></nav>
  </header>;
}

export function DashboardSoundButton({ enabled, blocked, toggle, location = "dashboard" }: { enabled: boolean; blocked: boolean; toggle: () => void; location?: "dashboard" | "welcome page" }) {
  return <button data-dashboard-sound className="motion-switch" type="button" onClick={toggle}
    aria-label={blocked ? `Play ${location} sound` : location === "dashboard" ? "Dashboard sounds" : "Welcome page sounds"}
    title={blocked ? `Play ${location} sound` : enabled ? `Mute ${location} sounds` : `Turn on ${location} sounds`} aria-pressed={enabled && !blocked}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z"/>
      {enabled && !blocked ? <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/> : <path d="m17 10 4 4m0-4-4 4"/>}
    </svg>{blocked && <span>Play sound</span>}
  </button>;
}

export function SceneArt({ art = "village", priority = false }: { art?: string; priority?: boolean }) {
  return <img alt="" aria-hidden="true" className="scene-art" src={'/worlds/' + art + '.webp'}
    srcSet={'/worlds/' + art + '-small.webp 720w, /worlds/' + art + '.webp 1600w'}
    sizes="100vw" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />;
}
export function Scene({ art = "village", children, className = "", dashboardVideo = false, covered = false }: {
  art?: string; children: ReactNode; className?: string; dashboardVideo?: boolean; covered?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { quiet } = useContext(MotionPreference);
  const visible = useInView(ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  return <section className={'world-scene ' + className} ref={ref} data-art={art} data-moving={!quiet && visible && !covered}>
    <motion.div aria-hidden="true" className="scene-depth" style={{ y: quiet ? 0 : y }}>
      {dashboardVideo && !quiet ? <SceneVideo key={art} art={art} playing={visible && !covered}/> : <SceneArt art={art} priority/>}
    </motion.div>
    <div aria-hidden="true" className="scene-atmosphere">{["village","dinosaur","flowers"].includes(art) && <span className="woodland-wings"/>}{[0,1,2,3,4,5].map(i => <i key={i} style={{ "--i": i } as CSSProperties}/>)}</div>{children}
  </section>;
}

export function Squirrel({ message, name = "Meet Pip", onGreet }: { message: string; name?: string; onGreet?: () => void }) {
  const [speaking, setSpeaking] = useState(false);
  const id = useId();
  return <div className="squirrel-guide"><button type="button" data-greet={onGreet ? "" : undefined} aria-controls={id} aria-expanded={speaking}
    onPointerEnter={event => { if (event.pointerType === "mouse") onGreet?.(); }}
    onClick={() => { onGreet?.(); setSpeaking(value => !value); }} className="squirrel-button">
    <img src="/worlds/squirrel.webp" alt="" width="100" height="115"/><span>{name}</span>
  </button><p role="status" hidden={!speaking} id={id} className="pip-note">{message}</p></div>;
}

export function Companion({ animal }: { animal?: FavouriteAnimal }) {
  if (!animal) return <img className="animal-portrait fallback-pip" src="/worlds/squirrel.webp" alt="Pip the squirrel"/>;
  const index = ANIMALS.indexOf(animal);
  return <span className="animal-portrait" role="img" aria-label={animal}
    style={{ backgroundPosition: (index % 5) * 25 + "% " + Math.floor(index / 5) * 100 + "%" }}/>;
}
export function Plant({ stage }: { stage: number }) {
  return <span key={stage} aria-hidden="true" className="garden-specimen"
    style={{ backgroundPosition: (stage % 4) * 100 / 3 + "% " + Math.floor(stage / 4) * 100 + "%" }}/>;
}
export function WorldStatus({ children }: { children: ReactNode }) {
  return <main className="world-status"><Compass/><p role="status">{children}</p></main>;
}

export function RewardReveal({ treasure, level }: { treasure: string; level: number }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 2200);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return <div className="reward-reveal" aria-hidden="true"><img src="/worlds/squirrel.webp" alt=""/>
    <div className="reveal-chest"><b/><span>{({ acorn: "❧", pearl: "●", moonstone: "✦", blossom: "✿" })[treasure] ?? "✦"}</span><i/></div>
    <small>Level {level}</small></div>;
}

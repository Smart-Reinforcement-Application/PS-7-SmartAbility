import { useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { AnimatePresence, motion, useInView, useScroll } from "framer-motion";
import type { Child } from "../../types/child";
import type { StickerType } from "../../types/reward";
import { gardenGrowth, GROWTH } from "../world/worldSettings";
import GardenLandscape from "./GardenLandscape";
import { CHAPTERS, gardenSettings } from "./gardenSettings";
import "./gardenStory.css";

const rewardNames: Record<StickerType, string> = {
  video: "Festival video", stamp: "Video stamp", confetti: "Balloon cheer", quoteCard: "Character friend", rhyme: "Rhyme time", party: "Cake party",
};
const preference = "(prefers-reduced-motion: reduce)";
function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(preference);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
const prefersQuiet = () => window.matchMedia(preference).matches;

type StoryProps = {
  child: Pick<Child, "favouriteAnimal" | "favouriteColor" | "stickerTheme" | "stickerCount" | "stickerSheet">;
  covered?: boolean;
};

export default function GardenStory({ child, covered = false }: StoryProps) {
  const settings = gardenSettings(child.stickerTheme, child.favouriteColor, child.favouriteAnimal);
  const stage = GROWTH[gardenGrowth(child).stage];
  const latest = child.stickerSheet?.at(-1);
  const label = latest && "label" in latest.payload ? latest.payload.label : undefined;
  const reward = latest && (typeof label === "string" && label.trim() ? label : rewardNames[latest.type]);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, prefersQuiet, () => true);
  const scene = useRef<HTMLElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const inView = useInView(scene);
  const chapterSeen = useInView(caption, { once: true, amount: .4 });
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start end", "end start"] });
  const moving = !reduced && !paused && !covered && inView;
  const noteId = useId();

  return (
    <article ref={scene} className="garden-story" data-theme={settings.theme}
      data-moving={moving} style={{ "--garden-ink": settings.accent } as CSSProperties}
      aria-label={settings.title}>
      <div className="garden-print">
        <header className="garden-masthead">
          <h2>{settings.title}</h2>
          {reduced ? <span className="garden-motion-label">Reduced motion</span> :
            <button type="button" className="garden-motion" onClick={() => setPaused(!paused)}>
              {paused ? "Resume motion" : "Pause motion"}
            </button>}
        </header>
        <GardenLandscape settings={settings} stage={stage} progress={scrollYProgress} moving={moving} />
      </div>
      <div className="garden-caption" ref={caption}>
        <motion.p key={stage} className="garden-chapter"
          initial={false} animate={{ opacity: moving && !chapterSeen ? .8 : 1, y: moving && !chapterSeen ? 8 : 0 }}
          transition={{ duration: moving ? .5 : 0 }}>
          {CHAPTERS[stage]}
        </motion.p>
        <button type="button" className="garden-guide" aria-expanded={open} aria-controls={noteId} onClick={() => setOpen(!open)}>
          <motion.span className="garden-face" aria-hidden="true"
            animate={{ rotate: moving && open ? -8 : 0, y: moving && open ? -2 : 0 }}
            transition={{ duration: moving ? .36 : 0 }}>{settings.face}</motion.span>
          <span>{open ? "Close note" : `Visit your ${settings.guide}`}</span>
        </button>
        <div id={noteId} className="garden-note-slot">
          <AnimatePresence initial={false}>
            {open && <motion.div className="garden-note"
              initial={{ opacity: moving ? 0 : 1, y: moving ? 6 : 0 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: moving ? 3 : 0 }} transition={{ duration: moving ? .28 : 0 }}>
              <span className="garden-seal" aria-hidden="true">{latest ? "✦" : "❧"}</span>
              <div>{latest ? <>
                <span>Your latest sticker · Level {latest.level}</span>
                <strong>{reward || "Garden sticker"}</strong>
              </> : <p>Your {settings.guide} found a quiet spot beside your plant.</p>}</div>
            </motion.div>}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}
